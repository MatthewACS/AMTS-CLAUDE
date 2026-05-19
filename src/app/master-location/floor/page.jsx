"use client"

import { useState, useEffect } from "react"
import { floorAPI, buildingAPI } from "@/services/api"
import { DataTable } from "@/components/tables/DataTable"
import { AddFloorForm } from "@/components/forms/AddFloorForm"
import { EditFloorForm } from "@/components/forms/EditFloorForm"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import * as XLSX from "xlsx"

const columns = [
  { key: "code", title: "Code", sortable: true },
  { key: "floor_name", title: "Floor Name", sortable: true },
  { key: "building_name", title: "Building", sortable: false },
  { key: "active", title: "Status", sortable: true },
  { key: "created_at", title: "Created At", sortable: true },
]

export default function FloorPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState("")
  const [buildings, setBuildings] = useState([])
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingFloor, setEditingFloor] = useState(null)
  const [sortColumn, setSortColumn] = useState("")
  const [sortOrder, setSortOrder] = useState("desc")
  const [activeFilter, setActiveFilter] = useState("all")

  const fetchFloors = async () => {
    setLoading(true)
    try {
      const response = await floorAPI.getFloors({
        page,
        limit,
        search,
        active: activeFilter === "all" ? null : activeFilter === "active",
        sort: sortColumn,
        order: sortOrder,
      })
      const floorsWithBuildings = await Promise.all(
        response.data.data.map(async (floor) => {
          try {
            const buildingResponse = await buildingAPI.getBuilding(floor.building_id)
            return {
              ...floor,
              building_name: buildingResponse.data.data.building_name,
            }
          } catch (error) {
            console.error("Failed to fetch building for floor:", error)
            return {
              ...floor,
              building_name: "Unknown",
            }
          }
        })
      )
      setData(floorsWithBuildings)
      setTotalCount(response.data.pagination.total)
    } catch (error) {
      console.error("Failed to fetch floors:", error)
      toast.error("Failed to fetch floors")
    } finally {
      setLoading(false)
    }
  }

  const fetchBuildings = async () => {
    try {
      const response = await buildingAPI.getBuildings({
        page: 1,
        limit: 100,
        active: true,
      })
      setBuildings(response.data.data)
    } catch (error) {
      console.error("Failed to fetch buildings:", error)
      toast.error("Failed to fetch buildings")
    }
  }

  useEffect(() => {
    fetchFloors()
    fetchBuildings()
  }, [page, limit, search, sortColumn, sortOrder, activeFilter])

  const handleAddFloor = async (data) => {
    try {
      const response = await floorAPI.createFloor(data)
      if (response.status === 201) {
        toast.success("Floor created successfully")
        setIsAddModalOpen(false)
        fetchFloors()
      }
    } catch (error) {
      console.error("Failed to create floor:", error)
      toast.error(error.response?.data?.error || "Failed to create floor")
    }
  }

  const handleEditFloor = async (id, data) => {
    try {
      const response = await floorAPI.updateFloor(id, data)
      if (response.status === 200) {
        toast.success("Floor updated successfully")
        setIsEditModalOpen(false)
        fetchFloors()
      }
    } catch (error) {
      console.error("Failed to update floor:", error)
      toast.error(error.response?.data?.error || "Failed to update floor")
    }
  }

  const handleToggleActive = async (floor) => {
    try {
      const response = await floorAPI.setActive(floor.id, !floor.active)
      if (response.status === 200) {
        toast.success(
          `Floor ${floor.active ? "inactivated" : "activated"} successfully`
        )
        fetchFloors()
      }
    } catch (error) {
      console.error("Failed to toggle active:", error)
      toast.error("Failed to update status")
    }
  }

  const handleExport = async () => {
    try {
      const response = await floorAPI.getFloors({
        page: 1,
        limit: 1000,
        search,
        active: true,
      })

      const floorsWithBuildings = await Promise.all(
        response.data.data.map(async (floor) => {
          try {
            const buildingResponse = await buildingAPI.getBuilding(floor.building_id)
            return {
              ...floor,
              building_name: buildingResponse.data.data.building_name,
            }
          } catch (error) {
            console.error("Failed to fetch building for floor:", error)
            return {
              ...floor,
              building_name: "Unknown",
            }
          }
        })
      )

      const exportData = floorsWithBuildings.map((floor) => ({
        Code: floor.code,
        "Floor Name": floor.floor_name,
        Building: floor.building_name,
        Status: floor.active ? "Active" : "Inactive",
        "Created At": new Date(floor.created_at).toLocaleString(),
      }))

      const headers = ["Code", "Floor Name", "Building", "Status", "Created At"]

      const ws = XLSX.utils.json_to_sheet(exportData)
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" })
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Floors")
      XLSX.writeFile(wb, `floors_${new Date().toISOString().split("T")[0]}.xlsx`)

      toast.success("Floors exported successfully")
    } catch (error) {
      console.error("Failed to fetch all floors for export:", error)
      toast.error("Failed to export data")
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Floor Management</h1>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Floor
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
        onEdit={(floor) => {
          setEditingFloor(floor)
          setIsEditModalOpen(true)
        }}
        onToggleActive={handleToggleActive}
        onExport={() => handleExport()}
        onSort={(column, order) => {
          setSortColumn(column)
          setSortOrder(order)
        }}
        onFilterActive={(filter) => setActiveFilter(filter)}
        title="Floors"
        addButtonText="Add Floor"
      />

      {isAddModalOpen && (
        <AddFloorForm
          buildings={buildings}
          onSubmit={handleAddFloor}
          onCancel={() => setIsAddModalOpen(false)}
        />
      )}

      {isEditModalOpen && editingFloor && (
        <EditFloorForm
          floor={editingFloor}
          buildings={buildings}
          onSubmit={(data) => handleEditFloor(editingFloor.id, data)}
          onCancel={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  )
}
