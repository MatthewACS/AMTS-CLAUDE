"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { groupAPI, subGroupAPI } from "@/services/api"

export function EditCategoryForm({ category, onSubmit, onCancel }) {
  const [isOpen, setIsOpen] = useState(true)
  const [loading, setLoading] = useState(false)
  const [groups, setGroups] = useState([])
  const [subGroups, setSubGroups] = useState([])
  const [selectedGroupId, setSelectedGroupId] = useState(category.group_id)

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
    defaultValues: {
      code: category.code,
      category_name: category.category_name,
      group_id: category.group_id,
      sub_group_id: category.sub_group_id,
    },
  })

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const response = await groupAPI.getGroups({ page: 1, limit: 100, active: true })
        setGroups(response.data.data)
      } catch (error) {
        console.error("Failed to fetch groups:", error)
      }
    }

    fetchGroups()
  }, [])

  useEffect(() => {
    if (selectedGroupId) {
      const fetchSubGroups = async () => {
        try {
          const response = await subGroupAPI.getSubGroups({ page: 1, limit: 100, active: true, group_id: selectedGroupId })
          setSubGroups(response.data.data)
          if (category.sub_group_id && !response.data.data.find(sub => sub.id === category.sub_group_id)) {
            setValue("sub_group_id", null)
          }
        } catch (error) {
          console.error("Failed to fetch sub groups:", error)
        }
      }

      fetchSubGroups()
    } else {
      setSubGroups([])
    }
  }, [selectedGroupId, category.sub_group_id, setValue])

  const handleGroupChange = (value) => {
    const groupId = parseInt(value)
    setSelectedGroupId(groupId)
  }

  const handleFormSubmit = async (data) => {
    setLoading(true)
    try {
      await onSubmit(data)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to update category:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setIsOpen(false)
    onCancel()
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Category</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Category Code</Label>
            <Input
              id="code"
              {...register("code", {
                required: "Category code is required",
                pattern: {
                  value: /^[A-Z0-9-]+$/,
                  message: "Code must contain only uppercase letters, numbers, and hyphens",
                },
                minLength: {
                  value: 3,
                  message: "Code must be at least 3 characters long",
                },
              })}
              disabled={loading}
            />
            {errors.code && (
              <p className="text-sm text-red-500">{errors.code.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category_name">Category Name</Label>
            <Input
              id="category_name"
              {...register("category_name", {
                required: "Category name is required",
                minLength: {
                  value: 3,
                  message: "Category name must be at least 3 characters long",
                },
              })}
              disabled={loading}
            />
            {errors.category_name && (
              <p className="text-sm text-red-500">{errors.category_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="group_id">Group</Label>
            <Select
              onValueChange={handleGroupChange}
              defaultValue={category.group_id.toString()}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Group" />
              </SelectTrigger>
              <SelectContent>
                {groups.map((group) => (
                  <SelectItem key={group.id} value={group.id.toString()}>
                    {group.group_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.group_id && (
              <p className="text-sm text-red-500">{errors.group_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="sub_group_id">Sub Group</Label>
            <Select
              onValueChange={(value) => setValue("sub_group_id", parseInt(value))}
              defaultValue={category.sub_group_id.toString()}
              disabled={loading || !selectedGroupId}
            >
              <SelectTrigger>
                <SelectValue placeholder={selectedGroupId ? "Select Sub Group" : "Select Group first"} />
              </SelectTrigger>
              <SelectContent>
                {subGroups.map((subGroup) => (
                  <SelectItem key={subGroup.id} value={subGroup.id.toString()}>
                    {subGroup.sub_group_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.sub_group_id && (
              <p className="text-sm text-red-500">{errors.sub_group_id.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Update Category"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
