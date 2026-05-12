import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ProductsTable } from '@/components/products/products-table'
import { AddProductDialog } from '@/components/products/add-product-dialog'

export default async function ProductsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase
      .from('products')
      .select(`
        *,
        category:categories(id, name)
      `)
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false }),
    supabase.from('categories').select('*').order('name'),
  ])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Products</h1>
          <p className="text-muted-foreground">
            Manage your product inventory, prices, and stock levels
          </p>
        </div>
        <AddProductDialog categories={categories || []} />
      </div>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory</CardTitle>
          <CardDescription>
            {products?.length || 0} product{products?.length !== 1 ? 's' : ''} in your inventory
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProductsTable products={products || []} categories={categories || []} />
        </CardContent>
      </Card>
    </div>
  )
}
