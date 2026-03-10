import { useEffect, useState } from "react";
import {
  Package,
  Layers,
  AlertTriangle,
  XCircle,
  Truck,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import DashboardCard from "@/components/dashboard/DashboardCard";
import StockMovementChart from "@/components/dashboard/StockMovementChart";
import LowStockTable from "@/components/dashboard/LowStockTable";
import RecentTransactions from "@/components/dashboard/RecentTransactions";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import type { DashboardStats, Product, InventoryTransaction } from "@/types";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<
    InventoryTransaction[]
  >([]);
  const [chartData, setChartData] = useState<
    { month: string; stock_in: number; stock_out: number }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      const now = new Date();
      const monthStart = startOfMonth(now).toISOString();
      const monthEnd = endOfMonth(now).toISOString();

      const [
        { count: totalProducts },
        { data: stockData },
        ,
        { count: outOfStock },
        { count: totalSuppliers },
        { data: txThisMonth },
        { data: recentTx },
      ] = await Promise.all([
        supabase
          .from("products")
          .select("*", { count: "exact", head: true })
          .eq("status", "active"),
        supabase.from("products").select("quantity"),
        supabase
          .from("products")
          .select("*, category:categories(name), supplier:suppliers(name)")
          .filter("quantity", "lte", supabase.rpc as unknown as string)
          .limit(10),
        supabase
          .from("products")
          .select("*", { count: "exact", head: true })
          .eq("quantity", 0),
        supabase.from("suppliers").select("*", { count: "exact", head: true }),
        supabase
          .from("inventory_transactions")
          .select("type, quantity")
          .gte("created_at", monthStart)
          .lte("created_at", monthEnd),
        supabase
          .from("inventory_transactions")
          .select("*, product:products(name, sku)")
          .order("created_at", { ascending: false })
          .limit(10),
      ]);

      // Get low stock with JS filter
      const { data: allProducts } = await supabase
        .from("products")
        .select("*, category:categories(name), supplier:suppliers(name)");
      const lowStockFiltered = (allProducts || []).filter(
        (p) => p.quantity <= p.reorder_level,
      );

      const totalStock = (stockData || []).reduce((s, p) => s + p.quantity, 0);
      const stockInMonth = (txThisMonth || [])
        .filter((t) => t.type === "stock_in")
        .reduce((s, t) => s + t.quantity, 0);
      const stockOutMonth = (txThisMonth || [])
        .filter((t) => t.type === "stock_out")
        .reduce((s, t) => s + t.quantity, 0);

      setStats({
        totalProducts: totalProducts || 0,
        totalStock,
        lowStockCount: lowStockFiltered.length,
        outOfStockCount: outOfStock || 0,
        totalSuppliers: totalSuppliers || 0,
        stockInThisMonth: stockInMonth,
        stockOutThisMonth: stockOutMonth,
      });
      setLowStockProducts(lowStockFiltered as Product[]);
      setRecentTransactions((recentTx || []) as InventoryTransaction[]);

      // Chart: last 6 months
      const months = Array.from({ length: 6 }, (_, i) => subMonths(now, 5 - i));
      const chartRows = await Promise.all(
        months.map(async (m) => {
          const start = startOfMonth(m).toISOString();
          const end = endOfMonth(m).toISOString();
          const { data } = await supabase
            .from("inventory_transactions")
            .select("type, quantity")
            .gte("created_at", start)
            .lte("created_at", end);
          return {
            month: format(m, "MMM"),
            stock_in: (data || [])
              .filter((t) => t.type === "stock_in")
              .reduce((s, t) => s + t.quantity, 0),
            stock_out: (data || [])
              .filter((t) => t.type === "stock_out")
              .reduce((s, t) => s + t.quantity, 0),
          };
        }),
      );
      setChartData(chartRows);
      setLoading(false);
    };
    fetchAll();
  }, []);

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-surface-400 mt-0.5">
          Warehouse overview and analytics
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Total Products"
          value={stats?.totalProducts || 0}
          icon={<Package size={18} />}
          color="purple"
        />
        <DashboardCard
          title="Total Stock"
          value={stats?.totalStock || 0}
          icon={<Layers size={18} />}
          color="blue"
        />
        <DashboardCard
          title="Low Stock Items"
          value={stats?.lowStockCount || 0}
          icon={<AlertTriangle size={18} />}
          color="amber"
        />
        <DashboardCard
          title="Out of Stock"
          value={stats?.outOfStockCount || 0}
          icon={<XCircle size={18} />}
          color="red"
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <DashboardCard
          title="Total Suppliers"
          value={stats?.totalSuppliers || 0}
          icon={<Truck size={18} />}
          color="emerald"
        />
        <DashboardCard
          title="Stock In (Month)"
          value={stats?.stockInThisMonth || 0}
          icon={<TrendingDown size={18} />}
          color="emerald"
        />
        <DashboardCard
          title="Stock Out (Month)"
          value={stats?.stockOutThisMonth || 0}
          icon={<TrendingUp size={18} />}
          color="red"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <StockMovementChart data={chartData} />
        <LowStockTable products={lowStockProducts} />
      </div>

      {/* Recent Transactions */}
      <RecentTransactions transactions={recentTransactions} />
    </div>
  );
};

export default Dashboard;
