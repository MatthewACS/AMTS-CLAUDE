"use client"

import { Sidebar } from "@/components/layout/Sidebar"
import { ProtectedRoute } from "@/components/layout/ProtectedRoute"
import { useSidebarStore } from "@/store"
import { cn } from "@/lib/utils"

export default function MasterLocationLayout({ children }) {
  const { collapsed } = useSidebarStore()

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <main className={cn(
          "flex-1 transition-all duration-300 ease-in-out overflow-hidden",
          collapsed ? "ml-20" : "ml-64"
        )}>
          <div className="h-full overflow-y-auto">
            {children}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
