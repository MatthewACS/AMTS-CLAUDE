"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { areaAPI } from "@/services/api"

export function AddAreaForm({ onSubmit, onCancel }) {
  const [isOpen, setIsOpen] = useState(true)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm()

  const checkDuplicateCode = async (code) => {
    try {
      const response = await areaAPI.getAreas({
        page: 1,
        limit: 1000,
        search: code,
        active: true,
      })
      const areas = response.data.data
      return !areas.some(area => area.code === code)
    } catch (error) {
      console.error("Failed to check duplicate code:", error)
      return false
    }
  }

  const handleFormSubmit = async (data) => {
    setLoading(true)
    try {
      const isDuplicate = await checkDuplicateCode(data.code)
      if (!isDuplicate) {
        console.error("Area code already exists")
        return
      }
      await onSubmit(data)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to add area:", error)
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
          <DialogTitle>Add New Area</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Area Code</Label>
            <Input
              id="code"
              {...register("code", {
                required: "Area code is required",
                pattern: {
                  value: /^[A-Z0-9-]+$/,
                  message: "Code must contain only uppercase letters, numbers, and hyphens",
                },
                minLength: {
                  value: 3,
                  message: "Code must be at least 3 characters long",
                },
                validate: async (code) => {
                  const isDuplicate = await checkDuplicateCode(code)
                  return isDuplicate || "Area code already exists"
                },
              })}
              placeholder="e.g., AREA-001"
              disabled={loading}
            />
            {errors.code && (
              <p className="text-sm text-red-500">{errors.code.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="area_name">Area Name</Label>
            <Input
              id="area_name"
              {...register("area_name", {
                required: "Area name is required",
                minLength: {
                  value: 3,
                  message: "Area name must be at least 3 characters long",
                },
              })}
              placeholder="e.g., Jakarta Pusat"
              disabled={loading}
            />
            {errors.area_name && (
              <p className="text-sm text-red-500">{errors.area_name.message}</p>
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
              {loading ? "Adding..." : "Add Area"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
