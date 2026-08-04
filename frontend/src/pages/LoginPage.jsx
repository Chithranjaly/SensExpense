import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";


export default function LoginPage(){
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [errors, setErrors] = useState({})
    const [loading, setLoading] = useState(false)
    const [apiError, setApiError] = useState('')
    const { login } = useAuth()
    
    const navigate = useNavigate()

    const [successMessage, setSuccessMessage] = useState('')

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        if (params.get('session_expired') === 'true') {
            setApiError('Your session has expired. Please log in again.')
        }
        if (params.get('registered') === 'true') {
            setSuccessMessage('Account created! Please sign in with your credentials.')
        }
    }, [])

    function validationForm(emailValue, passwordValue){
        const newErrors = {}

        if (!emailValue.trim()){
            newErrors.email = 'Email is required'
        } else if (!emailValue.includes('@') || !emailValue.includes('.')){
            newErrors.email = 'Enter a valid email address'
        }

        if (!passwordValue){
            newErrors.password = 'Password is required'
        } else if (passwordValue.length < 6){
            newErrors.password = 'Password must be at least 6 characters'
        }
        return newErrors
    }

    async function handleSubmit(e){
        e.preventDefault()
        setApiError('')

        const newErrors = validationForm(email, password)
        if (Object.keys(newErrors).length !== 0){
            setErrors(newErrors)
            return
        }

        setLoading(true)

        try {
            const response = await fetch('http://localhost:8000/api/v1/accounts/token/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            })

            const data = await response.json()

            if (response.ok) {
                localStorage.setItem('access_token', data.access)
                localStorage.setItem('refresh_token', data.refresh)
                
                // Fetch user info to populate context
                const whoResponse = await fetch('http://localhost:8000/api/v1/accounts/whoami/', {
                    headers: { 'Authorization': 'Bearer ' + data.access }
                })
                const userData = await whoResponse.json()
                login(userData)
                
                navigate('/dashboard')
            } else {
                const errorMessage = data.detail 
                    || (Array.isArray(data.non_field_errors) ? data.non_field_errors[0] : null)
                    || (Array.isArray(data) ? data[0] : null)
                    || 'Login failed. Please check your credentials.'
                setApiError(errorMessage)
            }
        } catch (error) {
            setApiError('Cannot connect to server. Is the backend running?')
        } finally {
            setLoading(false)
        }
    }

    const isFormValid = email.trim() && password.length >= 6 && !Object.keys(validationForm(email, password)).length

    return(
        <Layout>
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="w-full max-w-md bg-white rounded-lg border border-gray-200 p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">Sign in to SenseExpense</h1>
          {successMessage && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-700 text-sm">{successMessage}</p>
              </div>
          )}
          {apiError && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{apiError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                    const newEmail = e.target.value
                    setEmail(newEmail)
                    setErrors(validationForm(newEmail, password))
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                    const newPassword = e.target.value
                    setPassword(newPassword)
                    setErrors(validationForm(email, newPassword))
                }}
                placeholder="At least 6 characters"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                    errors.password 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-gray-300 focus:ring-blue-500'
                }`}
              />
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password}</p>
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
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Don't have an account?{' '}
            <a href="/register" className="text-blue-600 hover:underline font-medium">
              Sign up
            </a>
          </p>
        </div>
      </div>
    </Layout>
    )

}