import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

const Select = React.forwardRef(({
  className,
  children,
  ...props
}, ref) => (
  <div className="relative">
    <select
      className={cn(
        "flex h-9 w-full rounded-md border border-gray-200 bg-white px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-950 disabled:cursor-not-allowed disabled:opacity-50 appearance-none text-gray-900",
        className
      )}
      ref={ref}
      {...props}
    >
      {children}
    </select>
    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
  </div>
))
Select.displayName = "Select"

const SelectItem = ({
  children,
  value,
  className,
  ...props
}) => (
  <option value={value} className={className} {...props}>
    {children}
  </option>
)

export {
  Select,
  SelectItem,
}
