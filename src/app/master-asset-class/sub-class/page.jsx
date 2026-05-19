"use client"

import { useState, useEffect } from "react"
import { subClassAPI } from "@/services/api"
import { DataTable } from "@/components/tables/DataTable"
import { AddSubClassForm } from "@/components/forms/AddSubClassForm"
import { EditSubClassForm } from "@/components/forms/EditSubClassForm"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import * as XLSX from "xlsx"

const columns = [
  { key: "code", title: "Sub Class Code", sortable: true },
  { key: "sub_class_name", title: "Sub Class Name", sortable: true },
  { key: "class_id", title: "Class", sortable: true, render: (value, row) => row.class?.class_name || "Unknown" },
  { key: "category_id", title: "Category", sortable: true, render: (value, row) => row.category?.category_name || "Unknown" },
  { key: "sub_group_id", title: "Sub Group", sortable: true, render: (value, row) => row.sub_group?.sub_group_name || "Unknown" },
  { key: "group_id", title: "Group", sortable: true, render: (value, row) => row.group?.group_name || "Unknown" },
  { key: "active", title: "Status", sortable: true },
  { key: "created_at", title: "Created At", sortable: true },
]

export default function SubClassPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingSubClass, setEditingSubClass] = useState(null)
  const [activeFilter, setActiveFilter] = useState("all")
  const [sortColumn, setSortColumn] = useState("")
  const [sortOrder, setSortOrder] = useState("desc")

  const fetchSubClasses = async () => {
    setLoading(true)
    try {
      const response = await subClassAPI.getSubClasses({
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
      console.error("Failed to fetch sub classes:", error)
      toast.error("Failed to fetch sub classes")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSubClasses()
  }, [page, limit, search, activeFilter, sortColumn, sortOrder])

  const handleAddSubClass = async (data) => {
    try {
      const response = await subClassAPI.createSubClass(data)
      if (response.status === 201) {
        toast.success("Sub Class created successfully")
        setIsAddModalOpen(false)
        fetchSubClasses()
      }
    } catch (error) {
      console.error("Failed to create sub class:", error)
      toast.error(error.response?.data?.error || "Failed to create sub class")
    }
  }

  const handleEditSubClass = async (id, data) => {
    try {
      const response = await subClassAPI.updateSubClass(id, data)
      if (response.status === 200) {
        toast.success("Sub Class updated successfully")
        setIsEditModalOpen(false)
        fetchSubClasses()
      }
    } catch (error) {
      console.error("Failed to update sub class:", error)
      toast.error(error.response?.data?.error || "Failed to update sub class")
    }
  }

  const handleToggleActive = async (subClass) => {
    try {
      const response = await subClassAPI.setActive(subClass.id, !subClass.active)
      if (response.status === 200) {
        toast.success(
          `Sub Class ${subClass.active ? "inactivated" : "activated"} successfully`
        )
        fetchSubClasses()
      }
    } catch (error) {
      console.error("Failed to toggle active:", error)
      toast.error("Failed to update status")
    }
  }

  const handleExport = async () => {
    try {
      const response = await subClassAPI.getSubClasses({
        page: 1,
        limit: 1000,
        search,
        active: activeFilter === "all" ? null : activeFilter === "active",
      })

      const exportData = response.data.data.map((subClass) => ({
        "Sub Class Code": subClass.code,
        "Sub Class Name": subClass.sub_class_name,
        Class: subClass.class?.class_name || "Unknown",
        Category: subClass.category?.category_name || "Unknown",
        "Sub Group": subClass.sub_group?.sub_group_name || "Unknown",
        Group: subClass.group?.group_name || "Unknown",
        Status: subClass.active ? "Active" : "Inactive",
        "Created At": new Date(subClass.created_at).toLocaleString(),
      }))

      const headers = ["Sub Class Code", "Sub Class Name", "Class", "Category", "Sub Group", "Group", "Status", "Created At"]

      const ws = XLSX.utils.json_to_sheet(exportData)
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" })
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Sub Classes")
      XLSX.writeFile(wb, `sub_classes_${new Date().toISOString().split("T")[0]}.xlsx`)

      toast.success("Sub Classes exported successfully")
    } catch (error) {
      console.error("Failed to fetch all sub classes for export:", error)
      toast.error("Failed to export data")
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Sub Class Management</h1>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Sub Class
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
        onEdit={(subClass) => {
          setEditingSubClass(subClass)
          setIsEditModalOpen(true)
        }}
        onToggleActive={handleToggleActive}
        onExport={() => handleExport()}
        onSort={(column, order) => {
          setSortColumn(column)
          setSortOrder(order)
        }}
        onFilterActive={(filter) => setActiveFilter(filter)}
        title="Sub Classes"
        addButtonText="Add Sub Class"
      />

      {isAddModalOpen && (
        <AddSubClassForm
          onSubmit={handleAddSubClass}
          onCancel={() => setIsAddModalOpen(false)}
        />
      )}

      {isEditModalOpen && editingSubClass && (
        <EditSubClassForm
          subClass={editingSubClass}
          onSubmit={(data) => handleEditSubClass(editingSubClass.id, data)}
          onCancel={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  )
}
