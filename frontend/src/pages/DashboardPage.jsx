import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import { apiFetch, ApiError } from '../lib/api'

export default function DashboardPage() {
    const { user } = useAuth()
    
    const [summary, setSummary] = useState(null)
    const [recentExpenses, setRecentExpenses] = useState([])
    const [categories, setCategories] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        loadDashboard()
    }, [])

    async function loadDashboard() {
        setIsLoading(true)
        setError('')

        try {
            // Fetch all three in parallel
            const [summaryData, expensesData, categoriesData] = await Promise.all([
                apiFetch('/expenses/summary/'),
                apiFetch('/expenses/'),
                apiFetch('/category/')
            ])
            
            setSummary(summaryData)
            setRecentExpenses(expensesData.results.slice(0, 5))
            setCategories(categoriesData.results)
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message)
            } else {
                setError('Something went wrong loading the dashboard.')
            }
        } finally {
            setIsLoading(false)
        }
    }

    // Helpers
    function formatCurrency(value) {
        return new Intl.NumberFormat('en-GB', {
            style: 'currency',
            currency: 'GBP'
        }).format(parseFloat(value || 0))
    }

    function formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })
    }

    function getCategoryName(catId) {
        const cat = categories.find(c => c.id === catId)
        return cat ? cat.category_name : 'Unknown'
    }

    // Derived values
    const totalExpense = parseFloat(summary?.total_expense || 0)
    const totalTransactions = summary?.total_transactions || 0
    const avgPerTransaction = totalTransactions > 0 
        ? totalExpense / totalTransactions 
        : 0
    const categoryBreakdown = summary?.category_summary || []
    
    // For proportional bar widths: find the largest category total
    const maxCategoryTotal = categoryBreakdown.length > 0
        ? Math.max(...categoryBreakdown.map(c => parseFloat(c.total)))
        : 0

    return (
        <Layout active="dashboard">
            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Welcome back, {user?.username}!
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Here's your spending overview
                    </p>
                </div>

                {isLoading && (
                    <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                        <p className="text-gray-500">Loading dashboard...</p>
                    </div>
                )}

                {error && !isLoading && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-700 text-sm">{error}</p>
                        <button 
                            onClick={loadDashboard}
                            className="mt-2 text-sm text-red-700 underline hover:text-red-900"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {!isLoading && !error && summary && (
                    <>
                        {/* Stat cards row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
                                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                                    Total Spent
                                </p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">
                                    {formatCurrency(totalExpense)}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">All time</p>
                            </div>

                            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
                                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                                    Transactions
                                </p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">
                                    {totalTransactions}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    {totalTransactions === 1 ? 'expense recorded' : 'expenses recorded'}
                                </p>
                            </div>

                            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
                                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                                    Average per Transaction
                                </p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">
                                    {formatCurrency(avgPerTransaction)}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">Mean spend</p>
                            </div>
                        </div>

                        {/* Two-column layout for breakdown + recent */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Spending by Category */}
                            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-lg font-semibold text-gray-900">
                                        Spending by Category
                                    </h2>
                                </div>
                                <div className="p-6">
                                    {categoryBreakdown.length === 0 ? (
                                        <p className="text-center text-gray-400 py-8">
                                            No expenses yet. Start tracking to see your breakdown.
                                        </p>
                                    ) : (
                                        <div className="space-y-4">
                                            {categoryBreakdown.map(cat => {
                                                const total = parseFloat(cat.total)
                                                const percentage = maxCategoryTotal > 0 
                                                    ? (total / maxCategoryTotal) * 100 
                                                    : 0
                                                const percentageOfTotal = totalExpense > 0
                                                    ? (total / totalExpense) * 100
                                                    : 0
                                                return (
                                                    <div key={cat.category__category_name}>
                                                        <div className="flex justify-between text-sm mb-1">
                                                            <span className="font-medium text-gray-700">
                                                                {cat.category__category_name}
                                                            </span>
                                                            <span className="text-gray-900 font-semibold">
                                                                {formatCurrency(total)}
                                                                <span className="text-gray-400 font-normal ml-2">
                                                                    ({percentageOfTotal.toFixed(0)}%)
                                                                </span>
                                                            </span>
                                                        </div>
                                                        <div className="w-full bg-gray-100 rounded-full h-2">
                                                            <div 
                                                                className="bg-blue-600 h-2 rounded-full transition-all"
                                                                style={{ width: `${percentage}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Recent Expenses */}
                            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                                    <h2 className="text-lg font-semibold text-gray-900">
                                        Recent Expenses
                                    </h2>
                                    <a 
                                        href="/expenses" 
                                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                                    >
                                        View all →
                                    </a>
                                </div>
                                <div className="divide-y divide-gray-200">
                                    {recentExpenses.length === 0 ? (
                                        <p className="text-center text-gray-400 py-8 px-6">
                                            No expenses recorded yet.
                                        </p>
                                    ) : (
                                        recentExpenses.map(expense => (
                                            <div 
                                                key={expense.id} 
                                                className="px-6 py-4 hover:bg-gray-50 transition-colors"
                                            >
                                                <div className="flex justify-between items-start">
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-medium text-gray-900 truncate">
                                                            {expense.title}
                                                        </p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className="inline-flex px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                                                                {getCategoryName(expense.category)}
                                                            </span>
                                                            <span className="text-xs text-gray-500">
                                                                {formatDate(expense.date)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <p className="text-sm font-semibold text-gray-900 ml-4">
                                                        {formatCurrency(expense.amount)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </Layout>
    )
}
