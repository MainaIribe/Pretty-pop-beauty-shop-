'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { formatCurrency, formatDateTime } from '@/lib/format'

interface Sale {
  id: string
  total_amount: number
  sale_date: string
  product: {
    name: string
  } | null
}

interface DeleteSaleDialogProps {
  sale: Sale | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteSaleDialog({
  sale,
  open,
  onOpenChange,
}: DeleteSaleDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!sale) return

    setIsLoading(true)
    const supabase = createClient()

    const { error } = await supabase
      .from('sales')
      .delete()
      .eq('id', sale.id)

    setIsLoading(false)

    if (error) {
      toast.error('Failed to delete sale', { description: error.message })
      return
    }

    toast.success('Sale deleted successfully')
    onOpenChange(false)
    router.refresh()
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Sale Record</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this sale record?
            <br />
            <br />
            <strong>Product:</strong> {sale?.product?.name || 'Unknown'}
            <br />
            <strong>Amount:</strong> {sale ? formatCurrency(sale.total_amount) : '-'}
            <br />
            <strong>Date:</strong> {sale ? formatDateTime(sale.sale_date) : '-'}
            <br />
            <br />
            This action cannot be undone. Note: Stock will not be restored.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isLoading}
          >
            {isLoading ? 'Deleting...' : 'Delete'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
