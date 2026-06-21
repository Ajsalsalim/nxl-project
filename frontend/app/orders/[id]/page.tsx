'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Navbar } from '@/components/Navbar'
import { StatusBadge } from '@/components/StatusBadge'
import { UpdateStatusModal } from '@/components/UpdateStatusModal'
import { useOrder } from '@/hooks/useOrders'
import { OrderStatus } from '@/lib/types'

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10)
  const { data, isLoading } = useOrder(id)
  const [showUpdate, setShowUpdate] = useState(false)
  const order = data?.data

  return (
    <ProtectedRoute>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/orders" className="text-sm text-blue-600 hover:underline">&larr; Back to Orders</Link>
        </div>

        {isLoading ? (
          <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />
        ) : !order ? (
          <div className="text-center py-12 text-gray-500">Order not found</div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-gray-900">Order #{order.id}</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  Created {new Date(order.created_at).toLocaleString()}
                </p>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <div className="p-6 grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Customer</p>
                <p className="mt-1 font-medium text-gray-900">{order.customer_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Amount (INR)</p>
                <p className="mt-1 font-medium text-gray-900">
                  ₹{Number(order.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Amount (USD)</p>
                <p className="mt-1 font-medium text-gray-900">
                  {order.amount_usd ? `$${Number(order.amount_usd).toFixed(2)}` : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Exchange Rate</p>
                <p className="mt-1 font-medium text-gray-900">
                  {order.currency_rate ? `1 USD = ₹${order.currency_rate}` : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Last Updated</p>
                <p className="mt-1 font-medium text-gray-900">
                  {new Date(order.updated_at).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="px-6 pb-6">
              <button
                onClick={() => setShowUpdate(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                Update Status
              </button>
            </div>
          </div>
        )}

        {order && showUpdate && (
          <UpdateStatusModal
            orderId={order.id}
            currentStatus={order.status as OrderStatus}
            onClose={() => setShowUpdate(false)}
          />
        )}
      </main>
    </ProtectedRoute>
  )
}
