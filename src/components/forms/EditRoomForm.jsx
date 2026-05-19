"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectItem } from "@/components/ui/select"

export function EditRoomForm({ room, floors, onSubmit, onCancel }) {
  const [isOpen, setIsOpen] = useState(true)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      floor_id: room.floor_id,
      code: room.code,
      room_name: room.room_name,
      capacity: room.capacity,
    },
  })

  const handleFormSubmit = async (data) => {
    setLoading(true)
    try {
      await onSubmit(data)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to edit room:", error)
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
          <DialogTitle>Edit Room</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="floor_id">Floor</Label>
            <Select
              {...register("floor_id", {
                required: "Floor is required",
              })}
              disabled={loading}
              placeholder="Select a floor"
            >
              {floors.map((floor) => (
                <SelectItem key={floor.id} value={floor.id}>
                  {floor.floor_name}
                </SelectItem>
              ))}
            </Select>
            {errors.floor_id && (
              <p className="text-sm text-red-500">{errors.floor_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="code">Room Code</Label>
            <Input
              id="code"
              {...register("code", {
                required: "Room code is required",
                pattern: {
                  value: /^[A-Z0-9-]+$/,
                  message: "Code must contain only uppercase letters, numbers, and hyphens",
                },
                minLength: {
                  value: 3,
                  message: "Code must be at least 3 characters long",
                },
              })}
              placeholder="e.g., RM-001"
              disabled={loading}
            />
            {errors.code && (
              <p className="text-sm text-red-500">{errors.code.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="room_name">Room Name</Label>
            <Input
              id="room_name"
              {...register("room_name", {
                required: "Room name is required",
                minLength: {
                  value: 3,
                  message: "Room name must be at least 3 characters long",
                },
              })}
              placeholder="e.g., Ruangan 101"
              disabled={loading}
            />
            {errors.room_name && (
              <p className="text-sm text-red-500">{errors.room_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="capacity">Capacity</Label>
            <Input
              id="capacity"
              type="number"
              {...register("capacity", {
                required: "Capacity is required",
                min: {
                  value: 1,
                  message: "Capacity must be at least 1",
                },
              })}
              placeholder="e.g., 10"
              disabled={loading}
            />
            {errors.capacity && (
              <p className="text-sm text-red-500">{errors.capacity.message}</p>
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
