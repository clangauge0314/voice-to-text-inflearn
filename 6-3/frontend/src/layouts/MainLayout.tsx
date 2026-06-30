import { Outlet } from 'react-router-dom'
import AuthModal from '../components/AuthModal/AuthModal'
import LeftSidebar from '../components/LeftSidebar/LeftSidebar'
import SidebarToggle from '../components/LeftSidebar/SidebarToggle'
import Navbar from '../components/Navbar/Navbar'

const MainLayout = () => {
  return (
    <div className="flex h-screen overflow-hidden">
      <LeftSidebar />
      <SidebarToggle />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Navbar />
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
          <Outlet />
        </main>
      </div>
      <AuthModal />
    </div>
  )
}

export default MainLayout
