"use client"

import { useState, useEffect } from "react"
import { roomAPI, floorAPI } from "@/services/api"
import { DataTable } from "@/components/tables/DataTable"
import { AddRoomForm } from "@/components/forms/AddRoomForm"
import { EditRoomForm } from "@/components/forms/EditRoomForm"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import * as XLSX from "xlsx"

const columns = [
  { key: "code", title: "Code", sortable: true },
  { key: "room_name", title: "Room Name", sortable: true },
  { key: "floor_name", title: "Floor", sortable: false },
  { key: "capacity", title: "Capacity", sortable: true },
  { key: "active", title: "Status", sortable: true },
  { key: "created_at", title: "Created At", sortable: true },
]

export default function RoomPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState("")
  const [floors, setFloors] = useState([])
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingRoom, setEditingRoom] = useState(null)
  const [sortColumn, setSortColumn] = useState("")
  const [sortOrder, setSortOrder] = useState("desc")
  const [activeFilter, setActiveFilter] = useState("all")

  const fetchRooms = async () => {
    setLoading(true)
    try {
      const response = await roomAPI.getRooms({
        page,
        limit,
        search,
        active: activeFilter === "all" ? null : activeFilter === "active",
        sort: sortColumn,
        order: sortOrder,
      })
      const roomsWithFloors = await Promise.all(
        response.data.data.map(async (room) => {
          try {
            const floorResponse = await floorAPI.getFloor(room.floor_id)
            return {
              ...room,
              floor_name: floorResponse.data.data.floor_name,
            }
          } catch (error) {
            console.error("Failed to fetch floor for room:", error)
            return {
              ...room,
              floor_name: "Unknown",
            }
          }
        })
      )
      setData(roomsWithFloors)
      setTotalCount(response.data.pagination.total)
    } catch (error) {
      console.error("Failed to fetch rooms:", error)
      toast.error("Failed to fetch rooms")
    } finally {
      setLoading(false)
    }
  }

  const fetchFloors = async () => {
    try {
      const response = await floorAPI.getFloors({
        page: 1,
        limit: 100,
        active: true,
      })
      setFloors(response.data.data)
    } catch (error) {
      console.error("Failed to fetch floors:", error)
      toast.error("Failed to fetch floors")
    }
  }

  useEffect(() => {
    fetchRooms()
    fetchFloors()
  }, [page, limit, search, sortColumn, sortOrder, activeFilter])

  const handleAddRoom = async (data) => {
    try {
      const response = await roomAPI.createRoom(data)
      if (response.status === 201) {
        toast.success("Room created successfully")
        setIsAddModalOpen(false)
        fetchRooms()
      }
    } catch (error) {
      console.error("Failed to create room:", error)
      toast.error(error.response?.data?.error || "Failed to create room")
    }
  }

  const handleEditRoom = async (id, data) => {
    try {
      const response = await roomAPI.updateRoom(id, data)
      if (response.status === 200) {
        toast.success("Room updated successfully")
        setIsEditModalOpen(false)
        fetchRooms()
      }
    } catch (error) {
      console.error("Failed to update room:", error)
      toast.error(error.response?.data?.error || "Failed to update room")
    }
  }

  const handleToggleActive = async (room) => {
    try {
      const response = await roomAPI.setActive(room.id, !room.active)
      if (response.status === 200) {
        toast.success(
          `Room ${room.active ? "inactivated" : "activated"} successfully`
        )
        fetchRooms()
      }
    } catch (error) {
      console.error("Failed to toggle active:", error)
      toast.error("Failed to update status")
    }
  }

  const handleExport = async () => {
    try {
      const response = await roomAPI.getRooms({
        page: 1,
        limit: 1000,
        search,
        active: true,
      })

      const roomsWithFloors = await Promise.all(
        response.data.data.map(async (room) => {
          try {
            const floorResponse = await floorAPI.getFloor(room.floor_id)
            return {
              ...room,
              floor_name: floorResponse.data.data.floor_name,
            }
          } catch (error) {
            console.error("Failed to fetch floor for room:", error)
            return {
              ...room,
              floor_name: "Unknown",
            }
          }
        })
      )

      const exportData = roomsWithFloors.map((room) => ({
        Code: room.code,
        "Room Name": room.room_name,
        Floor: room.floor_name,
        Capacity: room.capacity,
        Status: room.active ? "Active" : "Inactive",
        "Created At": new Date(room.created_at).toLocaleString(),
      }))

      const headers = ["Code", "Room Name", "Floor", "Capacity", "Status", "Created At"]

      const ws = XLSX.utils.json_to_sheet(exportData)
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" })
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Rooms")
      XLSX.writeFile(wb, `rooms_${new Date().toISOString().split("T")[0]}.xlsx`)

      toast.success("Rooms exported successfully")
    } catch (error) {
      console.error("Failed to fetch all rooms for export:", error)
      toast.error("Failed to export data")
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Room Management</h1>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Room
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
        onEdit={(room) => {
          setEditingRoom(room)
          setIsEditModalOpen(true)
        }}
        onToggleActive={handleToggleActive}
        onExport={() => handleExport()}
        onSort={(column, order) => {
          setSortColumn(column)
          setSortOrder(order)
        }}
        onFilterActive={(filter) => setActiveFilter(filter)}
        title="Rooms"
        addButtonText="Add Room"
      />

      {isAddModalOpen && (
        <AddRoomForm
          floors={floors}
          onSubmit={handleAddRoom}
          onCancel={() => setIsAddModalOpen(false)}
        />
      )}

      {isEditModalOpen && editingRoom && (
        <EditRoomForm
          room={editingRoom}
          floors={floors}
          onSubmit={(data) => handleEditRoom(editingRoom.id, data)}
          onCancel={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  )
}
