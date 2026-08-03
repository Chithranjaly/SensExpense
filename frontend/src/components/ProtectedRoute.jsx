import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
    const { isAuthenticated, isLoading } = useAuth()

    // Wait for the initial auth check to finish
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-gray-600">Loading...</div>
            </div>
        )
    }

    // Not logged in? Redirect to login page
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    // Logged in — show the protected page
    return children
}