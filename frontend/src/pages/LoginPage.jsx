import { useState } from "react";
import Layout from "../components/Layout";


export default function LoginPage(){
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [submitted, setSubmitted] = useState(false)
    const [errors, setErrors] = useState({})

    function validationForm(emailValue, passwordValue){
        const newErrors = {}

        if (!emailValue.trim()){
            newErrors.email = 'Email is required'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
            newErrors.email = 'Enter a valid email address'
        }
        if (!passwordValue){
            newErrors.password = 'Password is required'
        } else if (passwordValue.length < 6){
            newErrors.password = 'Password must be at least 6 characters'
        }
        return newErrors
    }

    function handleSubmit(e){
        e.preventDefault()

        const newErrors = validationForm(email, password)

        if (Object.keys(newErrors).length === 0){
            setSubmitted(true)
            setEmail('')
            setPassword('')
            setErrors({})

            setTimeout(() => setSubmitted(false), 3000)
        } else {
            setErrors(newErrors)
        }
    }

    const isFormValid = email.trim() && password.length >= 6 && !Object.keys(validationForm(email, password)).length

    return(
      <Layout>
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="w-full max-w-md bg-white rounded-lg border border-gray-200 p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">Sign in to SenseExpense</h1>

          {submitted && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-700 text-sm">Login successful! Redirecting...</p>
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

            <div className="flex items-center">
              <input
                type="checkbox"
                id="remember"
                className="w-4 h-4 rounded border-gray-300"
              />
              <label htmlFor="remember" className="ml-2 text-sm text-gray-600">
                Remember me
              </label>
            </div>

            <button
              type="submit"
              disabled={!isFormValid}
              className={`w-full py-2 rounded-lg font-medium transition-colors ${
                isFormValid
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Sign in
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