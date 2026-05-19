"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { useAuthStore } from "@/store"
import { useRouter } from "next/navigation"
import { authAPI } from "@/services/api"

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const { user, token, isAuthenticated, login, logout } = useAuthStore()
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      if (!token) {
        setIsLoading(false)
        return
      }

      try {
        const response = await authAPI.getProfile()
        login(response.data.user, token)
      } catch (err) {
        logout()
        router.push("/login")
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [token, login, logout, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
