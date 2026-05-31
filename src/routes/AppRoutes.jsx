import { createBrowserRouter } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import AuthLayout from "../layouts/AuthLayout";
import PrivateRoute from "./PrivateRoute";
import AdminRoute from "./AdminRoute";

// Public pages
import Home from "../pages/public/Home";
import Menu from "../pages/public/Menu";
import MenuItemDetail from "../pages/public/MenuItemDetail";
import BookTable from "../pages/public/BookTable";
import About from "../pages/public/About";
import Contact from "../pages/public/Contact";

// Auth pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

// Customer pages
import Profile from "../pages/customer/Profile";
import MyBookings from "../pages/customer/MyBookings";
import MyOrders from "../pages/customer/MyOrders";
import Checkout from "../pages/customer/Checkout";

// Admin pages
import Dashboard from "../pages/admin/Dashboard";
import ManageMenu from "../pages/admin/ManageMenu";
import ManageCategories from "../pages/admin/ManageCategories";
import ManageBookings from "../pages/admin/ManageBookings";
import ManageOrders from "../pages/admin/ManageOrders";
import ManageInventory from "../pages/admin/ManageInventory";
import ManageUsers from "../pages/admin/ManageUsers";
import ManageTestimonials from "../pages/admin/ManageTestimonials";
import NotFound from "../pages/NotFound";

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "menu", element: <Menu /> },
      { path: "menu/:id", element: <MenuItemDetail /> },
      { path: "book-table", element: <PrivateRoute><BookTable /></PrivateRoute> },
      { path: "about", element: <About /> },
      { path: "contact", element: <Contact /> },
      { path: "profile", element: <PrivateRoute><Profile /></PrivateRoute> },
      { path: "my-bookings", element: <PrivateRoute><MyBookings /></PrivateRoute> },
      { path: "my-orders", element: <PrivateRoute><MyOrders /></PrivateRoute> },
      { path: "checkout", element: <PrivateRoute><Checkout /></PrivateRoute> },
    ],
  },
  {
    path: "/",
    element: <AuthLayout />,
    children: [
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
    ],
  },
  {
    path: "/dashboard",
    element: <AdminRoute><DashboardLayout /></AdminRoute>,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "menu", element: <ManageMenu /> },
      { path: "categories", element: <ManageCategories /> },
      { path: "bookings", element: <ManageBookings /> },
      { path: "orders", element: <ManageOrders /> },
      { path: "inventory", element: <ManageInventory /> },
      { path: "users", element: <ManageUsers /> },
      { path: "testimonials", element: <ManageTestimonials /> },
    ],
  },
  { path: "*", element: <NotFound /> },
]);

export default router;
