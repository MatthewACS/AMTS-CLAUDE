"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { categoryAPI, subGroupAPI, groupAPI } from "@/services/api"

export function EditClassForm({ classItem, onSubmit, onCancel }) {
  const [isOpen, setIsOpen] = useState(true)
  const [loading, setLoading] = useState(false)
  const [groups, setGroups] = useState([])
  const [subGroups, setSubGroups] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedGroupId, setSelectedGroupId] = useState(classItem.group_id)
  const [selectedSubGroupId, setSelectedSubGroupId] = useState(classItem.sub_group_id)

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
    defaultValues: {
      code: classItem.code,
      class_name: classItem.class_name,
      group_id: classItem.group_id,
      sub_group_id: classItem.sub_group_id,
      category_id: classItem.category_id,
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
          if (classItem.sub_group_id && !response.data.data.find(sub => sub.id === classItem.sub_group_id)) {
            setSelectedSubGroupId(null)
            setValue("sub_group_id", null)
          }
        } catch (error) {
          console.error("Failed to fetch sub groups:", error)
        }
      }

      fetchSubGroups()
    } else {
      setSubGroups([])
      setCategories([])
    }
  }, [selectedGroupId, classItem.sub_group_id, setValue])

  useEffect(() => {
    if (selectedSubGroupId) {
      const fetchCategories = async () => {
        try {
          const response = await categoryAPI.getCategories({ page: 1, limit: 100, active: true, sub_group_id: selectedSubGroupId })
          setCategories(response.data.data)
          if (classItem.category_id && !response.data.data.find(cat => cat.id === classItem.category_id)) {
            setValue("category_id", null)
          }
        } catch (error) {
          console.error("Failed to fetch categories:", error)
        }
      }

      fetchCategories()
    } else {
      setCategories([])
    }
  }, [selectedSubGroupId, classItem.category_id, setValue])

  const handleGroupChange = (value) => {
    const groupId = parseInt(value)
    setSelectedGroupId(groupId)
  }

  const handleSubGroupChange = (value) => {
    const subGroupId = parseInt(value)
    setSelectedSubGroupId(subGroupId)
  }

  const handleFormSubmit = async (data) => {
    setLoading(true)
    try {
      await onSubmit(data)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to update class:", error)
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
          <DialogTitle>Edit Class</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Class Code</Label>
            <Input
              id="code"
              {...register("code", {
                required: "Class code is required",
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
            <Label htmlFor="class_name">Class Name</Label>
            <Input
              id="class_name"
              {...register("class_name", {
                required: "Class name is required",
                minLength: {
                  value: 3,
                  message: "Class name must be at least 3 characters long",
                },
              })}
              disabled={loading}
            />
            {errors.class_name && (
              <p className="text-sm text-red-500">{errors.class_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="group_id">Group</Label>
            <Select
              onValueChange={handleGroupChange}
              defaultValue={classItem.group_id.toString()}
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
              onValueChange={handleSubGroupChange}
              defaultValue={classItem.sub_group_id.toString()}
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

          <div className="space-y-2">
            <Label htmlFor="category_id">Category</Label>
            <Select
              onValueChange={(value) => setValue("category_id", parseInt(value))}
              defaultValue={classItem.category_id.toString()}
              disabled={loading || !selectedSubGroupId}
            >
              <SelectTrigger>
                <SelectValue placeholder={selectedSubGroupId ? "Select Category" : "Select Sub Group first"} />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.category_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category_id && (
              <p className="text-sm text-red-500">{errors.category_id.message}</p>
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
              {loading ? "Updating..." : "Update Class"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
