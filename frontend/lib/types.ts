export type OrderStatus = 'Pending' | 'Processing' | 'Completed' | 'Cancelled'

export interface Order {
  id: number
  customer_name: string
  amount: number
  amount_usd: number | null
  currency_rate: number | null
  status: OrderStatus
  created_at: string
  updated_at: string
}

export interface OrdersResponse {
  success: boolean
  data: Order[]
  meta: {
    total: number
    page: number
    limit: number
  }
}

export interface DashboardStats {
  total: number
  Pending: number
  Processing: number
  Completed: number
  Cancelled: number
}
