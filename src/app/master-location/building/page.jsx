"use client"

import { useState, useEffect } from "react"
import { buildingAPI, areaAPI } from "@/services/api"
import { DataTable } from "@/components/tables/DataTable"
import { AddBuildingForm } from "@/components/forms/AddBuildingForm"
import { EditBuildingForm } from "@/components/forms/EditBuildingForm"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import * as XLSX from "xlsx"

const columns = [
  { key: "code", title: "Code", sortable: true },
  { key: "building_name", title: "Building Name", sortable: true },
  { key: "area_name", title: "Area", sortable: false },
  { key: "active", title: "Status", sortable: true },
  { key: "created_at", title: "Created At", sortable: true },
]

export default function BuildingPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState("")
  const [areas, setAreas] = useState([])
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingBuilding, setEditingBuilding] = useState(null)
  const [sortColumn, setSortColumn] = useState("")
  const [sortOrder, setSortOrder] = useState("desc")
  const [activeFilter, setActiveFilter] = useState("all")

  const fetchBuildings = async () => {
    setLoading(true)
    try {
      const response = await buildingAPI.getBuildings({
        page,
        limit,
        search,
        active: activeFilter === "all" ? null : activeFilter === "active",
        sort: sortColumn,
        order: sortOrder,
      })
      const buildingsWithAreas = await Promise.all(
        response.data.data.map(async (building) => {
          try {
            const areaResponse = await areaAPI.getArea(building.area_id)
            return {
              ...building,
              area_name: areaResponse.data.data.area_name,
            }
          } catch (error) {
            console.error("Failed to fetch area for building:", error)
            return {
              ...building,
              area_name: "Unknown",
            }
          }
        })
      )
      setData(buildingsWithAreas)
      setTotalCount(response.data.pagination.total)
    } catch (error) {
      console.error("Failed to fetch buildings:", error)
      toast.error("Failed to fetch buildings")
    } finally {
      setLoading(false)
    }
  }

  const fetchAreas = async () => {
    try {
      const response = await areaAPI.getAreas({
        page: 1,
        limit: 100,
        active: true,
      })
      setAreas(response.data.data)
    } catch (error) {
      console.error("Failed to fetch areas:", error)
      toast.error("Failed to fetch areas")
    }
  }

  useEffect(() => {
    fetchBuildings()
    fetchAreas()
  }, [page, limit, search, sortColumn, sortOrder, activeFilter])

  const handleAddBuilding = async (data) => {
    try {
      const response = await buildingAPI.createBuilding(data)
      if (response.status === 201) {
        toast.success("Building created successfully")
        setIsAddModalOpen(false)
        fetchBuildings()
      }
    } catch (error) {
      console.error("Failed to create building:", error)
      toast.error(error.response?.data?.error || "Failed to create building")
    }
  }

  const handleEditBuilding = async (id, data) => {
    try {
      const response = await buildingAPI.updateBuilding(id, data)
      if (response.status === 200) {
        toast.success("Building updated successfully")
        setIsEditModalOpen(false)
        fetchBuildings()
      }
    } catch (error) {
      console.error("Failed to update building:", error)
      toast.error(error.response?.data?.error || "Failed to update building")
    }
  }

  const handleToggleActive = async (building) => {
    try {
      const response = await buildingAPI.setActive(building.id, !building.active)
      if (response.status === 200) {
        toast.success(
          `Building ${building.active ? "inactivated" : "activated"} successfully`
        )
        fetchBuildings()
      }
    } catch (error) {
      console.error("Failed to toggle active:", error)
      toast.error("Failed to update status")
    }
  }

  const handleExport = async () => {
    try {
      const response = await buildingAPI.getBuildings({
        page: 1,
        limit: 1000,
        search,
        active: true,
      })

      const buildingsWithAreas = await Promise.all(
        response.data.data.map(async (building) => {
          try {
            const areaResponse = await areaAPI.getArea(building.area_id)
            return {
              ...building,
              area_name: areaResponse.data.data.area_name,
            }
          } catch (error) {
            console.error("Failed to fetch area for building:", error)
            return {
              ...building,
              area_name: "Unknown",
            }
          }
        })
      )

      const exportData = buildingsWithAreas.map((building) => ({
        Code: building.code,
        "Building Name": building.building_name,
        Area: building.area_name,
        Status: building.active ? "Active" : "Inactive",
        "Created At": new Date(building.created_at).toLocaleString(),
      }))

      const headers = ["Code", "Building Name", "Area", "Status", "Created At"]

      const ws = XLSX.utils.json_to_sheet(exportData)
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" })
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Buildings")
      XLSX.writeFile(wb, `buildings_${new Date().toISOString().split("T")[0]}.xlsx`)

      toast.success("Buildings exported successfully")
    } catch (error) {
      console.error("Failed to fetch all buildings for export:", error)
      toast.error("Failed to export data")
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Building Management</h1>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Building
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
        onEdit={(building) => {
          setEditingBuilding(building)
          setIsEditModalOpen(true)
        }}
        onToggleActive={handleToggleActive}
        onExport={() => handleExport()}
        onSort={(column, order) => {
          setSortColumn(column)
          setSortOrder(order)
        }}
        onFilterActive={(filter) => setActiveFilter(filter)}
        title="Buildings"
        addButtonText="Add Building"
      />

      {isAddModalOpen && (
        <AddBuildingForm
          areas={areas}
          onSubmit={handleAddBuilding}
          onCancel={() => setIsAddModalOpen(false)}
        />
      )}

      {isEditModalOpen && editingBuilding && (
        <EditBuildingForm
          building={editingBuilding}
          areas={areas}
          onSubmit={(data) => handleEditBuilding(editingBuilding.id, data)}
          onCancel={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  )
}
