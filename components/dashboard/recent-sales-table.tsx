import { formatCurrency, formatDateTime } from '@/lib/format'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface Sale {
  id: string
  quantity: number
  total_amount: number
  profit: number
  sale_date: string
  product: {
    name: string
    category: { name: string } | null
  } | null
}

interface RecentSalesTableProps {
  sales: Sale[]
}

export function RecentSalesTable({ sales }: RecentSalesTableProps) {
  if (sales.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <p className="text-muted-foreground">No sales recorded yet</p>
        <Button asChild className="mt-4" variant="outline">
          <Link href="/dashboard/sales">Record your first sale</Link>
        </Button>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead>Category</TableHead>
          <TableHead className="text-right">Qty</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead className="text-right">Profit</TableHead>
          <TableHead className="text-right">Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sales.map((sale) => (
          <TableRow key={sale.id}>
            <TableCell className="font-medium">
              {sale.product?.name || 'Unknown Product'}
            </TableCell>
            <TableCell>
              {sale.product?.category?.name ? (
                <Badge variant="secondary">{sale.product.category.name}</Badge>
              ) : (
                <span className="text-muted-foreground">-</span>
              )}
            </TableCell>
            <TableCell className="text-right">{sale.quantity}</TableCell>
            <TableCell className="text-right">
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
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
