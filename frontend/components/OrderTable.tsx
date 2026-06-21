'use client'

import { useState } from 'react'
import { Order, OrderStatus } from '@/lib/types'
import { StatusBadge } from './StatusBadge'
import { UpdateStatusModal } from './UpdateStatusModal'

interface Props {
  orders: Order[]
  loading: boolean
  compact?: boolean
}

export function OrderTable({ orders, loading, compact = false }: Props) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />
        ))}
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="text-lg font-medium">No orders found</p>
        <p className="text-sm">Try adjusting your filters or create a new order.</p>
      </div>
    )
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
              {!compact && (
                <>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount (INR)</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount (USD)</th>
                </>
              )}
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
              {!compact && (
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-sm font-mono text-gray-600">#{order.id}</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{order.customer_name}</td>
                {!compact && (
                  <>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      ₹{Number(order.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {order.amount_usd ? `$${Number(order.amount_usd).toFixed(2)}` : '—'}
                    </td>
                  </>
                )}
                <td className="px-4 py-3">
                  <StatusBadge status={order.status} />
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">
                  {new Date(order.created_at).toLocaleDateString()}
                </td>
                {!compact && (
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Update Status
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <UpdateStatusModal
          orderId={selectedOrder.id}
          currentStatus={selectedOrder.status as OrderStatus}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </>
  )
}
