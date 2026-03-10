import { Routes, Route, Navigate } from 'react-router-dom'
import { useToast } from '@/hooks/useToast'
import Toast from '@/components/ui/Toast'
import MainLayout from '@/components/layout/MainLayout'
import ProtectedRoute from '@/routes/ProtectedRoute'

import Login from '@/pages/auth/Login'
import Dashboard from '@/pages/dashboard/Dashboard'
import Products from '@/pages/products/Products'
import ProductDetails from '@/pages/products/ProductDetails'
import ProductFormPage from '@/pages/products/ProductFormPage'
import Categories from '@/pages/categories/Categories'
import Suppliers from '@/pages/suppliers/Suppliers'
import SupplierDetails from '@/pages/suppliers/SupplierDetails'
import Transactions from '@/pages/transactions/Transactions'
import PurchaseOrders from '@/pages/purchase-orders/PurchaseOrders'
import PurchaseOrderDetails from '@/pages/purchase-orders/PurchaseOrderDetails'
import Reports from '@/pages/reports/Reports'
import Profile from '@/pages/profile/Profile'
import NotFound from '@/pages/NotFound'

// eslint-disable-next-line react-refresh/only-export-components, @typescript-eslint/no-unused-vars
export const ToastContext = { addToast: (_type: string, _msg: string) => {} }

import { createContext, useContext } from 'react'
import type { ToastMessage } from '@/types'

interface ToastCtx {
  addToast: (type: ToastMessage['type'], message: string) => void
}
// eslint-disable-next-line react-refresh/only-export-components
export const AppToastContext = createContext<ToastCtx>({ addToast: () => {} })
// eslint-disable-next-line react-refresh/only-export-components
export const useAppToast = () => useContext(AppToastContext)

function App() {
  const { toasts, addToast, removeToast } = useToast()

  return (
    <AppToastContext.Provider value={{ addToast }}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/new" element={<ProductFormPage />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/products/:id/edit" element={<ProductFormPage />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/suppliers/:id" element={<SupplierDetails />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/purchase-orders" element={<PurchaseOrders />} />
          <Route path="/purchase-orders/:id" element={<PurchaseOrderDetails />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toast toasts={toasts} onRemove={removeToast} />
    </AppToastContext.Provider>
  )
}

export default App