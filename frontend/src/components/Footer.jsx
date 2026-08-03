export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16 py-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            <p>&copy; 2026 SenseExpense by Chithra</p>
          </div>
          <div className="flex gap-6">
            
              <a href="https://github.com/chithranjaly/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-600 hover:text-blue-600 font-medium text-sm transition-colors">
              GitHub
            </a>
            
              <a href="https://www.linkedin.com/in/chithranjaly-k-s-a28b57217/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-600 hover:text-blue-600 font-medium text-sm transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}