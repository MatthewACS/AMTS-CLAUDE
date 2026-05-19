"use client"

import { useState, useEffect } from "react"
import { vendorAPI } from "@/services/api"
import { DataTable } from "@/components/tables/DataTable"
import { AddVendorForm } from "@/components/forms/AddVendorForm"
import { EditVendorForm } from "@/components/forms/EditVendorForm"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import * as XLSX from "xlsx"

const columns = [
  { key: "vendor_code", title: "Vendor Code", sortable: true },
  { key: "vendor_name", title: "Vendor Name", sortable: true },
  { key: "email", title: "Email", sortable: true },
  { key: "phone", title: "Phone", sortable: true },
  { key: "active", title: "Status", sortable: true },
  { key: "created_at", title: "Created At", sortable: true },
]

export default function VendorPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingVendor, setEditingVendor] = useState(null)
  const [activeFilter, setActiveFilter] = useState("all")
  const [sortColumn, setSortColumn] = useState("")
  const [sortOrder, setSortOrder] = useState("desc")

  const fetchVendors = async () => {
    setLoading(true)
    try {
      const response = await vendorAPI.getVendors({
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
      console.error("Failed to fetch vendors:", error)
      toast.error("Failed to fetch vendors")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchVendors()
  }, [page, limit, search, activeFilter, sortColumn, sortOrder])

  const handleAddVendor = async (data) => {
    try {
      const response = await vendorAPI.createVendor(data)
      if (response.status === 201) {
        toast.success("Vendor created successfully")
        setIsAddModalOpen(false)
        fetchVendors()
      }
    } catch (error) {
      console.error("Failed to create vendor:", error)
      toast.error(error.response?.data?.error || "Failed to create vendor")
    }
  }

  const handleEditVendor = async (id, data) => {
    try {
      const response = await vendorAPI.updateVendor(id, data)
      if (response.status === 200) {
        toast.success("Vendor updated successfully")
        setIsEditModalOpen(false)
        fetchVendors()
      }
    } catch (error) {
      console.error("Failed to update vendor:", error)
      toast.error(error.response?.data?.error || "Failed to update vendor")
    }
  }

  const handleToggleActive = async (vendor) => {
    try {
      const response = await vendorAPI.setActive(vendor.id, !vendor.active)
      if (response.status === 200) {
        toast.success(
          `Vendor ${vendor.active ? "inactivated" : "activated"} successfully`
        )
        fetchVendors()
      }
    } catch (error) {
      console.error("Failed to toggle active:", error)
      toast.error("Failed to update status")
    }
  }

  const handleExport = async () => {
    try {
      const response = await vendorAPI.getVendors({
        page: 1,
        limit: 1000,
        search,
        active: activeFilter === "all" ? null : activeFilter === "active",
      })

      const exportData = response.data.data.map((vendor) => ({
        "Vendor Code": vendor.vendor_code,
        "Vendor Name": vendor.vendor_name,
        Email: vendor.email,
        Phone: vendor.phone,
        Address: vendor.address,
        Status: vendor.active ? "Active" : "Inactive",
        "Created At": new Date(vendor.created_at).toLocaleString(),
      }))

      const headers = ["Vendor Code", "Vendor Name", "Email", "Phone", "Address", "Status", "Created At"]

      const ws = XLSX.utils.json_to_sheet(exportData)
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" })
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Vendors")
      XLSX.writeFile(wb, `vendors_${new Date().toISOString().split("T")[0]}.xlsx`)

      toast.success("Vendors exported successfully")
    } catch (error) {
      console.error("Failed to fetch all vendors for export:", error)
      toast.error("Failed to export data")
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Vendor Management</h1>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Vendor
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
        onEdit={(vendor) => {
          setEditingVendor(vendor)
          setIsEditModalOpen(true)
        }}
        onToggleActive={handleToggleActive}
        onExport={() => handleExport()}
        onSort={(column, order) => {
          setSortColumn(column)
          setSortOrder(order)
        }}
        onFilterActive={(filter) => setActiveFilter(filter)}
        title="Vendors"
        addButtonText="Add Vendor"
      />

      {isAddModalOpen && (
        <AddVendorForm
          onSubmit={handleAddVendor}
          onCancel={() => setIsAddModalOpen(false)}
        />
      )}

      {isEditModalOpen && editingVendor && (
        <EditVendorForm
          vendor={editingVendor}
          onSubmit={(data) => handleEditVendor(editingVendor.id, data)}
          onCancel={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  )
}
