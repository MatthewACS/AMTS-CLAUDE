"use client"

import { useState, useEffect } from "react"
import { subGroupAPI } from "@/services/api"
import { DataTable } from "@/components/tables/DataTable"
import { AddSubGroupForm } from "@/components/forms/AddSubGroupForm"
import { EditSubGroupForm } from "@/components/forms/EditSubGroupForm"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import * as XLSX from "xlsx"

const columns = [
  { key: "code", title: "Sub Group Code", sortable: true },
  { key: "sub_group_name", title: "Sub Group Name", sortable: true },
  { key: "group_id", title: "Group", sortable: true, render: (value, row) => row.group?.group_name || "Unknown" },
  { key: "active", title: "Status", sortable: true },
  { key: "created_at", title: "Created At", sortable: true },
]

export default function SubGroupPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingSubGroup, setEditingSubGroup] = useState(null)
  const [activeFilter, setActiveFilter] = useState("all")
  const [sortColumn, setSortColumn] = useState("")
  const [sortOrder, setSortOrder] = useState("desc")

  const fetchSubGroups = async () => {
    setLoading(true)
    try {
      const response = await subGroupAPI.getSubGroups({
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
      console.error("Failed to fetch sub groups:", error)
      toast.error("Failed to fetch sub groups")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSubGroups()
  }, [page, limit, search, activeFilter, sortColumn, sortOrder])

  const handleAddSubGroup = async (data) => {
    try {
      const response = await subGroupAPI.createSubGroup(data)
      if (response.status === 201) {
        toast.success("Sub Group created successfully")
        setIsAddModalOpen(false)
        fetchSubGroups()
      }
    } catch (error) {
      console.error("Failed to create sub group:", error)
      toast.error(error.response?.data?.error || "Failed to create sub group")
    }
  }

  const handleEditSubGroup = async (id, data) => {
    try {
      const response = await subGroupAPI.updateSubGroup(id, data)
      if (response.status === 200) {
        toast.success("Sub Group updated successfully")
        setIsEditModalOpen(false)
        fetchSubGroups()
      }
    } catch (error) {
      console.error("Failed to update sub group:", error)
      toast.error(error.response?.data?.error || "Failed to update sub group")
    }
  }

  const handleToggleActive = async (subGroup) => {
    try {
      const response = await subGroupAPI.setActive(subGroup.id, !subGroup.active)
      if (response.status === 200) {
        toast.success(
          `Sub Group ${subGroup.active ? "inactivated" : "activated"} successfully`
        )
        fetchSubGroups()
      }
    } catch (error) {
      console.error("Failed to toggle active:", error)
      toast.error("Failed to update status")
    }
  }

  const handleExport = async () => {
    try {
      const response = await subGroupAPI.getSubGroups({
        page: 1,
        limit: 1000,
        search,
        active: activeFilter === "all" ? null : activeFilter === "active",
      })

      const exportData = response.data.data.map((subGroup) => ({
        "Sub Group Code": subGroup.code,
        "Sub Group Name": subGroup.sub_group_name,
        Group: subGroup.group?.group_name || "Unknown",
        Status: subGroup.active ? "Active" : "Inactive",
        "Created At": new Date(subGroup.created_at).toLocaleString(),
      }))

      const headers = ["Sub Group Code", "Sub Group Name", "Group", "Status", "Created At"]

      const ws = XLSX.utils.json_to_sheet(exportData)
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" })
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Sub Groups")
      XLSX.writeFile(wb, `sub_groups_${new Date().toISOString().split("T")[0]}.xlsx`)

      toast.success("Sub Groups exported successfully")
    } catch (error) {
      console.error("Failed to fetch all sub groups for export:", error)
      toast.error("Failed to export data")
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Sub Group Management</h1>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Sub Group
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
        onEdit={(subGroup) => {
          setEditingSubGroup(subGroup)
          setIsEditModalOpen(true)
        }}
        onToggleActive={handleToggleActive}
        onExport={() => handleExport()}
        onSort={(column, order) => {
          setSortColumn(column)
          setSortOrder(order)
        }}
        onFilterActive={(filter) => setActiveFilter(filter)}
        title="Sub Groups"
        addButtonText="Add Sub Group"
      />

      {isAddModalOpen && (
        <AddSubGroupForm
          onSubmit={handleAddSubGroup}
          onCancel={() => setIsAddModalOpen(false)}
        />
      )}

      {isEditModalOpen && editingSubGroup && (
        <EditSubGroupForm
          subGroup={editingSubGroup}
          onSubmit={(data) => handleEditSubGroup(editingSubGroup.id, data)}
          onCancel={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  )
}
