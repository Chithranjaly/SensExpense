import { useState } from "react"
import { useNavigate } from "react-router-dom"
import Layout from "../components/Layout"

export default function RegisterPage() {
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [password2, setPassword2] = useState('')
    const [errors, setErrors] = useState({})
    const [loading, setLoading] = useState(false)
    const [apiError, setApiError] = useState('')

    const navigate = useNavigate()

    // Real-time validation — updates on every keystroke
    function validateField(fieldName, value, allValues) {
        const newErrors = { ...errors }

        if (fieldName === 'username' || fieldName === 'all') {
            const val = fieldName === 'username' ? value : allValues.username
            if (!val.trim()) {
                newErrors.username = 'Username is required'
            } else if (val.length < 3) {
                newErrors.username = 'Username must be at least 3 characters'
            } else if (!/^[a-zA-Z0-9_.-]+$/.test(val)) {
                newErrors.username = 'Only letters, numbers, and . _ - allowed'
            } else {
                delete newErrors.username
            }
        }

        if (fieldName === 'email' || fieldName === 'all') {
            const val = fieldName === 'email' ? value : allValues.email
            if (!val.trim()) {
                newErrors.email = 'Email is required'
            } else if (!val.includes('@') || !val.includes('.')) {
                newErrors.email = 'Enter a valid email address'
            } else {
                delete newErrors.email
            }
        }

        if (fieldName === 'password' || fieldName === 'all') {
            const val = fieldName === 'password' ? value : allValues.password
            const pwErrors = []
            if (!val) {
                pwErrors.push('Password is required')
            } else {
                if (val.length < 8) pwErrors.push('At least 8 characters')
                if (!/[a-zA-Z]/.test(val)) pwErrors.push('Include at least one letter')
                if (/^\d+$/.test(val)) pwErrors.push('Cannot be entirely numeric')
            }
            if (pwErrors.length > 0) {
                newErrors.password = pwErrors.join(' • ')
            } else {
                delete newErrors.password
            }
        }

        if (fieldName === 'password2' || fieldName === 'password' || fieldName === 'all') {
            const p1 = fieldName === 'password' ? value : allValues.password
            const p2 = fieldName === 'password2' ? value : allValues.password2
            if (p2 && p1 !== p2) {
                newErrors.password2 = 'Passwords do not match'
            } else {
                delete newErrors.password2
            }
        }

        return newErrors
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setApiError('')

        // Final validation on all fields
        const finalErrors = validateField('all', null, { username, email, password, password2 })
        if (Object.keys(finalErrors).length > 0) {
            setErrors(finalErrors)
            return
        }

        setLoading(true)

        try {
            const response = await fetch('http://localhost:8000/api/v1/accounts/register/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    username: username.trim(),
                    email: email.trim(),
                    password: password,
                    password2: password2
                })
            })

            const data = await response.json()

            if (response.ok) {
                // Redirect to login with success message
                navigate('/login?registered=true')
            } else {
                // Handle Django validation errors
                const backendErrors = {}
                let generalError = ''

                if (data.username) {
                    backendErrors.username = Array.isArray(data.username) ? data.username[0] : data.username
                }
                if (data.email) {
                    backendErrors.email = Array.isArray(data.email) ? data.email[0] : data.email
                }
                if (data.password) {
                    backendErrors.password = Array.isArray(data.password) ? data.password[0] : data.password
                }
                if (data.non_field_errors) {
                    generalError = Array.isArray(data.non_field_errors) 
                        ? data.non_field_errors[0] 
                        : data.non_field_errors
                }
                if (data.detail) {
                    generalError = data.detail
                }

                if (Object.keys(backendErrors).length > 0) {
                    setErrors(backendErrors)
                }
                if (generalError) {
                    setApiError(generalError)
                }
                if (Object.keys(backendErrors).length === 0 && !generalError) {
                    setApiError('Registration failed. Please try again.')
                }
            }
        } catch (error) {
            setApiError('Cannot connect to server. Is the backend running?')
        } finally {
            setLoading(false)
        }
    }

    const isFormValid = 
        username.trim() && 
        email.trim() && 
        password && 
        password2 && 
        Object.keys(errors).length === 0

    return (
        <Layout>
            <div className="flex items-center justify-center min-h-screen bg-gray-50 py-8">
                <div className="w-full max-w-md bg-white rounded-lg border border-gray-200 p-8 shadow-sm">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">
                        Create your account
                    </h1>
                    <p className="text-center text-sm text-gray-600 mb-6">
                        Start tracking your expenses with SenseExpense
                    </p>

                    {apiError && (
                        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-red-700 text-sm">{apiError}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Username
                            </label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => {
                                    const newVal = e.target.value
                                    setUsername(newVal)
                                    setErrors(validateField('username', newVal, { username: newVal, email, password, password2 }))
                                }}
                                placeholder="e.g. John Doe"
                                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                                    errors.username 
                                        ? 'border-red-500 focus:ring-red-500' 
                                        : 'border-gray-300 focus:ring-blue-500'
                                }`}
                            />
                            {errors.username && (
                                <p className="text-red-500 text-sm mt-1">{errors.username}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => {
                                    const newVal = e.target.value
                                    setEmail(newVal)
                                    setErrors(validateField('email', newVal, { username, email: newVal, password, password2 }))
                                }}
                                placeholder="you@example.com"
                                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                                    errors.email 
                                        ? 'border-red-500 focus:ring-red-500' 
                                        : 'border-gray-300 focus:ring-blue-500'
                                }`}
                            />
                            {errors.email && (
                                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => {
                                    const newVal = e.target.value
                                    setPassword(newVal)
                                    setErrors(validateField('password', newVal, { username, email, password: newVal, password2 }))
                                }}
                                placeholder="At least 8 characters"
                                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                                    errors.password 
                                        ? 'border-red-500 focus:ring-red-500' 
                                        : 'border-gray-300 focus:ring-blue-500'
                                }`}
                            />
                            {errors.password ? (
                                <p className="text-red-500 text-sm mt-1">{errors.password}</p>
                            ) : (
                                <p className="text-xs text-gray-500 mt-1">
                                    Min 8 chars • Include a letter • Not entirely numeric
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Confirm password
                            </label>
                            <input
                                type="password"
                                value={password2}
                                onChange={(e) => {
                                    const newVal = e.target.value
                                    setPassword2(newVal)
                                    setErrors(validateField('password2', newVal, { username, email, password, password2: newVal }))
                                }}
                                placeholder="Re-enter your password"
                                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                                    errors.password2 
                                        ? 'border-red-500 focus:ring-red-500' 
                                        : 'border-gray-300 focus:ring-blue-500'
                                }`}
                            />
                            {errors.password2 && (
                                <p className="text-red-500 text-sm mt-1">{errors.password2}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={!isFormValid || loading}
                            className={`w-full py-2 rounded-lg font-medium transition-colors ${
                                isFormValid && !loading
                                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                        >
                            {loading ? 'Creating account...' : 'Create account'}
                        </button>
                    </form>

                    <p className="text-center text-sm text-gray-600 mt-6">
                        Already have an account?{' '}
                        <a href="/login" className="text-blue-600 hover:underline font-medium">
                            Sign in
                        </a>
                    </p>
                </div>
            </div>
        </Layout>
    )
}