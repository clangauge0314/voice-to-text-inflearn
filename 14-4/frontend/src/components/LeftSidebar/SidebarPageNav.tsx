import { Crown, Home } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navLinkClassName = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-black text-white dark:bg-white dark:text-black'
      : 'text-black hover:bg-black/5 dark:text-white dark:hover:bg-white/5'
  }`

const SidebarPageNav = () => {
  return (
    <nav className="px-3 pb-2">
      <p className="px-1 pb-2 pt-4 text-xs font-medium text-black/45 dark:text-white/45">페이지</p>
      <ul className="space-y-0.5">
        <li>
          <NavLink to="/" end className={navLinkClassName}>
            <Home size={16} />
            홈
          </NavLink>
        </li>
        <li>
          <NavLink to="/membership" className={navLinkClassName}>
            <Crown size={16} />
            크레딧 충전
          </NavLink>
        </li>
      </ul>
    </nav>
  )
}

export default SidebarPageNav
