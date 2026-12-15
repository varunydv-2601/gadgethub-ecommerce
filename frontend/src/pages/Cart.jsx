
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

function Cart() {
  const {
    cartItems,
    cartSubtotal,
    updateQuantity,
    removeFromCart,
  } = useCart()

  const formatPrice = (price) =>
    Number(price).toLocaleString('en-IN')

  if (cartItems.length === 0) {
    return (
      <section className="flex min-h-[65vh] flex-col items-center justify-center px-6 text-center">
        <div className="mb-5 text-6xl">🛒</div>

        <h1 className="text-3xl font-bold text-white">
          Your Cart is Empty
        </h1>

        <p className="mt-3 text-zinc-400">
          Looks like you haven't added any products yet.
        </p>

        <Link
          to="/products"
          className="mt-7 rounded-lg bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-700"
        >
          Explore Products
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-red-500">
          Your Shopping Bag
        </p>

        <h1 className="text-4xl font-bold text-white">
          Shopping Cart
        </h1>

        <p className="mt-3 text-zinc-400">
          You have {cartItems.length} different product(s) in your cart.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">

        {/* Cart Products */}
        <div className="space-y-5 lg:col-span-2">
          {cartItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:flex-row sm:items-center"
            >
              <div className="flex h-32 w-full shrink-0 items-center justify-center rounded-xl bg-zinc-800 p-3 sm:w-36">
                <img
                  src={item.imagePath}
                  alt={item.name}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="flex-1">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-red-500">
                  {item.categoryName}
                </p>

                <h2 className="text-lg font-semibold text-white">
                  {item.name}
                </h2>

                <p className="mt-2 text-zinc-400">
                  ₹{formatPrice(item.price)}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <div className="flex items-center rounded-lg border border-zinc-700">
                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                      className="px-3 py-2 text-white hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      −
                    </button>

                    <span className="min-w-10 text-center text-white">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                      className="px-3 py-2 text-white hover:text-red-500"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-sm font-medium text-red-500 hover:text-red-400"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs text-zinc-500">
                  Item Total
                </p>

                <p className="mt-1 text-lg font-bold text-white">
                  ₹{formatPrice(item.price * item.quantity)}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Order Summary */}
        <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="mb-6 text-xl font-bold text-white">
            Order Summary
          </h2>

          <div className="flex justify-between text-sm text-zinc-400">
            <span>Products ({cartItems.reduce(
              (total, item) => total + item.quantity, 0
            )})</span>

            <span>₹{formatPrice(cartSubtotal)}</span>
          </div>

          <div className="my-5 border-t border-zinc-800" />

          <div className="flex justify-between text-lg font-bold text-white">
            <span>Subtotal</span>
            <span>₹{formatPrice(cartSubtotal)}</span>
          </div>

          <p className="mt-3 text-xs text-zinc-500">
            Shipping and final charges will be calculated during checkout.
          </p>

          <Link
            to="/checkout"
            className="mt-7 block rounded-lg bg-red-600 px-5 py-3 text-center font-semibold text-white transition hover:bg-red-700"
          >
            Proceed to Checkout
          </Link>

          <Link
            to="/products"
            className="mt-4 block text-center text-sm text-zinc-400 transition hover:text-white"
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </section>
  )
}

export default Cart
