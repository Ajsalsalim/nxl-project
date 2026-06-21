'use client'

import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Navbar } from '@/components/Navbar'
import { OrderTable } from '@/components/OrderTable'
import { useOrders, useDashboardStats } from '@/hooks/useOrders'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/components/Toast'
import { DashboardStats } from '@/lib/types'

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const queryClient = useQueryClient()
  const { data: statsData, isLoading: statsLoading } = useDashboardStats()
  const { data: ordersData, isLoading: ordersLoading } = useOrders({ limit: 5 })

  useWebSocket((payload) => {
    showToast(`Order #${payload.orderId} updated to ${payload.newStatus}`, 'info')
    queryClient.invalidateQueries({ queryKey: ['orders'] })
    queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
  }, !!user)

  const stats: DashboardStats = statsData?.data || { total: 0, Pending: 0, Processing: 0, Completed: 0, Cancelled: 0 }

  return (
    <ProtectedRoute>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.name}</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {statsLoading ? (
            [...Array(5)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
            ))
          ) : (
            <>
              <StatCard label="Total Orders" value={stats.total} color="text-gray-900" />
              <StatCard label="Pending" value={stats.Pending} color="text-yellow-600" />
              <StatCard label="Processing" value={stats.Processing} color="text-blue-600" />
              <StatCard label="Completed" value={stats.Completed} color="text-green-600" />
              <StatCard label="Cancelled" value={stats.Cancelled} color="text-red-600" />
            </>
          )}
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Orders</h2>
          </div>
          <div className="p-5">
            <OrderTable orders={ordersData?.data || []} loading={ordersLoading} compact />
          </div>
        </div>
      </main>
    </ProtectedRoute>
  )
}
