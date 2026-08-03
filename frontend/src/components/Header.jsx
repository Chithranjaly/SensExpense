export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm px-6 py-4">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
            <span className="text-white font-bold text-xl">$</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">SenseExpense</h1>
            <p className="text-xs text-gray-500 font-medium">Track every expense</p>
          </div>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
          Sign out
        </button>
      </div>
    </header>
  )
}