import { Link } from "react-router-dom";
import OrderStatusBadge from "../order/OrderStatusBadge";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

export default function RecentOrders({ orders = [] }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <h3 className="font-semibold text-gray-700 text-sm">Recent Orders</h3>
        <Link to="/dashboard/orders" className="text-xs text-orange-500 hover:underline">View all</Link>
      </div>
      {orders.length === 0 ? (
        <div className="py-10 text-center text-gray-300 text-sm">No orders yet</div>
      ) : (
        <div className="divide-y divide-gray-50">
          {orders.map((order) => (
            <div key={order._id} className="flex items-center justify-between px-5 py-3">
              <div>
                <p className="text-sm font-medium text-gray-700">{order.orderNumber}</p>
                <p className="text-xs text-gray-400">
                  {order.user?.name} · {formatDate(order.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-gray-700">
                  {formatCurrency(order.finalAmount)}
                </span>
                <OrderStatusBadge status={order.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
