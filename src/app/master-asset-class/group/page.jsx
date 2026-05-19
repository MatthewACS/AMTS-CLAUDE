"use client"

import { useState, useEffect } from "react"
import { groupAPI } from "@/services/api"
import { DataTable } from "@/components/tables/DataTable"
import { AddGroupForm } from "@/components/forms/AddGroupForm"
import { EditGroupForm } from "@/components/forms/EditGroupForm"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import * as XLSX from "xlsx"

const columns = [
  { key: "code", title: "Group Code", sortable: true },
  { key: "group_name", title: "Group Name", sortable: true },
  { key: "active", title: "Status", sortable: true },
  { key: "created_at", title: "Created At", sortable: true },
]

export default function GroupPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingGroup, setEditingGroup] = useState(null)
  const [activeFilter, setActiveFilter] = useState("all")
  const [sortColumn, setSortColumn] = useState("")
  const [sortOrder, setSortOrder] = useState("desc")

  const fetchGroups = async () => {
    setLoading(true)
    try {
      const response = await groupAPI.getGroups({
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
      console.error("Failed to fetch groups:", error)
      toast.error("Failed to fetch groups")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGroups()
  }, [page, limit, search, activeFilter, sortColumn, sortOrder])

  const handleAddGroup = async (data) => {
    try {
      const response = await groupAPI.createGroup(data)
      if (response.status === 201) {
        toast.success("Group created successfully")
        setIsAddModalOpen(false)
        fetchGroups()
      }
    } catch (error) {
      console.error("Failed to create group:", error)
      toast.error(error.response?.data?.error || "Failed to create group")
    }
  }

  const handleEditGroup = async (id, data) => {
    try {
      const response = await groupAPI.updateGroup(id, data)
      if (response.status === 200) {
        toast.success("Group updated successfully")
        setIsEditModalOpen(false)
        fetchGroups()
      }
    } catch (error) {
      console.error("Failed to update group:", error)
      toast.error(error.response?.data?.error || "Failed to update group")
    }
  }

  const handleToggleActive = async (group) => {
    try {
      const response = await groupAPI.setActive(group.id, !group.active)
      if (response.status === 200) {
        toast.success(
          `Group ${group.active ? "inactivated" : "activated"} successfully`
        )
        fetchGroups()
      }
    } catch (error) {
      console.error("Failed to toggle active:", error)
      toast.error("Failed to update status")
    }
  }

  const handleExport = async () => {
    try {
      const response = await groupAPI.getGroups({
        page: 1,
        limit: 1000,
        search,
        active: activeFilter === "all" ? null : activeFilter === "active",
      })

      const exportData = response.data.data.map((group) => ({
        "Group Code": group.code,
        "Group Name": group.group_name,
        Status: group.active ? "Active" : "Inactive",
        "Created At": new Date(group.created_at).toLocaleString(),
      }))

      const headers = ["Group Code", "Group Name", "Status", "Created At"]

      const ws = XLSX.utils.json_to_sheet(exportData)
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" })
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Groups")
      XLSX.writeFile(wb, `groups_${new Date().toISOString().split("T")[0]}.xlsx`)

      toast.success("Groups exported successfully")
    } catch (error) {
      console.error("Failed to fetch all groups for export:", error)
      toast.error("Failed to export data")
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Group Management</h1>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Group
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
        onEdit={(group) => {
          setEditingGroup(group)
          setIsEditModalOpen(true)
        }}
        onToggleActive={handleToggleActive}
        onExport={() => handleExport()}
        onSort={(column, order) => {
          setSortColumn(column)
          setSortOrder(order)
        }}
        onFilterActive={(filter) => setActiveFilter(filter)}
        title="Groups"
        addButtonText="Add Group"
      />

      {isAddModalOpen && (
        <AddGroupForm
          onSubmit={handleAddGroup}
          onCancel={() => setIsAddModalOpen(false)}
        />
      )}

      {isEditModalOpen && editingGroup && (
        <EditGroupForm
          group={editingGroup}
          onSubmit={(data) => handleEditGroup(editingGroup.id, data)}
          onCancel={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  )
}
