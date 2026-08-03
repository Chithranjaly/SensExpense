import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { apiFetch, ApiError } from '../lib/api'

export default function CategoriesPage() {
    const [categories, setCategories] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    const [showForm, setShowForm] = useState(false)
    const [newCategoryName, setNewCategoryName] = useState('')
    const [newDescription, setNewDescription] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [formError, setFormError] = useState('')

    const [deletingId, setDeletingId] = useState(null)

    useEffect(() => {
        fetchCategories()
    }, [])

    async function fetchCategories() {
        setIsLoading(true)
        setError('')

        try {
            const data = await apiFetch('/category/')
            setCategories(data.results)
        } catch (err) {
            // 401 handled globally by apiFetch (redirects) — we won't reach here
            if (err instanceof ApiError) {
                setError(err.message)
            } else {
                setError('Something went wrong. Please try again.')
            }
        } finally {
            setIsLoading(false)
        }
    }

    async function handleCreateCategory(e) {
        e.preventDefault()
        setFormError('')

        if (!newCategoryName.trim()) {
            setFormError('Category name is required')
            return
        }
        if (newCategoryName.length > 200) {
            setFormError('Category name is too long (max 200 characters)')
            return
        }

        setIsSubmitting(true)

        try {
            const data = await apiFetch('/category/', {
                method: 'POST',
                body: JSON.stringify({
                    category_name: newCategoryName.trim(),
                    description: newDescription.trim()
                })
            })

            setCategories([data, ...categories])
            setNewCategoryName('')
            setNewDescription('')
            setShowForm(false)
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

    async function handleDeleteCategory(categoryId, categoryName) {
        const confirmed = window.confirm(
            `Delete "${categoryName}"? This cannot be undone.`
        )
        if (!confirmed) return

        setDeletingId(categoryId)

        try {
            await apiFetch(`/category/${categoryId}/`, {
                method: 'DELETE'
            })
            setCategories(categories.filter(cat => cat.id !== categoryId))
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

    return (
        <Layout active="categories">
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
                        <p className="text-gray-600 mt-1">Organize your expenses</p>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                    >
                        {showForm ? 'Cancel' : '+ Add Category'}
                    </button>
                </div>

                {showForm && (
                    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">New Category</h2>
                        
                        {formError && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-red-700 text-sm">{formError}</p>
                            </div>
                        )}

                        <form onSubmit={handleCreateCategory} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={newCategoryName}
                                    onChange={(e) => setNewCategoryName(e.target.value)}
                                    placeholder="e.g. Food, Transport, Bills"
                                    maxLength={200}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    autoFocus
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={newDescription}
                                    onChange={(e) => setNewDescription(e.target.value)}
                                    placeholder="Optional details about this category"
                                    maxLength={400}
                                    rows={2}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={isSubmitting || !newCategoryName.trim()}
                                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                                        isSubmitting || !newCategoryName.trim()
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            : 'bg-blue-600 text-white hover:bg-blue-700'
                                    }`}
                                >
                                    {isSubmitting ? 'Creating...' : 'Create Category'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false)
                                        setNewCategoryName('')
                                        setNewDescription('')
                                        setFormError('')
                                    }}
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
                        <p className="text-gray-500">Loading categories...</p>
                    </div>
                )}

                {error && !isLoading && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <p className="text-red-700 text-sm">{error}</p>
                        <button 
                            onClick={fetchCategories}
                            className="mt-2 text-sm text-red-700 underline hover:text-red-900"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {!isLoading && !error && categories.length === 0 && (
                    <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                        <p className="text-gray-500 mb-2">No categories yet</p>
                        <p className="text-sm text-gray-400">
                            Click "Add Category" to create your first one
                        </p>
                    </div>
                )}

                {!isLoading && !error && categories.length > 0 && (
                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Name
                                    </th>
                                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Description
                                    </th>
                                    <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {categories.map(category => (
                                    <tr key={category.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                            {category.category_name}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {category.description || <span className="text-gray-400 italic">No description</span>}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => handleDeleteCategory(category.id, category.category_name)}
                                                disabled={deletingId === category.id}
                                                className={`text-sm font-medium transition-colors ${
                                                    deletingId === category.id
                                                        ? 'text-gray-400 cursor-not-allowed'
                                                        : 'text-red-600 hover:text-red-800'
                                                }`}
                                            >
                                                {deletingId === category.id ? 'Deleting...' : 'Delete'}
                                            </button>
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