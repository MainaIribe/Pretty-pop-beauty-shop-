'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { format, parseISO, startOfDay } from 'date-fns'

interface Sale {
  total_amount: number
  profit: number
  sale_date: string
}

interface ProfitChartProps {
  sales: Sale[]
}

export function ProfitChart({ sales }: ProfitChartProps) {
  // Aggregate sales by day
  const dailyData: Record<string, { date: string; revenue: number; profit: number }> = {}
  
  sales.forEach((sale) => {
    const day = format(startOfDay(parseISO(sale.sale_date)), 'yyyy-MM-dd')
    if (!dailyData[day]) {
      dailyData[day] = { date: day, revenue: 0, profit: 0 }
    }
    dailyData[day].revenue += Number(sale.total_amount)
    dailyData[day].profit += Number(sale.profit)
  })

  const chartData = Object.values(dailyData)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((item) => ({
      ...item,
      displayDate: format(parseISO(item.date), 'MMM d'),
    }))

  if (chartData.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-muted-foreground">
        No sales data available for this period
      </div>
    )
  }

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis
            dataKey="displayDate"
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
          />
          <YAxis
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
            tickFormatter={(value) => `$${value}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
            }}
            formatter={(value: number) => [`$${value.toFixed(2)}`, '']}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            dot={false}
            name="Revenue"
          />
          <Line
            type="monotone"
            dataKey="profit"
            stroke="#10b981"
            strokeWidth={2}
            dot={false}
            name="Profit"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
