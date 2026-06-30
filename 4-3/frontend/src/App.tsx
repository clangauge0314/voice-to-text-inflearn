import LeftSidebar from './components/LeftSidebar/LeftSidebar'
import SidebarToggle from './components/LeftSidebar/SidebarToggle'
import Navbar from './components/Navbar/Navbar'

export default function App() {
  return (
    <div className="flex h-screen overflow-hidden">
      <LeftSidebar />
      <SidebarToggle />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Navbar />
        <main className="flex flex-1 overflow-auto bg-neutral-50">
          <div className="flex flex-1 items-center justify-center">
            <span className="text-lg font-medium text-neutral-700">Main Content</span>
          </div>
        </main>
      </div>
    </div>
  )
}
