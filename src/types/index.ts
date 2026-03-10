export type UserRole = 'admin' | 'manager' | 'staff'

export interface Profile {
  id: string
  full_name: string
  email: string
  role: UserRole
  created_at: string
}

export interface Category {
  id: string
  name: string
  description: string | null
  created_at: string
  product_count?: number
}

export interface Supplier {
  id: string
  name: string
  email: string | null
  phone: string | null
  address: string | null
  contact_person: string | null
  notes: string | null
  created_at: string
}

export interface Product {
  id: string
  sku: string
  name: string
  description: string | null
  category_id: string | null
  supplier_id: string | null
  unit_price: number
  quantity: number
  reorder_level: number
  location_in_warehouse: string | null
  unit_type: string | null
  status: 'active' | 'inactive'
  image_url: string | null
  created_at: string
  category?: Category
  supplier?: Supplier
}

export interface InventoryTransaction {
  id: string
  product_id: string
  type: 'stock_in' | 'stock_out' | 'adjustment'
  quantity: number
  note: string | null
  created_by: string | null
  created_at: string
  product?: Product
  profile?: Profile
}

export interface PurchaseOrder {
  id: string
  po_number: string
  supplier_id: string | null
  order_date: string
  expected_date: string | null
  status: 'pending' | 'received' | 'cancelled'
  total_amount: number
  notes: string | null
  created_at: string
  supplier?: Supplier
  items?: PurchaseOrderItem[]
}

export interface PurchaseOrderItem {
  id: string
  purchase_order_id: string
  product_id: string
  quantity: number
  unit_price: number
  subtotal: number
  product?: Product
}

export interface DashboardStats {
  totalProducts: number
  totalStock: number
  lowStockCount: number
  outOfStockCount: number
  totalSuppliers: number
  stockInThisMonth: number
  stockOutThisMonth: number
}

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
}