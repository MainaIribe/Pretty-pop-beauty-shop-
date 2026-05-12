'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, AlertCircle } from 'lucide-react'
import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'

interface Product {
  id: string
  name: string
  selling_price: number
  buying_price: number
  stock_quantity: number
}

interface RecordSaleDialogProps {
  products: Product[]
}

export function RecordSaleDialog({ products }: RecordSaleDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [customPrice, setCustomPrice] = useState('')
  const [notes, setNotes] = useState('')
  const router = useRouter()

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (!open) {
      setSelectedProduct(null)
      setQuantity(1)
      setCustomPrice('')
      setNotes('')
    }
  }, [open])

  // Calculate amounts
  const sellingPrice = customPrice ? parseFloat(customPrice) : (selectedProduct?.selling_price || 0)
  const buyingPrice = selectedProduct?.buying_price || 0
  const totalAmount = sellingPrice * quantity
  const totalCost = buyingPrice * quantity
  const profit = totalAmount - totalCost

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedProduct) {
      toast.error('Please select a product')
      return
    }

    if (quantity > selectedProduct.stock_quantity) {
      toast.error('Not enough stock', {
        description: `Only ${selectedProduct.stock_quantity} items available`,
      })
      return
    }

    setIsLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      toast.error('You must be logged in to record sales')
      setIsLoading(false)
      return
    }

    const { error } = await supabase.from('sales').insert({
      product_id: selectedProduct.id,
      quantity,
      unit_selling_price: sellingPrice,
      unit_buying_price: buyingPrice,
      total_amount: totalAmount,
      profit,
      notes: notes || null,
      user_id: user.id,
      sale_date: new Date().toISOString(),
    })

    setIsLoading(false)

    if (error) {
      toast.error('Failed to record sale', { description: error.message })
      return
    }

    toast.success('Sale recorded successfully')
    setOpen(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 size-4" />
          Record Sale
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Record New Sale</DialogTitle>
          <DialogDescription>
            Record a sale transaction with automatic profit calculation
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {/* Product Selection */}
            <div className="grid gap-2">
              <Label htmlFor="product">Product *</Label>
              <Select
                value={selectedProduct?.id || ''}
                onValueChange={(value) => {
                  const product = products.find((p) => p.id === value)
                  setSelectedProduct(product || null)
                  setCustomPrice('')
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a product" />
                </SelectTrigger>
                <SelectContent>
                  {products.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground">
                      No products with stock available
                    </div>
                  ) : (
                    products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        <div className="flex items-center justify-between gap-4">
                          <span>{product.name}</span>
                          <span className="text-xs text-muted-foreground">
                            ({product.stock_quantity} in stock)
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Quantity */}
            <div className="grid gap-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                max={selectedProduct?.stock_quantity || 1}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                required
              />
              {selectedProduct && (
                <p className="text-xs text-muted-foreground">
                  Available: {selectedProduct.stock_quantity} units
                </p>
              )}
            </div>

            {/* Price Override */}
            <div className="grid gap-2">
              <Label htmlFor="price">Selling Price (per unit)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                placeholder={selectedProduct ? `${selectedProduct.selling_price} (default)` : '0.00'}
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Leave empty to use default price
              </p>
            </div>

            {/* Notes */}
            <div className="grid gap-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Any notes about this sale..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
              />
            </div>

            {/* Sale Summary */}
            {selectedProduct && (
              <div className="rounded-lg border bg-muted/50 p-4">
                <h4 className="mb-3 font-medium">Sale Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Unit Price:</span>
                    <span>{formatCurrency(sellingPrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Quantity:</span>
                    <span>{quantity}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-medium">Total Amount:</span>
                    <span className="font-bold">{formatCurrency(totalAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Profit:</span>
                    <span
                      className={cn(
                        'font-medium',
                        profit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                      )}
                    >
                      {formatCurrency(profit)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Stock Warning */}
            {selectedProduct && quantity > selectedProduct.stock_quantity && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                <AlertCircle className="size-4" />
                <span>Quantity exceeds available stock</span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !selectedProduct || quantity > (selectedProduct?.stock_quantity || 0)}
            >
              {isLoading ? 'Recording...' : 'Record Sale'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
