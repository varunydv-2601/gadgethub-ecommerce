import { useCart } from '../context/CartContext'
import { Link, NavLink } from 'react-router-dom'

function Navbar() {
  const { cartCount } = useCart()
  const navLinkClass = ({ isActive }) =>
    `transition-colors duration-200 hover:text-red-500 ${
      isActive ? 'text-red-500' : 'text-zinc-300'
    }`

  return (
    <header className="border-b border-zinc-800 bg-zinc-950">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        {/* Brand */}
        <Link to="/" className="text-2xl font-bold tracking-tight">
          Gadget<span className="text-red-500">Hub</span>
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-8 text-sm font-medium">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/products" className={navLinkClass}>
            Products
          </NavLink>

          <NavLink
  to="/cart"
  className={({ isActive }) =>
    `rounded-lg border px-4 py-2 transition ${
      isActive
        ? 'border-red-500 text-red-500'
        : 'border-zinc-700 text-zinc-300 hover:border-red-500 hover:text-red-500'
    }`
  }
>
  Cart ({cartCount})
</NavLink>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
