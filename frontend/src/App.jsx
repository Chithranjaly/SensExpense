import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'

export default function App() {
  return (
    <LoginPage></LoginPage>
    // <Layout navActive="dashboard">
    //   <div className="space-y-6">
    //     <div>
    //       <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back</h2>
    //       <p className="text-gray-600">Track your expenses and manage your spending with SenseExpense.</p>
    //     </div>

    //     <div className="grid grid-cols-3 gap-4">
    //       <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
    //         <p className="text-gray-500 text-sm font-medium mb-2">Total spent this month</p>
    //         <p className="text-3xl font-bold text-gray-900">£0.00</p>
    //       </div>
    //       <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
    //         <p className="text-gray-500 text-sm font-medium mb-2">Total expenses</p>
    //         <p className="text-3xl font-bold text-gray-900">0</p>
    //       </div>
    //       <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
    //         <p className="text-gray-500 text-sm font-medium mb-2">Categories</p>
    //         <p className="text-3xl font-bold text-gray-900">0</p>
    //       </div>
    //     </div>

    //     <div className="bg-white rounded-lg border border-gray-200 p-8 shadow-sm text-center">
    //       <p className="text-gray-600 mb-4">No expenses yet. Start by adding your first expense.</p>
    //       <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium">
    //         Add expense
    //       </button>
    //     </div>
    //   </div>
    // </Layout>
  )
}