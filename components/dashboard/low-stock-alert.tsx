import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface Product {
  id: string
  name: string
  stock_quantity: number
  low_stock_threshold: number
}

interface LowStockAlertProps {
  products: Product[]
}

export function LowStockAlert({ products }: LowStockAlertProps) {
  if (products.length === 0) return null

  return (
    <div className="space-y-2">
      {products.slice(0, 5).map((product) => (
        <div
          key={product.id}
          className="flex items-center justify-between rounded-lg bg-white p-3"
        >
          <div className="flex items-center gap-3">
            <span className="font-medium text-foreground">{product.name}</span>
            <Badge variant={product.stock_quantity === 0 ? 'destructive' : 'secondary'}>
              {product.stock_quantity === 0
                ? 'Out of stock'
                : `${product.stock_quantity} left`}
            </Badge>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href={`/dashboard/products?edit=${product.id}`}>Restock</Link>
          </Button>
        </div>
      ))}
      {products.length > 5 && (
        <Button asChild variant="link" className="w-full">
          <Link href="/dashboard/products?filter=low-stock">
            View all {products.length} low stock items
          </Link>
        </Button>
      )}
    </div>
  )
}
