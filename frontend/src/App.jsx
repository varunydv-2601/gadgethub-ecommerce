
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { CartProvider } from './context/CartContext'
import Products from './pages/Products'

function Home() {
  return <h1 className="p-10 text-3xl font-bold">GadgetHub Home</h1>
}

function Cart() {
  return <h1 className="p-10 text-3xl font-bold">Shopping Cart</h1>
}

function Checkout() {
  return <h1 className="p-10 text-3xl font-bold">Checkout Page</h1>
}

function OrderSuccess() {
  return <h1 className="p-10 text-3xl font-bold">Order Successful!</h1>
}

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />
        </Routes>

        <Footer />
      </BrowserRouter>
    </CartProvider>
  )
}

export default App
