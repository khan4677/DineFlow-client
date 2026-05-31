import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { FiPackage } from "react-icons/fi";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import OrderCard from "../../components/order/OrderCard";
import Loader from "../../components/shared/Loader";

export default function MyOrders() {
  const axiosSecure = useAxiosSecure();

  const { data: orders, isLoading } = useQuery({
    queryKey: ["myOrders"],
    queryFn: () => axiosSecure.get("/orders/my").then((r) => r.data.data),
  });

  return (
    <>
      <Helmet><title>My Orders — DineFlow</title></Helmet>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">My Orders</h1>

        {isLoading ? (
          <Loader />
        ) : orders?.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <FiPackage size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-medium text-lg mb-1">No orders yet</p>
            <p className="text-sm mb-4">Place your first order to see it here</p>
            <Link to="/menu" className="text-orange-500 text-sm hover:underline">Browse Menu</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {orders.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
