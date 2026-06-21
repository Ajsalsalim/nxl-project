'use client'

import { useEffect, useRef, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'

interface StatusUpdatePayload {
  orderId: number
  newStatus: string
  updatedAt: string
}

type StatusUpdateHandler = (payload: StatusUpdatePayload) => void

export function useWebSocket(onStatusUpdate: StatusUpdateHandler, enabled: boolean) {
  const socketRef = useRef<Socket | null>(null)
  const handlerRef = useRef(onStatusUpdate)
  handlerRef.current = onStatusUpdate

  const connect = useCallback(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000'
    socketRef.current = io(`${wsUrl}/orders`, {
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    })

    socketRef.current.on('connect', () => {
      console.info('[WS] Connected')
    })

    socketRef.current.on('disconnect', () => {
      console.info('[WS] Disconnected')
    })

    socketRef.current.on('order:status_updated', (payload: StatusUpdatePayload) => {
      handlerRef.current(payload)
    })
  }, [])

  useEffect(() => {
    if (!enabled) return
    connect()
    return () => {
      socketRef.current?.disconnect()
    }
  }, [enabled, connect])
}
