"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function EditVendorForm({ vendor, onSubmit, onCancel }) {
  const [isOpen, setIsOpen] = useState(true)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      vendor_code: vendor.vendor_code,
      vendor_name: vendor.vendor_name,
      email: vendor.email,
      phone: vendor.phone,
      address: vendor.address,
    },
  })

  const handleFormSubmit = async (data) => {
    setLoading(true)
    try {
      await onSubmit(data)
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to edit vendor:", error)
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
          <DialogTitle>Edit Vendor</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="vendor_code">Vendor Code</Label>
            <Input
              id="vendor_code"
              {...register("vendor_code", {
                required: "Vendor code is required",
                pattern: {
                  value: /^[A-Z0-9-]+$/,
                  message: "Code must contain only uppercase letters, numbers, and hyphens",
                },
                minLength: {
                  value: 3,
                  message: "Code must be at least 3 characters long",
                },
              })}
              placeholder="e.g., VND-001"
              disabled={loading}
            />
            {errors.vendor_code && (
              <p className="text-sm text-red-500">{errors.vendor_code.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="vendor_name">Vendor Name</Label>
            <Input
              id="vendor_name"
              {...register("vendor_name", {
                required: "Vendor name is required",
                minLength: {
                  value: 3,
                  message: "Vendor name must be at least 3 characters long",
                },
              })}
              placeholder="e.g., PT. Supplier Indah"
              disabled={loading}
            />
            {errors.vendor_name && (
              <p className="text-sm text-red-500">{errors.vendor_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Invalid email format",
                },
              })}
              placeholder="e.g., info@supplierindah.com"
              disabled={loading}
            />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              {...register("phone", {
                required: "Phone number is required",
                minLength: {
                  value: 8,
                  message: "Phone number must be at least 8 characters long",
                },
              })}
              placeholder="e.g., 021-12345678"
              disabled={loading}
            />
            {errors.phone && (
              <p className="text-sm text-red-500">{errors.phone.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              {...register("address", {
                required: "Address is required",
                minLength: {
                  value: 5,
                  message: "Address must be at least 5 characters long",
                },
              })}
              placeholder="e.g., Jl. Supplier No. 1"
              disabled={loading}
            />
            {errors.address && (
              <p className="text-sm text-red-500">{errors.address.message}</p>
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
