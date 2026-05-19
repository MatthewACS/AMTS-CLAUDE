"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { groupAPI } from "@/services/api"

export function AddSubGroupForm({ onSubmit, onCancel }) {
  const [isOpen, setIsOpen] = useState(true)
  const [loading, setLoading] = useState(false)
  const [groups, setGroups] = useState([])

  const { register, handleSubmit, formState: { errors }, setValue } = useForm()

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

  const handleFormSubmit = async (data) => {
    setLoading(true)
    try {
      await onSubmit(data)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to add sub group:", error)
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
          <DialogTitle>Add New Sub Group</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Sub Group Code</Label>
            <Input
              id="code"
              {...register("code", {
                required: "Sub Group code is required",
                pattern: {
                  value: /^[A-Z0-9-]+$/,
                  message: "Code must contain only uppercase letters, numbers, and hyphens",
                },
                minLength: {
                  value: 3,
                  message: "Code must be at least 3 characters long",
                },
              })}
              placeholder="e.g., SUB-001"
              disabled={loading}
            />
            {errors.code && (
              <p className="text-sm text-red-500">{errors.code.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="sub_group_name">Sub Group Name</Label>
            <Input
              id="sub_group_name"
              {...register("sub_group_name", {
                required: "Sub Group name is required",
                minLength: {
                  value: 3,
                  message: "Sub Group name must be at least 3 characters long",
                },
              })}
              placeholder="e.g., Laptop"
              disabled={loading}
            />
            {errors.sub_group_name && (
              <p className="text-sm text-red-500">{errors.sub_group_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="group_id">Group</Label>
            <Select
              onValueChange={(value) => setValue("group_id", parseInt(value))}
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
              {loading ? "Adding..." : "Add Sub Group"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
