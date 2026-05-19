"use client"

import { useState, useEffect } from "react"
import { categoryAPI } from "@/services/api"
import { DataTable } from "@/components/tables/DataTable"
import { AddCategoryForm } from "@/components/forms/AddCategoryForm"
import { EditCategoryForm } from "@/components/forms/EditCategoryForm"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import * as XLSX from "xlsx"

const columns = [
  { key: "code", title: "Category Code", sortable: true },
  { key: "category_name", title: "Category Name", sortable: true },
  { key: "sub_group_id", title: "Sub Group", sortable: true, render: (value, row) => row.sub_group?.sub_group_name || "Unknown" },
  { key: "group_id", title: "Group", sortable: true, render: (value, row) => row.group?.group_name || "Unknown" },
  { key: "active", title: "Status", sortable: true },
  { key: "created_at", title: "Created At", sortable: true },
]

export default function CategoryPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [activeFilter, setActiveFilter] = useState("all")
  const [sortColumn, setSortColumn] = useState("")
  const [sortOrder, setSortOrder] = useState("desc")

  const fetchCategories = async () => {
    setLoading(true)
    try {
      const response = await categoryAPI.getCategories({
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
      console.error("Failed to fetch categories:", error)
      toast.error("Failed to fetch categories")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [page, limit, search, activeFilter, sortColumn, sortOrder])

  const handleAddCategory = async (data) => {
    try {
      const response = await categoryAPI.createCategory(data)
      if (response.status === 201) {
        toast.success("Category created successfully")
        setIsAddModalOpen(false)
        fetchCategories()
      }
    } catch (error) {
      console.error("Failed to create category:", error)
      toast.error(error.response?.data?.error || "Failed to create category")
    }
  }

  const handleEditCategory = async (id, data) => {
    try {
      const response = await categoryAPI.updateCategory(id, data)
      if (response.status === 200) {
        toast.success("Category updated successfully")
        setIsEditModalOpen(false)
        fetchCategories()
      }
    } catch (error) {
      console.error("Failed to update category:", error)
      toast.error(error.response?.data?.error || "Failed to update category")
    }
  }

  const handleToggleActive = async (category) => {
    try {
      const response = await categoryAPI.setActive(category.id, !category.active)
      if (response.status === 200) {
        toast.success(
          `Category ${category.active ? "inactivated" : "activated"} successfully`
        )
        fetchCategories()
      }
    } catch (error) {
      console.error("Failed to toggle active:", error)
      toast.error("Failed to update status")
    }
  }

  const handleExport = async () => {
    try {
      const response = await categoryAPI.getCategories({
        page: 1,
        limit: 1000,
        search,
        active: activeFilter === "all" ? null : activeFilter === "active",
      })

      const exportData = response.data.data.map((category) => ({
        "Category Code": category.code,
        "Category Name": category.category_name,
        "Sub Group": category.sub_group?.sub_group_name || "Unknown",
        Group: category.group?.group_name || "Unknown",
        Status: category.active ? "Active" : "Inactive",
        "Created At": new Date(category.created_at).toLocaleString(),
      }))

      const headers = ["Category Code", "Category Name", "Sub Group", "Group", "Status", "Created At"]

      const ws = XLSX.utils.json_to_sheet(exportData)
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" })
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Categories")
      XLSX.writeFile(wb, `categories_${new Date().toISOString().split("T")[0]}.xlsx`)

      toast.success("Categories exported successfully")
    } catch (error) {
      console.error("Failed to fetch all categories for export:", error)
      toast.error("Failed to export data")
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Category Management</h1>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Category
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
        onEdit={(category) => {
          setEditingCategory(category)
          setIsEditModalOpen(true)
        }}
        onToggleActive={handleToggleActive}
        onExport={() => handleExport()}
        onSort={(column, order) => {
          setSortColumn(column)
          setSortOrder(order)
        }}
        onFilterActive={(filter) => setActiveFilter(filter)}
        title="Categories"
        addButtonText="Add Category"
      />

      {isAddModalOpen && (
        <AddCategoryForm
          onSubmit={handleAddCategory}
          onCancel={() => setIsAddModalOpen(false)}
        />
      )}

      {isEditModalOpen && editingCategory && (
        <EditCategoryForm
          category={editingCategory}
          onSubmit={(data) => handleEditCategory(editingCategory.id, data)}
          onCancel={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  )
}
