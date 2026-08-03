import Header from './Header'
import Navbar from './Navbar'
import Footer from './Footer'

export default function Layout({ children, navActive = 'dashboard' }) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header />
      <Navbar active={navActive} />
      
      <main className="flex-1 max-w-7xl mx-auto w-full py-8 px-6">
        {children}
      </main>
      
      <Footer />
    </div>
  )
}