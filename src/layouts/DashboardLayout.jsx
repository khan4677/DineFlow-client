import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  MdDashboard, MdRestaurantMenu, MdCategory, MdTableBar,
  MdInventory, MdPeople, MdRateReview,
} from "react-icons/md";
import { FiShoppingBag, FiCalendar, FiMenu, FiX, FiLogOut } from "react-icons/fi";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth";

const NAV_ITEMS = [
  { to: "/dashboard",              label: "Dashboard",    icon: MdDashboard,       end: true },
  { to: "/dashboard/menu",         label: "Menu Items",   icon: MdRestaurantMenu },
  { to: "/dashboard/categories",   label: "Categories",   icon: MdCategory },
  { to: "/dashboard/orders",       label: "Orders",       icon: FiShoppingBag },
  { to: "/dashboard/bookings",     label: "Bookings",     icon: FiCalendar },
  { to: "/dashboard/inventory",    label: "Inventory",    icon: MdInventory },
  { to: "/dashboard/users",        label: "Users",        icon: MdPeople },
  { to: "/dashboard/testimonials", label: "Testimonials", icon: MdRateReview },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    localStorage.removeItem("token");
    toast.success("Logged out");
    navigate("/");
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-700">
        <span className="text-xl font-bold text-orange-400">Dine</span>
        <span className="text-xl font-bold text-white">Flow</span>
        <span className="ml-2 text-xs text-gray-400 bg-gray-700 px-2 py-0.5 rounded-full">Admin</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? "bg-orange-500 text-white"
                  : "text-gray-400 hover:bg-gray-700 hover:text-white"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      <div className="px-4 py-4 border-t border-gray-700">
        <div className="flex items-center gap-2 mb-3">
          <img
            src={user?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.displayName || "A")}&background=f97316&color=fff`}
            alt="avatar"
            className="w-8 h-8 rounded-full object-cover border border-gray-600"
          />
          <div className="min-w-0">
            <p className="text-white text-xs font-medium truncate">{user?.displayName || "Admin"}</p>
            <p className="text-gray-400 text-xs truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm transition w-full"
        >
          <FiLogOut size={15} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-gray-900 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-56 bg-gray-900 flex flex-col z-50">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
          <button
            className="md:hidden text-gray-500 hover:text-gray-700"
            onClick={() => setSidebarOpen(true)}
          >
            <FiMenu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <NavLink
              to="/"
              className="text-xs text-gray-400 hover:text-orange-500 transition"
            >
              ← Back to site
            </NavLink>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
