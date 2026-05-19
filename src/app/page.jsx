"use client"

import { useEffect } from "react"
import { useAuthStore } from "@/store"
import { useRouter } from "next/navigation"

export default function Home() {
  const { isAuthenticated, token } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (token && isAuthenticated) {
      router.push("/dashboard")
    } else {
      router.push("/login")
    }
  }, [isAuthenticated, token, router])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  )
}
