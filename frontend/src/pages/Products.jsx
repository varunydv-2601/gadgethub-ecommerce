
import { useEffect, useState } from 'react'
import { getAllProducts } from '../services/productService'
import { useCart } from '../context/CartContext'

function Products() {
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
        console.log('Fetched products:', data)
        setProducts(Array.isArray(data) ? data : [])      } catch (err) {
        console.error('Failed to fetch products:', err)
        setError('Unable to load products. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-zinc-400">Loading products...</p>
      </div>
    )
  }


  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-red-500">{error}</p>
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-red-500">
          Our Collection
        </p>

        <h1 className="text-4xl font-bold text-white">
          Explore Products
        </h1>

        <p className="mt-3 text-zinc-400">
          Discover quality gadgets for your everyday needs.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => (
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

              <h2 className="mb-2 text-lg font-semibold text-white">
                {product.name}
              </h2>

              <p className="mb-5 min-h-12 text-sm leading-6 text-zinc-400">
                {product.description}
              </p>

              <div className="flex items-center justify-between gap-3">
                <span className="text-lg font-bold text-white">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </span>

                <button
                  onClick={() => addToCart({
                    id: product.id,
                    name: product.name,
                    price: Number(product.price),
                    imagePath: product.imagePath,
                    categoryName: product.categoryName,
                  })}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Products
