
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import api from '../services/api'

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true)
      return
    }

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)

    document.body.appendChild(script)
  })
}

function Checkout() {
  const { cartItems, clearCart } = useCart()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    address: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [pendingOrder, setPendingOrder] = useState(null)
  const [verificationFailed, setVerificationFailed] = useState(false)

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(price)

  const cartSubtotal = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  )

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handlePaymentVerification = async (
    paymentResponse,
    createdOrder
  ) => {
    setLoading(true)
    setError('')

    try {
      const verificationPayload = {
        orderId: createdOrder.id,
        razorpayOrderId: paymentResponse.razorpay_order_id,
        razorpayPaymentId: paymentResponse.razorpay_payment_id,
        razorpaySignature: paymentResponse.razorpay_signature,
      }

      const verificationResponse = await api.post(
        '/payments/verify',
        verificationPayload
      )

      if (
        verificationResponse.data.success !== true ||
        verificationResponse.data.orderStatus !== 'CONFIRMED'
      ) {
        throw new Error(
          'Payment verification was not confirmed by the server.'
        )
      }

      // Fetch the latest confirmed order from the backend.
      let confirmedOrder = {
        ...createdOrder,
        status: verificationResponse.data.orderStatus,
      }

      try {
        const orderResponse = await api.get(
          `/orders/${createdOrder.id}`
        )

        confirmedOrder = orderResponse.data
      } catch (fetchError) {
        console.error(
          'Unable to refresh confirmed order:',
          fetchError
        )
      }

      // Clear cart only after successful backend verification.
      clearCart()

      navigate('/order-success', {
        replace: true,
        state: {
          order: confirmedOrder,
          paymentId: paymentResponse.razorpay_payment_id,
        },
      })
    } catch (err) {
      console.error('Payment verification failed:', err)

      // Do not initiate another payment automatically.
      setVerificationFailed(true)

      setError(
        'Payment was submitted, but server verification could not be completed. Do not make another payment. Please contact support with your order ID: ' +
          createdOrder.id
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (verificationFailed) {
      setError(
        'Payment verification is pending. Please contact support instead of attempting another payment.'
      )
      return
    }

    if (cartItems.length === 0) {
      setError('Your cart is empty.')
      return
    }

    try {
      setLoading(true)

      // Step 1: Create or reuse the pending GadgetHub order.
      let createdOrder = pendingOrder

      if (!createdOrder) {
        const orderPayload = {
          customerName: formData.customerName.trim(),
          email: formData.email.trim(),
          address: formData.address.trim(),
          items: cartItems.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
        }

        const orderResponse = await api.post(
          '/orders',
          orderPayload
        )

        createdOrder = orderResponse.data

        if (!createdOrder?.id) {
          throw new Error(
            'Order was created but its ID was not received.'
          )
        }

        setPendingOrder(createdOrder)
      }

      // Step 2: Load Razorpay Checkout.
      const scriptLoaded = await loadRazorpayScript()

      if (!scriptLoaded) {
        throw new Error(
          'Unable to load Razorpay Checkout. Check your internet connection.'
        )
      }

      // Step 3: Create Razorpay order using backend.
      const paymentOrderResponse = await api.post(
        '/payments/create-order',
        {
          orderId: createdOrder.id,
        }
      )

      const paymentOrder = paymentOrderResponse.data

      // Step 4: Configure Razorpay Checkout.
      const options = {
        key: paymentOrder.razorpayKeyId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: 'GadgetHub',
        description: `Payment for Order #${createdOrder.id}`,
        order_id: paymentOrder.razorpayOrderId,

        prefill: {
          name: formData.customerName,
          email: formData.email,
        },

        theme: {
          color: '#dc2626',
        },

        handler: async function (paymentResponse) {
          await handlePaymentVerification(
            paymentResponse,
            createdOrder
          )
        },

        modal: {
          ondismiss: function () {
            setLoading(false)
            setError(
              'Payment window closed. Your order is still pending. You can retry payment.'
            )
          },
        },
      }

      const razorpay = new window.Razorpay(options)

      razorpay.on('payment.failed', function (response) {
        console.error('Razorpay payment failed:', response.error)

        setLoading(false)

        setError(
          response.error?.description ||
            'Payment failed. Your order is still pending. Please try again.'
        )
      })

      // Step 5: Open Razorpay Checkout.
      razorpay.open()

      setLoading(false)
    } catch (err) {
      console.error('Checkout failed:', err)

      setError(
        err.response?.data?.message ||
          err.message ||
          'Unable to process checkout. Please try again.'
      )

      setLoading(false)
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[70vh] bg-zinc-950 flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-bold text-white mb-3">
          Your cart is empty
        </h1>

        <p className="text-zinc-400 mb-6">
          Add some products before proceeding to checkout.
        </p>

        <Link
          to="/products"
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold"
        >
          Explore Products
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white px-4 py-12">
      <div className="max-w-6xl mx-auto">

        <div className="mb-10">
          <p className="text-red-500 font-semibold text-sm mb-2">
            GADGETHUB CHECKOUT
          </p>

          <h1 className="text-3xl md:text-4xl font-bold">
            Complete Your Order
          </h1>

          <p className="text-zinc-400 mt-2">
            Enter your delivery information to continue.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          <div className="lg:col-span-2">
            <form
              onSubmit={handleSubmit}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8"
            >
              <h2 className="text-xl font-semibold mb-6">
                Delivery Information
              </h2>

              <div className="space-y-5">

                <div>
                  <label className="block text-sm text-zinc-300 mb-2">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    maxLength={100}
                    autoComplete="name"
                    disabled={Boolean(pendingOrder)}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-3 outline-none focus:border-red-500 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-300 mb-2">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                    maxLength={150}
                    autoComplete="email"
                    disabled={Boolean(pendingOrder)}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-3 outline-none focus:border-red-500 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-300 mb-2">
                    Delivery Address
                  </label>

                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter your complete delivery address"
                    required
                    maxLength={500}
                    rows={4}
                    autoComplete="street-address"
                    disabled={Boolean(pendingOrder)}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-3 outline-none focus:border-red-500 resize-none disabled:opacity-60"
                  />
                </div>

              </div>

              {error && (
                <div className="mt-5 bg-red-950/50 border border-red-800 text-red-300 rounded-lg p-4 text-sm">
                  {error}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 mt-8">

                {!pendingOrder && (
                  <Link
                    to="/cart"
                    className="text-center border border-zinc-700 hover:bg-zinc-800 px-6 py-3 rounded-lg font-semibold"
                  >
                    Back to Cart
                  </Link>
                )}

                <button
                  type="submit"
                  disabled={loading || verificationFailed}
                  className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-900 disabled:cursor-not-allowed px-6 py-3 rounded-lg font-semibold"
                >
                  {loading
                    ? 'Processing...'
                    : pendingOrder
                      ? 'Retry Payment'
                      : 'Continue to Payment'}
                </button>

              </div>
            </form>
          </div>

          <div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sticky top-24">

              <h2 className="text-xl font-semibold mb-6">
                Order Summary
              </h2>

              <div className="space-y-5">

                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-sm">
                        {item.name}
                      </p>

                      <p className="text-zinc-400 text-xs mt-1">
                        Qty: {item.quantity}
                      </p>
                    </div>

                    <p className="text-sm font-semibold whitespace-nowrap">
                      {formatPrice(
                        Number(item.price) * item.quantity
                      )}
                    </p>
                  </div>
                ))}

              </div>

              <div className="border-t border-zinc-700 mt-6 pt-5 space-y-3">

                <div className="flex justify-between text-zinc-400 text-sm">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartSubtotal)}</span>
                </div>

                <div className="flex justify-between text-zinc-400 text-sm">
                  <span>Delivery</span>
                  <span className="text-green-500">FREE</span>
                </div>

                <div className="border-t border-zinc-700 pt-4 flex justify-between text-lg font-bold">
                  <span>Estimated Total</span>
                  <span>{formatPrice(cartSubtotal)}</span>
                </div>

              </div>

              <p className="text-xs text-zinc-500 mt-5">
                The final payment amount is calculated by our backend.
                Razorpay receives the server-generated amount.
              </p>

            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Checkout
