"use client"

import { useAuthStore } from "@/store"
import { useRouter, usePathname } from "next/navigation"
import { useEffect } from "react"

export function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user, token } = useAuthStore()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!token && !isAuthenticated) {
      router.push("/login")
      return
    }

    if (requiredRole && user?.role !== requiredRole) {
      router.push("/dashboard")
    }
  }, [isAuthenticated, token, user, router, requiredRole])

  return <>{children}</>
}
