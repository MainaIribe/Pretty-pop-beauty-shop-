import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { SalesTable } from '@/components/sales/sales-table'
import { RecordSaleDialog } from '@/components/sales/record-sale-dialog'
import { formatCurrency } from '@/lib/format'
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react'

export default async function SalesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: sales }, { data: products }] = await Promise.all([
    supabase
      .from('sales')
      .select(`
        *,
        product:products(id, name, category:categories(name))
      `)
      .eq('user_id', user?.id)
      .order('sale_date', { ascending: false }),
    supabase
      .from('products')
      .select('id, name, selling_price, buying_price, stock_quantity')
      .eq('user_id', user?.id)
      .gt('stock_quantity', 0)
      .order('name'),
  ])

  // Calculate totals
  const totalRevenue = sales?.reduce((sum, sale) => sum + Number(sale.total_amount), 0) || 0
  const totalProfit = sales?.reduce((sum, sale) => sum + Number(sale.profit), 0) || 0
  const totalSales = sales?.length || 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Sales</h1>
          <p className="text-muted-foreground">
            Record and track all your sales transactions
          </p>
        </div>
        <RecordSaleDialog products={products || []} />
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Sales
            </CardTitle>
            <DollarSign className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSales}</div>
            <p className="text-xs text-muted-foreground">transactions recorded</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Revenue
            </CardTitle>
            <TrendingUp className="size-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">from all sales</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Profit
            </CardTitle>
            {totalProfit >= 0 ? (
              <TrendingUp className="size-4 text-emerald-600" />
            ) : (
              <TrendingDown className="size-4 text-rose-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {formatCurrency(totalProfit)}
            </div>
            <p className="text-xs text-muted-foreground">
              {totalProfit >= 0 ? 'net earnings' : 'net loss'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Sales Table */}
      <Card>
        <CardHeader>
          <CardTitle>Sales History</CardTitle>
          <CardDescription>
            View and manage all your recorded sales
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SalesTable sales={sales || []} />
        </CardContent>
      </Card>
    </div>
  )
}
