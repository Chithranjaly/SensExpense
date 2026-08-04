import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { apiFetch, ApiError } from '../lib/api'

export default function ExpensesPage() {
    // List state
    const [expenses, setExpenses] = useState([])
    const [categories, setCategories] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    // Form state — supports both create and edit
    const [showForm, setShowForm] = useState(false)
    const [editingExpense, setEditingExpense] = useState(null)
    const [title, setTitle] = useState('')
    const [amount, setAmount] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [description, setDescription] = useState('')
    const [date, setDate] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [formError, setFormError] = useState('')

    // Delete state
    const [deletingId, setDeletingId] = useState(null)

    const isEditMode = editingExpense !== null

    useEffect(() => {
        loadData()
    }, [])

    // Load BOTH expenses AND categories in parallel
    async function loadData() {
        setIsLoading(true)
        setError('')

        try {
            // Promise.all runs both requests concurrently instead of sequentially — 2x faster
            const [expensesData, categoriesData] = await Promise.all([
                apiFetch('/expenses/'),
                apiFetch('/category/')
            ])
            setExpenses(expensesData.results)
            setCategories(categoriesData.results)
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message)
            } else {
                setError('Something went wrong. Please try again.')
            }
        } finally {
            setIsLoading(false)
        }
    }

    function todayString() {
        // Returns YYYY-MM-DD for HTML date inputs
        return new Date().toISOString().split('T')[0]
    }

    function openCreateForm() {
        setEditingExpense(null)
        setTitle('')
        setAmount('')
        setCategoryId(categories[0]?.id.toString() || '')  // default to first category
        setDescription('')
        setDate(todayString())
        setFormError('')
        setShowForm(true)
    }

    function openEditForm(expense) {
        setEditingExpense(expense)
        setTitle(expense.title)
        setAmount(expense.amount.toString())
        setCategoryId(expense.category.toString())
        setDescription(expense.description || '')
        setDate(expense.date)
        setFormError('')
        setShowForm(true)
    }

    function closeForm() {
        setShowForm(false)
        setEditingExpense(null)
        setTitle('')
        setAmount('')
        setCategoryId('')
        setDescription('')
        setDate('')
        setFormError('')
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setFormError('')

        // Validation
        if (!title.trim()) {
            setFormError('Title is required')
            return
        }
        if (!amount || parseFloat(amount) <= 0) {
            setFormError('Amount must be greater than 0')
            return
        }
        if (!categoryId) {
            setFormError('Please select a category')
            return
        }
        if (!date) {
            setFormError('Date is required')
            return
        }

        setIsSubmitting(true)

        try {
            const payload = {
                title: title.trim(),
                amount: parseFloat(amount).toFixed(2),
                category: parseInt(categoryId),
                description: description.trim(),
                date: date
            }

            let data
            if (isEditMode) {
                data = await apiFetch(`/expenses/${editingExpense.id}/`, {
                    method: 'PATCH',
                    body: JSON.stringify(payload)
                })
                setExpenses(expenses.map(exp => exp.id === editingExpense.id ? data : exp))
            } else {
                data = await apiFetch('/expenses/', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                })
                setExpenses([data, ...expenses])
            }

            closeForm()
        } catch (err) {
            if (err instanceof ApiError) {
                setFormError(err.message)
            } else {
                setFormError('Something went wrong. Please try again.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleDelete(expenseId, expenseTitle) {
        const confirmed = window.confirm(
            `Delete "${expenseTitle}"? This cannot be undone.`
        )
        if (!confirmed) return

        setDeletingId(expenseId)

        try {
            await apiFetch(`/expenses/${expenseId}/`, {
                method: 'DELETE'
            })
            setExpenses(expenses.filter(exp => exp.id !== expenseId))
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message)
            } else {
                setError('Something went wrong. Please try again.')
            }
        } finally {
            setDeletingId(null)
        }
    }

    // Helper: lookup category name from ID (backend returns category as ID only)
    function getCategoryName(catId) {
        const cat = categories.find(c => c.id === catId)
        return cat ? cat.category_name : 'Unknown'
    }

    // Helper: format amount as £ currency
    function formatCurrency(value) {
        return new Intl.NumberFormat('en-GB', {
            style: 'currency',
            currency: 'GBP'
        }).format(parseFloat(value))
    }

    // Helper: format date nicely
    function formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })
    }

    return (
        <Layout active="expenses">
            <div className="max-w-5xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Expenses</h1>
                        <p className="text-gray-600 mt-1">Track your spending</p>
                    </div>
                    <button
                        onClick={showForm ? closeForm : openCreateForm}
                        disabled={categories.length === 0}
                        className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                            categories.length === 0
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                    >
                        {showForm ? 'Cancel' : '+ Add Expense'}
                    </button>
                </div>

                {/* Warn if no categories exist */}
                {!isLoading && categories.length === 0 && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                        <p className="text-yellow-800 text-sm">
                            You need at least one category before adding expenses.{' '}
                            <a href="/categories" className="underline font-medium">
                                Create a category first
                            </a>
                        </p>
                    </div>
                )}

                {showForm && (
                    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            {isEditMode ? 'Edit Expense' : 'New Expense'}
                        </h2>
                        
                        {formError && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-red-700 text-sm">{formError}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Title <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="e.g. Weekly groceries"
                                        maxLength={300}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        autoFocus
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Amount (£) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0.01"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Category <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={categoryId}
                                        onChange={(e) => setCategoryId(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                                    >
                                        <option value="">Select a category</option>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.category_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Date <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Optional notes"
                                    maxLength={300}
                                    rows={2}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                                        isSubmitting
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            : 'bg-blue-600 text-white hover:bg-blue-700'
                                    }`}
                                >
                                    {isSubmitting 
                                        ? (isEditMode ? 'Saving...' : 'Creating...') 
                                        : (isEditMode ? 'Save Changes' : 'Create Expense')
                                    }
                                </button>
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium text-sm transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {isLoading && (
                    <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
                        <p className="text-gray-500">Loading expenses...</p>
                    </div>
                )}

                {error && !isLoading && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <p className="text-red-700 text-sm">{error}</p>
                        <button 
                            onClick={loadData}
                            className="mt-2 text-sm text-red-700 underline hover:text-red-900"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {!isLoading && !error && expenses.length === 0 && (
                    <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                        <p className="text-gray-500 mb-2">No expenses yet</p>
                        <p className="text-sm text-gray-400">
                            Click "Add Expense" to record your first one
                        </p>
                    </div>
                )}

                {!isLoading && !error && expenses.length > 0 && (
                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {expenses.map(expense => (
                                    <tr key={expense.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                            {expense.title}
                                            {expense.description && (
                                                <p className="text-xs text-gray-500 mt-1">{expense.description}</p>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            <span className="inline-flex px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                                                {getCategoryName(expense.category)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {formatDate(expense.date)}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                                            {formatCurrency(expense.amount)}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-4">
                                                <button
                                                    onClick={() => openEditForm(expense)}
                                                    disabled={deletingId === expense.id}
                                                    className="text-sm font-medium text-blue-600 hover:text-blue-800"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(expense.id, expense.title)}
                                                    disabled={deletingId === expense.id}
                                                    className={`text-sm font-medium ${
                                                        deletingId === expense.id
                                                            ? 'text-gray-400 cursor-not-allowed'
                                                            : 'text-red-600 hover:text-red-800'
                                                    }`}
                                                >
                                                    {deletingId === expense.id ? 'Deleting...' : 'Delete'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </Layout>
    )
}