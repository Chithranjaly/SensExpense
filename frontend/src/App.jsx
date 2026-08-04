import CategoriesPage from './pages/CategoriesPage'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import ExpensesPage from './pages/ExpensesPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route 
              path="/categories" 
              element={
                  <ProtectedRoute>
                      <CategoriesPage />
                  </ProtectedRoute>
              } 
          />
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route 
              path="/expenses" 
              element={
                  <ProtectedRoute>
                      <ExpensesPage />
                  </ProtectedRoute>
              } 
          />
          <Route path="/login" element={<LoginPage />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}