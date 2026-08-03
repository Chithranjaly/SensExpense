export default function Navbar({ active = 'dashboard' }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', href: '/dashboard' },
    { id: 'expenses', label: 'Expenses', href: '/expenses' },
    { id: 'categories', label: 'Categories', href: '/categories' }
  ]

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="max-w-7xl mx-auto">
        <div className="flex gap-8">
          {navItems.map(item => (
            
            <a key={item.id}
              href={item.href}
              className={`py-2 px-1 text-sm font-medium transition-colors border-b-2 ${
                active === item.id
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  )
}