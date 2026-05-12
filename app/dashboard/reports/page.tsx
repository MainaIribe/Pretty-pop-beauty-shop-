import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/format'
import { TrendingUp, TrendingDown, DollarSign, Package, ShoppingCart, Percent } from 'lucide-react'
import { ProfitChart } from '@/components/reports/profit-chart'
import { CategoryBreakdown } from '@/components/reports/category-breakdown'
import { TopProductsTable } from '@/components/reports/top-products-table'
import { PeriodSelector } from '@/components/reports/period-selector'
import { startOfDay, startOfWeek, startOfMonth, subDays, subWeeks, subMonths } from 'date-fns'

interface ReportsPageProps {
  searchParams: Promise<{ period?: string }>
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const params = await searchParams
  const period = params.period || 'month'
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Calculate date range based on period
  const now = new Date()
  let startDate: Date
  let previousStartDate: Date
  let previousEndDate: Date

  switch (period) {
    case 'day':
      startDate = startOfDay(now)
      previousStartDate = startOfDay(subDays(now, 1))
      previousEndDate = startOfDay(now)
      break
    case 'week':
      startDate = startOfWeek(now, { weekStartsOn: 1 })
      previousStartDate = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 })
      previousEndDate = startOfWeek(now, { weekStartsOn: 1 })
      break
    case 'month':
    default:
      startDate = startOfMonth(now)
      previousStartDate = startOfMonth(subMonths(now, 1))
      previousEndDate = startOfMonth(now)
      break
  }

  // Fetch current period sales
  const { data: currentSales } = await supabase
    .from('sales')
    .select(`
      *,
      product:products(id, name, category_id, category:categories(id, name))
    `)
    .eq('user_id', user?.id)
    .gte('sale_date', startDate.toISOString())

  // Fetch previous period sales for comparison
  const { data: previousSales } = await supabase
    .from('sales')
    .select('total_amount, profit')
    .eq('user_id', user?.id)
    .gte('sale_date', previousStartDate.toISOString())
    .lt('sale_date', previousEndDate.toISOString())

  // Fetch all sales for chart data (last 30 days)
  const thirtyDaysAgo = subDays(now, 30)
  const { data: chartSales } = await supabase
    .from('sales')
    .select('total_amount, profit, sale_date')
    .eq('user_id', user?.id)
    .gte('sale_date', thirtyDaysAgo.toISOString())
    .order('sale_date', { ascending: true })

  // Calculate current period stats
  const currentRevenue = currentSales?.reduce((sum, sale) => sum + Number(sale.total_amount), 0) || 0
  const currentProfit = currentSales?.reduce((sum, sale) => sum + Number(sale.profit), 0) || 0
  const currentSalesCount = currentSales?.length || 0

  // Calculate previous period stats
  const previousRevenue = previousSales?.reduce((sum, sale) => sum + Number(sale.total_amount), 0) || 0
  const previousProfit = previousSales?.reduce((sum, sale) => sum + Number(sale.profit), 0) || 0
  const previousSalesCount = previousSales?.length || 0

  // Calculate percentage changes
  const revenueChange = previousRevenue > 0 
    ? ((currentRevenue - previousRevenue) / previousRevenue * 100).toFixed(1) 
    : '0'
  const profitChange = previousProfit > 0 
    ? ((currentProfit - previousProfit) / previousProfit * 100).toFixed(1) 
    : '0'
  const salesCountChange = previousSalesCount > 0 
    ? ((currentSalesCount - previousSalesCount) / previousSalesCount * 100).toFixed(1) 
    : '0'

  // Calculate profit margin
  const profitMargin = currentRevenue > 0 
    ? ((currentProfit / currentRevenue) * 100).toFixed(1) 
    : '0'

  // Aggregate sales by category
  const categoryData: Record<string, { name: string; revenue: number; profit: number; count: number }> = {}
  currentSales?.forEach((sale) => {
    const categoryName = sale.product?.category?.name || 'Uncategorized'
    if (!categoryData[categoryName]) {
      categoryData[categoryName] = { name: categoryName, revenue: 0, profit: 0, count: 0 }
    }
    categoryData[categoryName].revenue += Number(sale.total_amount)
    categoryData[categoryName].profit += Number(sale.profit)
    categoryData[categoryName].count += sale.quantity
  })
  const categories = Object.values(categoryData).sort((a, b) => b.revenue - a.revenue)

  // Aggregate sales by product for top products
  const productData: Record<string, { 
    name: string
    category: string
    revenue: number
    profit: number
    quantity: number 
  }> = {}
  currentSales?.forEach((sale) => {
    const productId = sale.product?.id || 'unknown'
    const productName = sale.product?.name || 'Unknown Product'
    const categoryName = sale.product?.category?.name || 'Uncategorized'
    
    if (!productData[productId]) {
      productData[productId] = { 
        name: productName, 
        category: categoryName,
        revenue: 0, 
        profit: 0, 
        quantity: 0 
      }
    }
    productData[productId].revenue += Number(sale.total_amount)
    productData[productId].profit += Number(sale.profit)
    productData[productId].quantity += sale.quantity
  })
  const topProducts = Object.values(productData)
    .sort((a, b) => b.profit - a.profit)
    .slice(0, 10)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Reports</h1>
          <p className="text-muted-foreground">
            Analyze your sales performance and profitability
          </p>
        </div>
        <PeriodSelector currentPeriod={period} />
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Revenue
            </CardTitle>
            <DollarSign className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(currentRevenue)}</div>
            <p className="text-xs text-muted-foreground">
              <span className={Number(revenueChange) >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                {Number(revenueChange) >= 0 ? '+' : ''}{revenueChange}%
              </span>
              {' '}vs previous {period}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Profit
            </CardTitle>
            {currentProfit >= 0 ? (
              <TrendingUp className="size-4 text-emerald-600" />
            ) : (
              <TrendingDown className="size-4 text-rose-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${currentProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {formatCurrency(currentProfit)}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className={Number(profitChange) >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                {Number(profitChange) >= 0 ? '+' : ''}{profitChange}%
              </span>
              {' '}vs previous {period}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Sales Count
            </CardTitle>
            <ShoppingCart className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentSalesCount}</div>
            <p className="text-xs text-muted-foreground">
              <span className={Number(salesCountChange) >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                {Number(salesCountChange) >= 0 ? '+' : ''}{salesCountChange}%
              </span>
              {' '}vs previous {period}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Profit Margin
            </CardTitle>
            <Percent className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{profitMargin}%</div>
            <p className="text-xs text-muted-foreground">
              of revenue as profit
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profit Trend</CardTitle>
            <CardDescription>Daily profit over the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ProfitChart sales={chartSales || []} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sales by Category</CardTitle>
            <CardDescription>Revenue breakdown by product category</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryBreakdown categories={categories} />
          </CardContent>
        </Card>
      </div>

      {/* Top Products */}
      <Card>
        <CardHeader>
          <CardTitle>Top Products</CardTitle>
          <CardDescription>Best performing products by profit this {period}</CardDescription>
        </CardHeader>
        <CardContent>
          <TopProductsTable products={topProducts} />
        </CardContent>
      </Card>
    </div>
  )
}
