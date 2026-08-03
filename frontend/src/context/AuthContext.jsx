import { createContext, useContext, useState, useEffect } from 'react'

// Create the context — this is the "shape" of what we share globally
const AuthContext = createContext(null)

// The Provider — wraps the app and holds the auth state
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)          // the logged-in user's info
    const [isLoading, setIsLoading] = useState(true) // true while checking on page load

    // Run once on app startup — check if user is already logged in
    useEffect(() => {
        checkAuthStatus()
    }, [])

    // Listen for session expiration events dispatched by apiFetch
useEffect(() => {
    function handleExpiredSession() {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        setUser(null)
        // Redirect to login — use window.location for a full page reload
        // to ensure all component state resets cleanly
        window.location.href = '/login?session_expired=true'
    }

    window.addEventListener('auth:expired', handleExpiredSession)

    // Cleanup: remove listener when component unmounts
    return () => {
        window.removeEventListener('auth:expired', handleExpiredSession)
    }
    }, [])

    async function checkAuthStatus() {
        const accessToken = localStorage.getItem('access_token')
        
        if (!accessToken) {
            setIsLoading(false)
            return
        }

        // We have a token — verify it's still valid by calling /whoami/
        try {
            const response = await fetch('http://localhost:8000/api/v1/accounts/whoami/', {
                headers: {
                    'Authorization': 'Bearer ' + accessToken
                }
            })

            if (response.ok) {
                const data = await response.json()
                setUser(data)  // { username, id }
            } else {
                // Server responded but rejected the token — it's expired or invalid
                localStorage.removeItem('access_token')
                localStorage.removeItem('refresh_token')
            }
        } catch (error) {
            // Network error — backend might be down
            // If we have a token, TRUST it optimistically instead of logging out
            // The next authenticated request will fail cleanly if the token is bad
            console.error('Auth check failed:', error)
            
            // Optimistically restore user from token payload
            // JWT tokens are base64-encoded — we can read them client-side (not verify, just read)
            try {
                const payload = JSON.parse(atob(accessToken.split('.')[1]))
                setUser({
                    username: payload.username,
                    email: payload.email,
                    id: payload.user_id
                })
            } catch {
                // Token is malformed — actually log out
                localStorage.removeItem('access_token')
                localStorage.removeItem('refresh_token')
            }
        } finally {
            setIsLoading(false)
        }
    }

    // Called after successful login
    function login(userData) {
        setUser(userData)
    }

    // Called when user clicks logout
    async function logout() {
        const refreshToken = localStorage.getItem('refresh_token')
        const accessToken = localStorage.getItem('access_token')

        // Tell backend to blacklist the refresh token
        if (refreshToken && accessToken) {
            try {
                await fetch('http://localhost:8000/api/v1/accounts/logout/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + accessToken
                    },
                    body: JSON.stringify({ refresh: refreshToken })
                })
            } catch (error) {
                console.error('Logout API failed:', error)
                // Continue anyway — clear local state
            }
        }

        // Clean up locally regardless of API result
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        setUser(null)
    }

    // Everything we expose to consumers
    const value = {
        user,
        isAuthenticated: !!user,   // derived: true if user object exists
        isLoading,
        login,
        logout
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

// Custom hook — any component uses this to access auth
export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider')
    }
    return context
}