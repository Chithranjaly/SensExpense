import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'

export default function DashboardPage() {
    const { user } = useAuth()

    return (
        <Layout>
            <div className="max-w-4xl mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    Welcome back, {user?.username}!
                </h1>
                <p className="text-gray-600 mb-8">
                    Here's your expense overview.
                </p>

                <div className="bg-white rounded-lg border border-gray-200 p-8 shadow-sm">
                    <p className="text-gray-500 text-center">
                        Dashboard content coming in the next exercise 
                    </p>
                </div>
            </div>
        </Layout>
    )
}