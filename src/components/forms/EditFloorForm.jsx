"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectItem } from "@/components/ui/select"

export function EditFloorForm({ floor, buildings, onSubmit, onCancel }) {
  const [isOpen, setIsOpen] = useState(true)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      building_id: floor.building_id,
      code: floor.code,
      floor_name: floor.floor_name,
    },
  })

  const handleFormSubmit = async (data) => {
    setLoading(true)
    try {
      await onSubmit(data)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to edit floor:", error)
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
          <DialogTitle>Edit Floor</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="building_id">Building</Label>
            <Select
              {...register("building_id", {
                required: "Building is required",
              })}
              disabled={loading}
              placeholder="Select a building"
            >
              {buildings.map((building) => (
                <SelectItem key={building.id} value={building.id}>
                  {building.building_name}
                </SelectItem>
              ))}
            </Select>
            {errors.building_id && (
              <p className="text-sm text-red-500">{errors.building_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="code">Floor Code</Label>
            <Input
              id="code"
              {...register("code", {
                required: "Floor code is required",
                pattern: {
                  value: /^[A-Z0-9-]+$/,
                  message: "Code must contain only uppercase letters, numbers, and hyphens",
                },
                minLength: {
                  value: 3,
                  message: "Code must be at least 3 characters long",
                },
              })}
              placeholder="e.g., FLR-001"
              disabled={loading}
            />
            {errors.code && (
              <p className="text-sm text-red-500">{errors.code.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="floor_name">Floor Name</Label>
            <Input
              id="floor_name"
              {...register("floor_name", {
                required: "Floor name is required",
                minLength: {
                  value: 3,
                  message: "Floor name must be at least 3 characters long",
                },
              })}
              placeholder="e.g., Lantai 1"
              disabled={loading}
            />
            {errors.floor_name && (
              <p className="text-sm text-red-500">{errors.floor_name.message}</p>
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
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
