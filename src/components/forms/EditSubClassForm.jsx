"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { classAPI, categoryAPI, subGroupAPI, groupAPI } from "@/services/api"

export function EditSubClassForm({ subClass, onSubmit, onCancel }) {
  const [isOpen, setIsOpen] = useState(true)
  const [loading, setLoading] = useState(false)
  const [groups, setGroups] = useState([])
  const [subGroups, setSubGroups] = useState([])
  const [categories, setCategories] = useState([])
  const [classes, setClasses] = useState([])
  const [selectedGroupId, setSelectedGroupId] = useState(subClass.group_id)
  const [selectedSubGroupId, setSelectedSubGroupId] = useState(subClass.sub_group_id)
  const [selectedCategoryId, setSelectedCategoryId] = useState(subClass.category_id)

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
    defaultValues: {
      code: subClass.code,
      sub_class_name: subClass.sub_class_name,
      group_id: subClass.group_id,
      sub_group_id: subClass.sub_group_id,
      category_id: subClass.category_id,
      class_id: subClass.class_id,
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
          if (subClass.sub_group_id && !response.data.data.find(sub => sub.id === subClass.sub_group_id)) {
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
      setClasses([])
    }
  }, [selectedGroupId, subClass.sub_group_id, setValue])

  useEffect(() => {
    if (selectedSubGroupId) {
      const fetchCategories = async () => {
        try {
          const response = await categoryAPI.getCategories({ page: 1, limit: 100, active: true, sub_group_id: selectedSubGroupId })
          setCategories(response.data.data)
          if (subClass.category_id && !response.data.data.find(cat => cat.id === subClass.category_id)) {
            setSelectedCategoryId(null)
            setValue("category_id", null)
          }
        } catch (error) {
          console.error("Failed to fetch categories:", error)
        }
      }

      fetchCategories()
    } else {
      setCategories([])
      setClasses([])
    }
  }, [selectedSubGroupId, subClass.category_id, setValue])

  useEffect(() => {
    if (selectedCategoryId) {
      const fetchClasses = async () => {
        try {
          const response = await classAPI.getClasses({ page: 1, limit: 100, active: true, category_id: selectedCategoryId })
          setClasses(response.data.data)
          if (subClass.class_id && !response.data.data.find(cls => cls.id === subClass.class_id)) {
            setValue("class_id", null)
          }
        } catch (error) {
          console.error("Failed to fetch classes:", error)
        }
      }

      fetchClasses()
    } else {
      setClasses([])
    }
  }, [selectedCategoryId, subClass.class_id, setValue])

  const handleGroupChange = (value) => {
    const groupId = parseInt(value)
    setSelectedGroupId(groupId)
  }

  const handleSubGroupChange = (value) => {
    const subGroupId = parseInt(value)
    setSelectedSubGroupId(subGroupId)
  }

  const handleCategoryChange = (value) => {
    const categoryId = parseInt(value)
    setSelectedCategoryId(categoryId)
  }

  const handleFormSubmit = async (data) => {
    setLoading(true)
    try {
      await onSubmit(data)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to update sub class:", error)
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
          <DialogTitle>Edit Sub Class</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Sub Class Code</Label>
            <Input
              id="code"
              {...register("code", {
                required: "Sub Class code is required",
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
            <Label htmlFor="sub_class_name">Sub Class Name</Label>
            <Input
              id="sub_class_name"
              {...register("sub_class_name", {
                required: "Sub Class name is required",
                minLength: {
                  value: 3,
                  message: "Sub Class name must be at least 3 characters long",
                },
              })}
              disabled={loading}
            />
            {errors.sub_class_name && (
              <p className="text-sm text-red-500">{errors.sub_class_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="group_id">Group</Label>
            <Select
              onValueChange={handleGroupChange}
              defaultValue={subClass.group_id.toString()}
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
              defaultValue={subClass.sub_group_id.toString()}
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
              onValueChange={handleCategoryChange}
              defaultValue={subClass.category_id.toString()}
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

          <div className="space-y-2">
            <Label htmlFor="class_id">Class</Label>
            <Select
              onValueChange={(value) => setValue("class_id", parseInt(value))}
              defaultValue={subClass.class_id.toString()}
              disabled={loading || !selectedCategoryId}
            >
              <SelectTrigger>
                <SelectValue placeholder={selectedCategoryId ? "Select Class" : "Select Category first"} />
              </SelectTrigger>
              <SelectContent>
                {classes.map((classItem) => (
                  <SelectItem key={classItem.id} value={classItem.id.toString()}>
                    {classItem.class_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.class_id && (
              <p className="text-sm text-red-500">{errors.class_id.message}</p>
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
              {loading ? "Updating..." : "Update Sub Class"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
