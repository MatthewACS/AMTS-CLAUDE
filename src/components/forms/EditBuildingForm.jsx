"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectItem } from "@/components/ui/select"

export function EditBuildingForm({ building, areas, onSubmit, onCancel }) {
  const [isOpen, setIsOpen] = useState(true)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      area_id: building.area_id,
      code: building.code,
      building_name: building.building_name,
    },
  })

  const handleFormSubmit = async (data) => {
    setLoading(true)
    try {
      await onSubmit(data)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to edit building:", error)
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
          <DialogTitle>Edit Building</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="area_id">Area</Label>
            <Select
              {...register("area_id", {
                required: "Area is required",
              })}
              disabled={loading}
              placeholder="Select an area"
            >
              {areas.map((area) => (
                <SelectItem key={area.id} value={area.id}>
                  {area.area_name}
                </SelectItem>
              ))}
            </Select>
            {errors.area_id && (
              <p className="text-sm text-red-500">{errors.area_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="code">Building Code</Label>
            <Input
              id="code"
              {...register("code", {
                required: "Building code is required",
                pattern: {
                  value: /^[A-Z0-9-]+$/,
                  message: "Code must contain only uppercase letters, numbers, and hyphens",
                },
                minLength: {
                  value: 3,
                  message: "Code must be at least 3 characters long",
                },
              })}
              placeholder="e.g., BDG-001"
              disabled={loading}
            />
            {errors.code && (
              <p className="text-sm text-red-500">{errors.code.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="building_name">Building Name</Label>
            <Input
              id="building_name"
              {...register("building_name", {
                required: "Building name is required",
                minLength: {
                  value: 3,
                  message: "Building name must be at least 3 characters long",
                },
              })}
              placeholder="e.g., Gedung A"
              disabled={loading}
            />
            {errors.building_name && (
              <p className="text-sm text-red-500">{errors.building_name.message}</p>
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
