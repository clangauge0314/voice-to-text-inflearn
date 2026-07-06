import { NavLink } from 'react-router-dom'

const Navbar = () => {
  return (
    <nav className="shrink-0 border-b border-black/20 bg-white transition-colors dark:border-white/20 dark:bg-black">
      <div className="mx-auto flex h-10 max-w-8xl items-center px-4">
        <NavLink to="/" className="text-base font-bold text-black dark:text-white">
          Voice to Text
        </NavLink>
      </div>
    </nav>
  )
}

export default Navbar
