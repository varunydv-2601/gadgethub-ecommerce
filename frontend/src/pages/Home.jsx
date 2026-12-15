
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllProducts } from '../services/productService'
import { useCart } from '../context/CartContext'

const categoryIcons = {
  laptop: '💻',
  computer: '🖥️',
  headphone: '🎧',
  audio: '🎵',
  keyboard: '⌨️',
  mouse: '🖱️',
  charger: '🔌',
  smartwatch: '⌚',
  accessory: '⚡',
}

function getCategoryIcon(categoryName = '') {
  const category = categoryName.toLowerCase()
  const matchedKey = Object.keys(categoryIcons).find((key) =>
    category.includes(key)
  )

  return matchedKey ? categoryIcons[matchedKey] : '⚡'
}

function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const { addToCart } = useCart()

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getAllProducts()
        setProducts(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Failed to fetch homepage products:', err)
        setError('Unable to load featured products.')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  const categories = [
    ...new Set(
      products
        .map((product) => product.categoryName)
        .filter(Boolean)
    ),
  ]

  const featuredProducts = products.slice(0, 4)

  return (
    <main className="overflow-hidden bg-zinc-950 text-white">

      {/* HERO SECTION */}
      <section className="relative border-b border-zinc-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-red-950/40 via-zinc-950 to-zinc-950" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">

          <div>
            <span className="inline-flex items-center rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-red-400">
              Technology meets lifestyle
            </span>

            <h1 className="mt-7 max-w-xl text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
              Upgrade Your
              <span className="block text-red-500">
                Everyday.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-zinc-400 sm:text-lg">
              Discover electronics designed to make work smarter,
              entertainment better, and everyday life easier.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/products"
                className="rounded-xl bg-red-600 px-7 py-4 text-sm font-bold text-white transition hover:bg-red-700"
              >
                Explore Products →
              </Link>

              <Link
                to="/cart"
                className="rounded-xl border border-zinc-700 px-7 py-4 text-sm font-bold text-white transition hover:border-red-500 hover:text-red-400"
              >
                View Cart
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap gap-8">
              <div>
                <p className="text-2xl font-bold">8+</p>
                <p className="mt-1 text-xs text-zinc-500">Products</p>
              </div>

              <div>
                <p className="text-2xl font-bold">100%</p>
                <p className="mt-1 text-xs text-zinc-500">Secure Checkout</p>
              </div>

              <div>
                <p className="text-2xl font-bold">FREE</p>
                <p className="mt-1 text-xs text-zinc-500">Delivery</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute inset-0 rounded-full bg-red-600/10 blur-3xl" />

            <div className="relative rounded-3xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                  GadgetHub Collection
                </span>
                <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                  Explore Now
                </span>
              </div>

              <div className="my-10 grid grid-cols-2 gap-4">
                <div className="flex aspect-square flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-800/70">
                  <span className="text-6xl">💻</span>
                  <span className="mt-4 text-sm font-semibold">Laptops</span>
                </div>

                <div className="mt-8 flex aspect-square flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-800/70">
                  <span className="text-6xl">🎧</span>
                  <span className="mt-4 text-sm font-semibold">Audio</span>
                </div>

                <div className="flex aspect-square flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-800/70">
                  <span className="text-6xl">⌨️</span>
                  <span className="mt-4 text-sm font-semibold">Accessories</span>
                </div>

                <div className="mt-8 flex aspect-square flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-800/70">
                  <span className="text-6xl">⌚</span>
                  <span className="mt-4 text-sm font-semibold">Wearables</span>
                </div>
              </div>

              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                <p className="text-sm font-semibold text-red-400">
                  Find your next favourite gadget.
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Quality electronics. Simple shopping.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY SECTION */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-red-500">
            Browse collections
          </p>

          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Shop by Category
          </h2>

          <p className="mt-3 text-zinc-400">
            Find the right technology for your everyday needs.
          </p>
        </div>

        {loading ? (
          <p className="text-zinc-400">Loading categories...</p>
        ) : categories.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category}
                to="/products"
                className="group rounded-2xl border border-zinc-800 bg-zinc-900 p-6 transition hover:-translate-y-1 hover:border-red-500"
              >
                <span className="text-4xl">
                  {getCategoryIcon(category)}
                </span>

                <h3 className="mt-5 text-lg font-bold">
                  {category}
                </h3>

                <p className="mt-2 text-sm text-zinc-500">
                  Explore collection →
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-zinc-500">No categories available.</p>
        )}
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="border-y border-zinc-800 bg-zinc-900/40">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-red-500">
                Handpicked for you
              </p>

              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                Featured Products
              </h2>

              <p className="mt-3 text-zinc-400">
                Explore some of our popular gadgets.
              </p>
            </div>

            <Link
              to="/products"
              className="text-sm font-semibold text-red-400 transition hover:text-red-300"
            >
              View All Products →
            </Link>
          </div>

          {loading ? (
            <p className="py-12 text-center text-zinc-400">
              Loading featured products...
            </p>
          ) : error ? (
            <p className="py-12 text-center text-red-400">
              {error}
            </p>
          ) : featuredProducts.length === 0 ? (
            <p className="py-12 text-center text-zinc-400">
              No products available right now.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition duration-300 hover:-translate-y-1 hover:border-red-500"
                >
                  <div className="flex h-52 items-center justify-center bg-zinc-800 p-5">
                    <img
                      src={product.imagePath}
                      alt={product.name}
                      className="h-full w-full object-contain"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none'
                      }}
                    />
                  </div>

                  <div className="p-5">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-red-500">
                      {product.categoryName}
                    </p>

                    <h3 className="min-h-14 text-lg font-semibold">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-xl font-bold">
                      ₹{Number(product.price).toLocaleString('en-IN')}
                    </p>

                    <button
                      onClick={() =>
                        addToCart({
                          id: product.id,
                          name: product.name,
                          price: Number(product.price),
                          imagePath: product.imagePath,
                          categoryName: product.categoryName,
                        })
                      }
                      className="mt-5 w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold transition hover:bg-red-700"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* BENEFITS */}
      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-20 sm:grid-cols-3">
        {[
          {
            icon: '🚚',
            title: 'Free Delivery',
            description: 'Enjoy free home delivery on every order.',
          },
          {
            icon: '🔒',
            title: 'Secure Payments',
            description: 'Protected checkout powered by Razorpay.',
          },
          {
            icon: '⚡',
            title: 'Simple Shopping',
            description: 'Discover your gadgets and checkout with ease.',
          },
        ].map((benefit) => (
          <div
            key={benefit.title}
            className="rounded-2xl border border-zinc-800 bg-zinc-900 p-7"
          >
            <span className="text-4xl">{benefit.icon}</span>
            <h3 className="mt-5 text-lg font-bold">{benefit.title}</h3>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              {benefit.description}
            </p>
          </div>
        ))}
      </section>

      {/* FINAL CTA */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-7xl rounded-3xl border border-red-500/20 bg-gradient-to-r from-red-950/60 to-zinc-900 px-8 py-14 text-center sm:py-20">
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Ready to Upgrade Your Setup?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-zinc-400">
            Explore our collection and find the technology that fits your life.
          </p>

          <Link
            to="/products"
            className="mt-8 inline-block rounded-xl bg-red-600 px-8 py-4 text-sm font-bold text-white transition hover:bg-red-700"
          >
            Start Shopping →
          </Link>
        </div>
      </section>

    </main>
  )
}

export default Home
