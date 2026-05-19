"use client"

import { useState, useEffect } from "react"
import { dashboardAPI } from "@/services/api"
import {
  LayoutDashboard,
  MapPin,
  Building2,
  Users,
  TrendingUp,
} from "lucide-react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

const chartData = [
  { name: "Jan", areas: 12, buildings: 8, rooms: 24 },
  { name: "Feb", areas: 19, buildings: 12, rooms: 35 },
  { name: "Mar", areas: 15, buildings: 10, rooms: 30 },
  { name: "Apr", areas: 25, buildings: 18, rooms: 45 },
  { name: "May", areas: 30, buildings: 22, rooms: 55 },
  { name: "Jun", areas: 28, buildings: 20, rooms: 52 },
]

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await dashboardAPI.getStats()
        setStats(response.data.data)
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const StatCard = ({
    title,
    value,
    icon: Icon,
    color = "blue",
    subtitle,
  }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-2">{subtitle}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg bg-${color}-50`}>
          <Icon className={`h-6 w-6 text-${color}-600`} />
        </div>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-gray-900">
          Dashboard
        </h1>
        <p className="text-gray-600">
          Welcome back! Here's what's happening with your master data.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Areas"
          value={stats?.total_areas || 0}
          icon={MapPin}
          color="indigo"
          subtitle={`${stats?.active_areas || 0} active`}
        />
        <StatCard
          title="Total Buildings"
          value={stats?.total_buildings || 0}
          icon={Building2}
          color="blue"
          subtitle={`${stats?.active_buildings || 0} active`}
        />
        <StatCard
          title="Total Floors"
          value={stats?.total_floors || 0}
          icon={LayoutDashboard}
          color="purple"
          subtitle={`${stats?.active_floors || 0} active`}
        />
        <StatCard
          title="Total Rooms"
          value={stats?.total_rooms || 0}
          icon={TrendingUp}
          color="cyan"
          subtitle={`${stats?.active_rooms || 0} active`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Master Location Growth
            </h3>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAreas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorBuildings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorRooms" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="areas"
                  stroke="#6366f1"
                  fillOpacity={1}
                  fill="url(#colorAreas)"
                />
                <Area
                  type="monotone"
                  dataKey="buildings"
                  stroke="#3b82f6"
                  fillOpacity={1}
                  fill="url(#colorBuildings)"
                />
                <Area
                  type="monotone"
                  dataKey="rooms"
                  stroke="#06b6d4"
                  fillOpacity={1}
                  fill="url(#colorRooms)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Vendor Statistics
            </h3>
          </div>
          <div className="h-80 flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="relative inline-block">
                <div className="h-32 w-32 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white">
                  <span className="text-2xl font-bold">
                    {stats?.total_vendors || 0}
                  </span>
                </div>
                <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-2 shadow-sm border">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Active Vendors</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.active_vendors || 0}
                </p>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{
                    width: `${((stats?.active_vendors || 0) / (stats?.total_vendors || 1)) * 100}%`,
                  }}
                />
              </div>
              <p className="text-xs text-gray-500">
                {(
                  ((stats?.active_vendors || 0) / (stats?.total_vendors || 1)) *
                  100
                ).toFixed(1)}
                % active rate
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                <MapPin className="h-5 w-5 text-blue-600" />
              </div>
              <p className="font-medium text-gray-900">Manage Areas</p>
              <p className="text-sm text-gray-500">Add or edit areas</p>
            </button>
            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center mb-3">
                <Building2 className="h-5 w-5 text-purple-600" />
              </div>
              <p className="font-medium text-gray-900">Manage Buildings</p>
              <p className="text-sm text-gray-500">Add or edit buildings</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
