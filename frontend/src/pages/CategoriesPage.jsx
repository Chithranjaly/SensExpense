import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { apiFetch, ApiError } from '../lib/api'

export default function CategoriesPage() {
    // List state
    const [categories, setCategories] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    // Form state — used for BOTH create and edit
    const [showForm, setShowForm] = useState(false)
    const [editingCategory, setEditingCategory] = useState(null)  // null = create mode, object = edit mode
    const [categoryName, setCategoryName] = useState('')
    const [description, setDescription] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [formError, setFormError] = useState('')

    // Delete state
    const [deletingId, setDeletingId] = useState(null)

    // Derived flag — what mode is the form in?
    const isEditMode = editingCategory !== null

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
            if (err instanceof ApiError) {
                setError(err.message)
            } else {
                setError('Something went wrong. Please try again.')
            }
        } finally {
            setIsLoading(false)
        }
    }

    function openCreateForm() {
        setEditingCategory(null)
        setCategoryName('')
        setDescription('')
        setFormError('')
        setShowForm(true)
    }

    function openEditForm(category) {
        setEditingCategory(category)
        setCategoryName(category.category_name)
        setDescription(category.description || '')
        setFormError('')
        setShowForm(true)
    }

    function closeForm() {
        setShowForm(false)
        setEditingCategory(null)
        setCategoryName('')
        setDescription('')
        setFormError('')
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setFormError('')

        if (!categoryName.trim()) {
            setFormError('Category name is required')
            return
        }
        if (categoryName.length > 200) {
            setFormError('Category name is too long (max 200 characters)')
            return
        }

        setIsSubmitting(true)

        try {
            const payload = {
                category_name: categoryName.trim(),
                description: description.trim()
            }

            let data
            if (isEditMode) {
                // PATCH — update existing
                data = await apiFetch(`/category/${editingCategory.id}/`, {
                    method: 'PATCH',
                    body: JSON.stringify(payload)
                })
                // Replace the updated category in local state
                setCategories(categories.map(cat => 
                    cat.id === editingCategory.id ? data : cat
                ))
            } else {
                // POST — create new
                data = await apiFetch('/category/', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                })
                // Add to top of list
                setCategories([data, ...categories])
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

    async function handleDeleteCategory(categoryId, name) {
        const confirmed = window.confirm(
            `Delete "${name}"? This cannot be undone.`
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
                        onClick={showForm ? closeForm : openCreateForm}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                    >
                        {showForm ? 'Cancel' : '+ Add Category'}
                    </button>
                </div>

                {showForm && (
                    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            {isEditMode ? 'Edit Category' : 'New Category'}
                        </h2>
                        
                        {formError && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-red-700 text-sm">{formError}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={categoryName}
                                    onChange={(e) => setCategoryName(e.target.value)}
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
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Optional details about this category"
                                    maxLength={400}
                                    rows={2}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={isSubmitting || !categoryName.trim()}
                                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                                        isSubmitting || !categoryName.trim()
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            : 'bg-blue-600 text-white hover:bg-blue-700'
                                    }`}
                                >
                                    {isSubmitting 
                                        ? (isEditMode ? 'Saving...' : 'Creating...') 
                                        : (isEditMode ? 'Save Changes' : 'Create Category')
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
                                            <div className="flex justify-end gap-4">
                                                <button
                                                    onClick={() => openEditForm(category)}
                                                    disabled={deletingId === category.id}
                                                    className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
                                                >
                                                    Edit
                                                </button>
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