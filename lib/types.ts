export interface Category {
  id: string
  name: string
  description: string | null
  created_at: string
}

export interface Product {
  id: string
  name: string
  category_id: string | null
  buying_price: number
  selling_price: number
  stock_quantity: number
  low_stock_threshold: number
  sku: string | null
  description: string | null
  user_id: string
  created_at: string
  updated_at: string
  category?: Category
}

export interface Sale {
  id: string
  product_id: string
  quantity: number
  unit_selling_price: number
  unit_buying_price: number
  total_amount: number
  profit: number
  notes: string | null
  user_id: string
  sale_date: string
  created_at: string
  product?: Product
}

export interface Profile {
  id: string
  full_name: string | null
  shop_name: string | null
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  totalProducts: number
  totalSales: number
  totalRevenue: number
  totalProfit: number
  lowStockCount: number
}

export interface SaleWithProduct extends Sale {
  product: Product & { category: Category | null }
}

export interface ProductWithCategory extends Product {
  category: Category | null
}
