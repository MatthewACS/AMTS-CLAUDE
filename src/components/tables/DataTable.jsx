import React, { useState, useEffect } from "react"
import { ChevronDown, ChevronUp, Search, Plus, Download } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card } from "@/components/ui/card"
import { Select, SelectItem } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"

export function DataTable({
  columns,
  data,
  loading,
  totalCount,
  page,
  limit,
  search,
  onSearch,
  onPageChange,
  onLimitChange,
  onAdd,
  onEdit,
  onToggleActive,
  onExport,
  onSort,
  onFilterActive,
  title,
  addButtonText = "Add New",
}) {
  const [currentPage, setCurrentPage] = useState(page || 1)
  const [currentLimit, setCurrentLimit] = useState(limit || 10)
  const [currentSearch, setCurrentSearch] = useState(search || "")
  const [sortColumn, setSortColumn] = useState("")
  const [sortOrder, setSortOrder] = useState("desc")
  const [currentActiveFilter, setCurrentActiveFilter] = useState("all")
  const searchTimeoutRef = React.useRef(null)

  const totalPages = Math.ceil(totalCount / currentLimit)

  const handleSearch = (value) => {
    setCurrentSearch(value)
    setCurrentPage(1)
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }
    searchTimeoutRef.current = setTimeout(() => {
      onSearch(value)
    }, 500)
  }

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage)
      onPageChange(newPage)
    }
  }

  const handleLimitChange = (newLimit) => {
    setCurrentLimit(newLimit)
    setCurrentPage(1)
    onLimitChange(newLimit)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const getStatusBadge = (active) => {
    return active ? (
      <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
        Active
      </Badge>
    ) : (
      <Badge variant="outline" className="bg-gray-100 text-gray-600 border-gray-200">
        Inactive
      </Badge>
    )
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-500 mt-1">
              Total: {totalCount} {title}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onExport && (
              <Button
                variant="outline"
                size="sm"
                onClick={onExport}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export
              </Button>
            )}
            {onAdd && (
              <Button
                size="sm"
                onClick={onAdd}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                {addButtonText}
              </Button>
            )}
          </div>
        </div>

        <Separator />

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder={`Search ${title.toLowerCase()}...`}
              value={currentSearch}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="w-32">
            <Select value={String(currentLimit)} onChange={(e) => handleLimitChange(e.target.value)}>
              <SelectItem value="5">5 per page</SelectItem>
              <SelectItem value="10">10 per page</SelectItem>
              <SelectItem value="25">25 per page</SelectItem>
              <SelectItem value="50">50 per page</SelectItem>
            </Select>
          </div>
          <div className="w-32">
            <Select value={currentActiveFilter} onChange={(e) => {
              setCurrentActiveFilter(e.target.value)
              setCurrentPage(1)
              if (onFilterActive) {
                onFilterActive(e.target.value)
              }
            }}>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </Select>
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead
                    key={column.key}
                    className="text-left cursor-pointer hover:bg-gray-50"
                    onClick={() => {
                      if (column.sortable !== false) {
                        const newSortOrder =
                          sortColumn === column.key && sortOrder === "asc"
                            ? "desc"
                            : "asc"
                        setSortColumn(column.key)
                        setSortOrder(newSortOrder)
                        if (onSort) {
                          onSort(column.key, newSortOrder)
                        }
                      }
                    }}
                  >
                    <div className="flex items-center gap-1">
                      {column.title}
                      {sortColumn === column.key && (
                        sortOrder === "asc" ? (
                          <ChevronUp className="h-4 w-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-gray-400" />
                        )
                      )}
                    </div>
                  </TableHead>
                ))}
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length + 1}
                    className="text-center py-12 text-gray-500"
                  >
                    <div className="space-y-2">
                      <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center">
                        <Search className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="font-medium text-gray-900">No results found</p>
                      <p className="text-sm">
                        Try adjusting your search or filters
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                data.map((row, index) => (
                  <TableRow key={row.id || index}>
                    {columns.map((column) => (
                      <TableCell key={column.key}>
                        {column.render ? (
                          column.render(row)
                        ) : column.key === "active" ? (
                          getStatusBadge(row.active)
                        ) : column.key === "created_at" ? (
                          formatDate(row.created_at)
                        ) : row[column.key]}
                      </TableCell>
                    ))}
                    <TableCell className="text-right space-x-2">
                      {onEdit && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onEdit(row)}
                        >
                          Edit
                        </Button>
                      )}
                      {onToggleActive && (
                        <Button
                          variant={row.active ? "secondary" : "outline"}
                          size="sm"
                          onClick={() => onToggleActive(row)}
                        >
                          {row.active ? "Inactivate" : "Activate"}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4">
            <div className="text-sm text-gray-500">
              Showing {Math.min((currentPage - 1) * currentLimit + 1, totalCount)}
              {" - "}
              {Math.min(currentPage * currentLimit, totalCount)} of {totalCount}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronUp className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNumber
                  if (totalPages <= 5) {
                    pageNumber = i + 1
                  } else if (currentPage <= 3) {
                    pageNumber = i + 1
                  } else if (currentPage >= totalPages - 2) {
                    pageNumber = totalPages - 4 + i
                  } else {
                    pageNumber = currentPage - 2 + i
                  }

                  return (
                    <Button
                      key={pageNumber}
                      variant={currentPage === pageNumber ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePageChange(pageNumber)}
                    >
                      {pageNumber}
                    </Button>
                  )
                })}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
                <ChevronDown className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}

