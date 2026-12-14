
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 sm:grid-cols-2">

        {/* Brand */}
        <div>
          <Link to="/" className="text-2xl font-bold">
            Gadget<span className="text-red-500">Hub</span>
          </Link>

          <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-400">
            Discover quality electronics, smart accessories, and everyday
            technology at GadgetHub.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-semibold text-white">Quick Links</h3>

          <div className="mt-3 flex flex-col gap-2 text-sm text-zinc-400">
            <Link to="/" className="hover:text-red-500">Home</Link>
            <Link to="/products" className="hover:text-red-500">Products</Link>
            <Link to="/cart" className="hover:text-red-500">Shopping Cart</Link>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-zinc-800 px-6 py-5 text-center text-sm text-zinc-500">
        © {new Date().getFullYear()} GadgetHub. All rights reserved.
      </div>
    </footer>
  )
}

export default Footer
