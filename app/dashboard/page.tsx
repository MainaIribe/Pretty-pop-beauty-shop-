import { createClient } from '@/lib/supabase/server'
import { StatCard } from '@/components/dashboard/stat-card'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, ShoppingCart, DollarSign, TrendingUp, AlertTriangle } from 'lucide-react'
import { formatCurrency } from '@/lib/format'
import { RecentSalesTable } from '@/components/dashboard/recent-sales-table'
import { LowStockAlert } from '@/components/dashboard/low-stock-alert'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Fetch stats
  const [
    { count: totalProducts },
    { data: salesData },
    { data: lowStockProducts },
    { data: recentSales },
  ] = await Promise.all([
    supabase.from('products').select('*', { count: 'exact', head: true }).eq('user_id', user?.id),
    supabase.from('sales').select('total_amount, profit').eq('user_id', user?.id),
    supabase
      .from('products')
      .select('*')
      .eq('user_id', user?.id)
      .filter('stock_quantity', 'lte', 'low_stock_threshold'),
    supabase
      .from('sales')
      .select(`
        *,
        product:products(name, category:categories(name))
      `)
      .eq('user_id', user?.id)
      .order('sale_date', { ascending: false })
      .limit(5),
  ])

  const totalRevenue = salesData?.reduce((sum, sale) => sum + Number(sale.total_amount), 0) || 0
  const totalProfit = salesData?.reduce((sum, sale) => sum + Number(sale.profit), 0) || 0
  const totalSalesCount = salesData?.length || 0
  const lowStockCount = lowStockProducts?.length || 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your beauty shop performance
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Products"
          value={totalProducts || 0}
          icon={Package}
          description="items in inventory"
        />
        <StatCard
          title="Total Sales"
          value={totalSalesCount}
          icon={ShoppingCart}
          description="transactions recorded"
        />
        <StatCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          icon={DollarSign}
          description="from all sales"
          iconClassName="bg-emerald-500/10 text-emerald-600"
        />
        <StatCard
          title="Total Profit"
          value={formatCurrency(totalProfit)}
          icon={TrendingUp}
          description={totalProfit >= 0 ? 'net earnings' : 'net loss'}
          iconClassName={totalProfit >= 0 ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}
        />
      </div>

      {/* Low Stock Alert */}
      {lowStockCount > 0 && (
        <Card className="border-amber-200 bg-amber-50/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-amber-600" />
              <CardTitle className="text-amber-800">Low Stock Alert</CardTitle>
            </div>
            <CardDescription className="text-amber-700">
              {lowStockCount} product{lowStockCount > 1 ? 's' : ''} running low on stock
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LowStockAlert products={lowStockProducts || []} />
          </CardContent>
        </Card>
      )}

      {/* Recent Sales */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Sales</CardTitle>
          <CardDescription>Your latest transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <RecentSalesTable sales={recentSales || []} />
        </CardContent>
      </Card>
    </div>
  )
}
