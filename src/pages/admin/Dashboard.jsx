import { useQueries } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { FiShoppingBag, FiCalendar, FiUsers, FiDollarSign } from "react-icons/fi";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import StatCard from "../../components/dashboard/StatCard";
import RevenueChart from "../../components/dashboard/RevenueChart";
import OrdersChart from "../../components/dashboard/OrdersChart";
import BookingsChart from "../../components/dashboard/BookingsChart";
import LowStockAlert from "../../components/dashboard/LowStockAlert";
import RecentOrders from "../../components/dashboard/RecentOrders";
import { StatCardSkeleton } from "../../components/shared/Loader";
import { formatCurrency } from "../../utils/formatCurrency";

export default function Dashboard() {
  const axiosSecure = useAxiosSecure();

  const results = useQueries({
    queries: [
      { queryKey: ["orderStats"],   queryFn: () => axiosSecure.get("/orders/stats").then((r) => r.data.data) },
      { queryKey: ["bookingStats"], queryFn: () => axiosSecure.get("/bookings/stats").then((r) => r.data.data) },
      { queryKey: ["lowStock"],     queryFn: () => axiosSecure.get("/inventory/low-stock").then((r) => r.data.data) },
      { queryKey: ["recentOrders"], queryFn: () => axiosSecure.get("/orders", { params: { limit: 5 } }).then((r) => r.data.data) },
      { queryKey: ["allUsers"],     queryFn: () => axiosSecure.get("/users").then((r) => r.data.data) },
    ],
  });

  const [orderStats, bookingStats, lowStock, recentOrders, users] = results;
  const statsLoading = orderStats.isLoading || bookingStats.isLoading;
  const stats  = orderStats.data;
  const bStats = bookingStats.data;

  return (
    <>
      <Helmet><title>Dashboard — DineFlow Admin</title></Helmet>

      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-sm text-gray-400 mt-0.5">Welcome back — here's what's happening.</p>
      </div>

      {/* Low stock alert */}
      {lowStock.data?.length > 0 && (
        <div className="mb-6"><LowStockAlert items={lowStock.data} /></div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Total Revenue"  value={stats ? formatCurrency(stats.totalRevenue) : "৳0"} icon={FiDollarSign} color="orange" sub="Excl. cancelled" />
            <StatCard label="Total Orders"   value={stats?.totalOrders ?? 0}   icon={FiShoppingBag} color="blue" />
            <StatCard label="Total Bookings" value={bStats?.total ?? 0}         icon={FiCalendar}    color="green" sub={bStats?.pending ? `${bStats.pending} pending` : null} />
            <StatCard label="Total Users"    value={users.data?.length ?? 0}    icon={FiUsers}       color="purple" />
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2">
          <RevenueChart data={stats?.revenueByDay || []} />
        </div>
        <OrdersChart data={stats?.byStatus || []} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <BookingsChart data={bStats?.byDay || []} />
        <div className="lg:col-span-2">
          <RecentOrders orders={recentOrders.data || []} />
        </div>
      </div>
    </>
  );
}
