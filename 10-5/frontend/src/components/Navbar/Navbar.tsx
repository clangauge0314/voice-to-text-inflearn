import { NavLink } from 'react-router-dom'

const Navbar = () => {
  return (
    <nav className="shrink-0 border-b border-black/20 bg-white transition-colors">
      <div className="mx-auto flex h-10 max-w-8xl items-center px-4">
        <NavLink to="/" className="text-base font-bold text-black">
          Voice to Text
        </NavLink>
      </div>
    </nav>
  )
}

export default Navbar
