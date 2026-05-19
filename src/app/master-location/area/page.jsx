"use client"

import { useState, useEffect } from "react"
import { useAuthStore } from "@/store"
import { areaAPI } from "@/services/api"
import { DataTable } from "@/components/tables/DataTable"
import { ExportButton } from "@/components/tables/ExportButton"
import { AddAreaForm } from "@/components/forms/AddAreaForm"
import { EditAreaForm } from "@/components/forms/EditAreaForm"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import * as XLSX from "xlsx"

const columns = [
  { key: "code", title: "Code", sortable: true },
  { key: "area_name", title: "Area Name", sortable: true },
  { key: "active", title: "Status", sortable: true },
  { key: "created_at", title: "Created At", sortable: true },
]

export default function AreaPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingArea, setEditingArea] = useState(null)
  const [sortColumn, setSortColumn] = useState("")
  const [sortOrder, setSortOrder] = useState("desc")
  const [activeFilter, setActiveFilter] = useState("all")

  const fetchAreas = async () => {
    setLoading(true)
    try {
      const response = await areaAPI.getAreas({
        page,
        limit,
        search,
        active: activeFilter === "all" ? null : activeFilter === "active",
        sort: sortColumn,
        order: sortOrder,
      })
      setData(response.data.data)
      setTotalCount(response.data.pagination.total)
    } catch (error) {
      console.error("Failed to fetch areas:", error)
      toast.error("Failed to fetch areas")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAreas()
  }, [page, limit, search, sortColumn, sortOrder, activeFilter])

  const handleAddArea = async (data) => {
    try {
      const response = await areaAPI.createArea(data)
      if (response.status === 201) {
        toast.success("Area created successfully")
        setIsAddModalOpen(false)
        fetchAreas()
      }
    } catch (error) {
      console.error("Failed to create area:", error)
      toast.error(error.response?.data?.error || "Failed to create area")
    }
  }

  const handleEditArea = async (id, data) => {
    try {
      const response = await areaAPI.updateArea(id, data)
      if (response.status === 200) {
        toast.success("Area updated successfully")
        setIsEditModalOpen(false)
        fetchAreas()
      }
    } catch (error) {
      console.error("Failed to update area:", error)
      toast.error(error.response?.data?.error || "Failed to update area")
    }
  }

  const handleToggleActive = async (area) => {
    try {
      console.log("Toggling active for area:", area)
      console.log("Sending data:", { active: !area.active })
      const response = await areaAPI.setActive(area.id, !area.active)
      if (response.status === 200) {
        toast.success(
          `Area ${area.active ? "inactivated" : "activated"} successfully`
        )
        fetchAreas()
      }
    } catch (error) {
      console.error("Failed to toggle active:", error)
      console.error("Error response:", error.response?.data)
      console.error("Error status:", error.response?.status)
      console.error("Error headers:", error.response?.headers)
      toast.error("Failed to update status")
    }
  }

  const handleExport = async () => {
    try {
      const response = await areaAPI.getAreas({
        page: 1,
        limit: 1000,
        search,
        active: true,
      })

      const exportData = response.data.data.map((area) => ({
        Code: area.code,
        "Area Name": area.area_name,
        Status: area.active ? "Active" : "Inactive",
        "Created At": new Date(area.created_at).toLocaleString(),
      }))

      const headers = ["Code", "Area Name", "Status", "Created At"]

      const ws = XLSX.utils.json_to_sheet(exportData)
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" })
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Areas")
      XLSX.writeFile(wb, `areas_${new Date().toISOString().split("T")[0]}.xlsx`)

      toast.success("Areas exported successfully")
    } catch (error) {
      console.error("Failed to fetch all areas for export:", error)
      toast.error("Failed to export data")
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Area Management</h1>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Area
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        totalCount={totalCount}
        page={page}
        limit={limit}
        search={search}
        onSearch={setSearch}
        onPageChange={setPage}
        onLimitChange={(newLimit) => {
          setLimit(parseInt(newLimit))
          setPage(1)
        }}
        onAdd={() => setIsAddModalOpen(true)}
        onEdit={(area) => {
          setEditingArea(area)
          setIsEditModalOpen(true)
        }}
        onToggleActive={handleToggleActive}
        onExport={() => handleExport()}
        onSort={(column, order) => {
          setSortColumn(column)
          setSortOrder(order)
        }}
        onFilterActive={(filter) => setActiveFilter(filter)}
        title="Areas"
        addButtonText="Add Area"
      />

      {isAddModalOpen && (
        <AddAreaForm
          onSubmit={handleAddArea}
          onCancel={() => setIsAddModalOpen(false)}
        />
      )}

      {isEditModalOpen && editingArea && (
        <EditAreaForm
          area={editingArea}
          onSubmit={(data) => handleEditArea(editingArea.id, data)}
          onCancel={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  )
}
