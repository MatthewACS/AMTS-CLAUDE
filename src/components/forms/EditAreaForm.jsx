"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function EditAreaForm({ area, onSubmit, onCancel }) {
  const [isOpen, setIsOpen] = useState(true)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      code: area.code,
      area_name: area.area_name,
    },
  })

  const handleFormSubmit = async (data) => {
    setLoading(true)
    try {
      await onSubmit(data)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to edit area:", error)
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
          <DialogTitle>Edit Area</DialogTitle>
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
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
