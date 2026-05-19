import { useState } from "react"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import * as XLSX from "xlsx"

export function ExportButton({ data, fileName, headers }) {
  const [loading, setLoading] = useState(false)

  const handleExport = async () => {
    setLoading(true)
    try {
      const ws = XLSX.utils.json_to_sheet(data)
      
      if (headers) {
        XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" })
      }

      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1")
      
      XLSX.writeFile(wb, `${fileName}.xlsx`)
      
      toast.success("Data exported successfully!")
    } catch (error) {
      console.error("Export failed:", error)
      toast.error("Failed to export data")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      disabled={loading}
      className="flex items-center gap-2"
    >
      <Download className="h-4 w-4" />
      {loading ? "Exporting..." : "Export Excel"}
    </Button>
  )
}
