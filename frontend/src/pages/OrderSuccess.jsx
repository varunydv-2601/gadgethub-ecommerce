
import { Link, useLocation } from 'react-router-dom'

function OrderSuccess() {
  const location = useLocation()
  const order = location.state?.order
  const paymentId = location.state?.paymentId

  if (!order) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold text-white">
          Order details unavailable
        </h1>
        <p className="mt-2 text-gray-400">
          Please check your order confirmation or return to the homepage.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
        >
          Back to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-[70vh] bg-gray-950 px-4 py-12 text-white">
      <div className="mx-auto max-w-2xl rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center shadow-xl">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10 text-4xl text-green-400">
          ✓
        </div>

        <h1 className="mt-6 text-3xl font-bold">
          Payment Successful!
        </h1>

        <p className="mt-3 text-gray-400">
          Thank you for shopping with GadgetHub. Your order has been confirmed.
        </p>

        <div className="mt-8 rounded-xl bg-gray-800 p-6 text-left">
          <h2 className="mb-4 text-lg font-semibold">
            Order Summary
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Order ID</span>
              <span className="font-medium">#{order.id}</span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Payment Status</span>
              <span className="font-semibold text-green-400">
                {order.status}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Customer</span>
              <span>{order.customerName}</span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Email</span>
              <span>{order.email}</span>
            </div>

            {paymentId && (
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Payment ID</span>
                <span className="break-all text-right">{paymentId}</span>
              </div>
            )}

            <div className="border-t border-gray-700 pt-4">
              <div className="flex justify-between text-base font-bold">
                <span>Total Paid</span>
                <span className="text-green-400">
                  ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/products"
            className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-700"
          >
            Continue Shopping
          </Link>

          <Link
            to="/"
            className="rounded-lg border border-gray-700 px-6 py-3 font-semibold text-white transition hover:bg-gray-800"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default OrderSuccess
