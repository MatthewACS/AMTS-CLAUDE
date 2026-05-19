"use client"

import { useState, useEffect } from "react"
import { classAPI } from "@/services/api"
import { DataTable } from "@/components/tables/DataTable"
import { AddClassForm } from "@/components/forms/AddClassForm"
import { EditClassForm } from "@/components/forms/EditClassForm"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import * as XLSX from "xlsx"

const columns = [
  { key: "code", title: "Class Code", sortable: true },
  { key: "class_name", title: "Class Name", sortable: true },
  { key: "category_id", title: "Category", sortable: true, render: (value, row) => row.category?.category_name || "Unknown" },
  { key: "sub_group_id", title: "Sub Group", sortable: true, render: (value, row) => row.sub_group?.sub_group_name || "Unknown" },
  { key: "group_id", title: "Group", sortable: true, render: (value, row) => row.group?.group_name || "Unknown" },
  { key: "active", title: "Status", sortable: true },
  { key: "created_at", title: "Created At", sortable: true },
]

export default function ClassPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingClass, setEditingClass] = useState(null)
  const [activeFilter, setActiveFilter] = useState("all")
  const [sortColumn, setSortColumn] = useState("")
  const [sortOrder, setSortOrder] = useState("desc")

  const fetchClasses = async () => {
    setLoading(true)
    try {
      const response = await classAPI.getClasses({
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
      console.error("Failed to fetch classes:", error)
      toast.error("Failed to fetch classes")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchClasses()
  }, [page, limit, search, activeFilter, sortColumn, sortOrder])

  const handleAddClass = async (data) => {
    try {
      const response = await classAPI.createClass(data)
      if (response.status === 201) {
        toast.success("Class created successfully")
        setIsAddModalOpen(false)
        fetchClasses()
      }
    } catch (error) {
      console.error("Failed to create class:", error)
      toast.error(error.response?.data?.error || "Failed to create class")
    }
  }

  const handleEditClass = async (id, data) => {
    try {
      const response = await classAPI.updateClass(id, data)
      if (response.status === 200) {
        toast.success("Class updated successfully")
        setIsEditModalOpen(false)
        fetchClasses()
      }
    } catch (error) {
      console.error("Failed to update class:", error)
      toast.error(error.response?.data?.error || "Failed to update class")
    }
  }

  const handleToggleActive = async (classItem) => {
    try {
      const response = await classAPI.setActive(classItem.id, !classItem.active)
      if (response.status === 200) {
        toast.success(
          `Class ${classItem.active ? "inactivated" : "activated"} successfully`
        )
        fetchClasses()
      }
    } catch (error) {
      console.error("Failed to toggle active:", error)
      toast.error("Failed to update status")
    }
  }

  const handleExport = async () => {
    try {
      const response = await classAPI.getClasses({
        page: 1,
        limit: 1000,
        search,
        active: activeFilter === "all" ? null : activeFilter === "active",
      })

      const exportData = response.data.data.map((classItem) => ({
        "Class Code": classItem.code,
        "Class Name": classItem.class_name,
        Category: classItem.category?.category_name || "Unknown",
        "Sub Group": classItem.sub_group?.sub_group_name || "Unknown",
        Group: classItem.group?.group_name || "Unknown",
        Status: classItem.active ? "Active" : "Inactive",
        "Created At": new Date(classItem.created_at).toLocaleString(),
      }))

      const headers = ["Class Code", "Class Name", "Category", "Sub Group", "Group", "Status", "Created At"]

      const ws = XLSX.utils.json_to_sheet(exportData)
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" })
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Classes")
      XLSX.writeFile(wb, `classes_${new Date().toISOString().split("T")[0]}.xlsx`)

      toast.success("Classes exported successfully")
    } catch (error) {
      console.error("Failed to fetch all classes for export:", error)
      toast.error("Failed to export data")
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Class Management</h1>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Class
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
        onEdit={(classItem) => {
          setEditingClass(classItem)
          setIsEditModalOpen(true)
        }}
        onToggleActive={handleToggleActive}
        onExport={() => handleExport()}
        onSort={(column, order) => {
          setSortColumn(column)
          setSortOrder(order)
        }}
        onFilterActive={(filter) => setActiveFilter(filter)}
        title="Classes"
        addButtonText="Add Class"
      />

      {isAddModalOpen && (
        <AddClassForm
          onSubmit={handleAddClass}
          onCancel={() => setIsAddModalOpen(false)}
        />
      )}

      {isEditModalOpen && editingClass && (
        <EditClassForm
          classItem={editingClass}
          onSubmit={(data) => handleEditClass(editingClass.id, data)}
          onCancel={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  )
}
