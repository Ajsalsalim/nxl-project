'use client'

import { useState } from 'react'
import { OrderStatus } from '@/lib/types'
import { useUpdateStatus } from '@/hooks/useOrders'
import { useToast } from './Toast'

const STATUSES: OrderStatus[] = ['Pending', 'Processing', 'Completed', 'Cancelled']

interface Props {
  orderId: number
  currentStatus: OrderStatus
  onClose: () => void
}

export function UpdateStatusModal({ orderId, currentStatus, onClose }: Props) {
  const [status, setStatus] = useState<OrderStatus>(currentStatus)
  const updateStatus = useUpdateStatus()
  const { showToast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await updateStatus.mutateAsync({ id: orderId, status })
      showToast(`Order #${orderId} status updated to ${status}`, 'success')
      onClose()
    } catch {
      showToast('Failed to update status', 'error')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Update Status — Order #{orderId}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as OrderStatus)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateStatus.isPending || status === currentStatus}
              className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-50"
            >
              {updateStatus.isPending ? 'Saving...' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
