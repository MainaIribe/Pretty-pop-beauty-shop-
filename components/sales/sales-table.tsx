'use client'

import { useState } from 'react'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { MoreHorizontal, Trash2, Search, ShoppingCart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DeleteSaleDialog } from './delete-sale-dialog'

interface Sale {
  id: string
  quantity: number
  unit_selling_price: number
  unit_buying_price: number
  total_amount: number
  profit: number
  notes: string | null
  sale_date: string
  product: {
    id: string
    name: string
    category: { name: string } | null
  } | null
}

interface SalesTableProps {
  sales: Sale[]
}

export function SalesTable({ sales }: SalesTableProps) {
  const [search, setSearch] = useState('')
  const [deleteSale, setDeleteSale] = useState<Sale | null>(null)

  const filteredSales = sales.filter((sale) => {
    return sale.product?.name.toLowerCase().includes(search.toLowerCase())
  })

  if (sales.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <ShoppingCart className="size-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-semibold">No sales yet</h3>
        <p className="text-muted-foreground">
          Record your first sale to start tracking profits
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by product name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Unit Price</TableHead>
              <TableHead className="text-right">Qty</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-right">Profit</TableHead>
              <TableHead className="text-right">Date</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSales.map((sale) => (
              <TableRow key={sale.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">
                      {sale.product?.name || 'Deleted Product'}
                    </div>
                    {sale.notes && (
                      <div className="truncate text-xs text-muted-foreground max-w-[200px]">
                        {sale.notes}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {sale.product?.category?.name ? (
                    <Badge variant="secondary">{sale.product.category.name}</Badge>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {formatCurrency(sale.unit_selling_price)}
                </TableCell>
                <TableCell className="text-right">{sale.quantity}</TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(sale.total_amount)}
                </TableCell>
                <TableCell className="text-right">
                  <span
                    className={cn(
                      'font-medium',
                      sale.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    )}
                  >
                    {formatCurrency(sale.profit)}
                  </span>
                </TableCell>
                <TableCell className="text-right text-muted-foreground">
                  {formatDateTime(sale.sale_date)}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="size-8">
                        <MoreHorizontal className="size-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => setDeleteSale(sale)}
                        className="text-destructive"
                      >
                        <Trash2 className="mr-2 size-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filteredSales.length === 0 && sales.length > 0 && (
        <div className="py-8 text-center text-muted-foreground">
          No sales match your search
        </div>
      )}

      {/* Delete Dialog */}
      <DeleteSaleDialog
        sale={deleteSale}
        open={!!deleteSale}
        onOpenChange={(open) => !open && setDeleteSale(null)}
      />
    </div>
  )
}
