import { formatCurrency } from '@/lib/format'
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
import { Trophy } from 'lucide-react'

interface Product {
  name: string
  category: string
  revenue: number
  profit: number
  quantity: number
}

interface TopProductsTableProps {
  products: Product[]
}

export function TopProductsTable({ products }: TopProductsTableProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <Trophy className="size-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-semibold">No product data yet</h3>
        <p className="text-muted-foreground">
          Start recording sales to see your top products
        </p>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[50px]">Rank</TableHead>
          <TableHead>Product</TableHead>
          <TableHead>Category</TableHead>
          <TableHead className="text-right">Qty Sold</TableHead>
          <TableHead className="text-right">Revenue</TableHead>
          <TableHead className="text-right">Profit</TableHead>
          <TableHead className="text-right">Margin</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product, index) => {
          const margin = product.revenue > 0 
            ? ((product.profit / product.revenue) * 100).toFixed(1) 
            : '0'
          
          return (
            <TableRow key={product.name}>
              <TableCell>
                {index < 3 ? (
                  <div
                    className={cn(
                      'flex size-6 items-center justify-center rounded-full text-xs font-bold',
                      index === 0 && 'bg-amber-100 text-amber-700',
                      index === 1 && 'bg-gray-100 text-gray-700',
                      index === 2 && 'bg-orange-100 text-orange-700'
                    )}
                  >
                    {index + 1}
                  </div>
                ) : (
                  <span className="text-muted-foreground">{index + 1}</span>
                )}
              </TableCell>
              <TableCell className="font-medium">{product.name}</TableCell>
              <TableCell>
                <Badge variant="secondary">{product.category}</Badge>
              </TableCell>
              <TableCell className="text-right">{product.quantity}</TableCell>
              <TableCell className="text-right">{formatCurrency(product.revenue)}</TableCell>
              <TableCell className="text-right">
                <span
                  className={cn(
                    'font-medium',
                    product.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  )}
                >
                  {formatCurrency(product.profit)}
                </span>
              </TableCell>
              <TableCell className="text-right text-muted-foreground">
                {margin}%
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
