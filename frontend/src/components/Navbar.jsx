import { useAuth } from '../context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
import { CgProfile } from "react-icons/cg";


export default function Navbar({ active = 'dashboard' }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', href: '/dashboard' },
    { id: 'expenses', label: 'Expenses', href: '/expenses' },
    { id: 'categories', label: 'Categories', href: '/categories' }
  ]

  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        <div className="flex gap-8">
          {navItems.map(item => (
            
            <Link
              key={item.id}
              to={item.href}
              className={`py-2 px-1 text-sm font-medium transition-colors border-b-2 ${
                active === item.id
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {isAuthenticated && (
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 text-sm text-gray-600">
              <CgProfile className="text-xl text-gray-700" />
              {user?.username}
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              Logout
            </button>
          </div>
        )}

      </div>
    </nav>
  )
}