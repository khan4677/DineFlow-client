import { Link } from "react-router-dom";
import { FiPackage, FiChevronRight } from "react-icons/fi";
import OrderStatusBadge from "./OrderStatusBadge";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

export default function OrderCard({ order }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <FiPackage className="text-orange-400" size={16} />
          <span className="text-sm font-semibold text-gray-700">{order.orderNumber}</span>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="text-xs text-gray-400 mb-3">{formatDate(order.createdAt)}</div>

      <div className="space-y-1 mb-4">
        {order.items.slice(0, 3).map((item, i) => (
          <div key={i} className="flex justify-between text-sm text-gray-600">
            <span className="truncate max-w-[200px]">{item.name} × {item.quantity}</span>
            <span>{formatCurrency(item.subtotal)}</span>
          </div>
        ))}
        {order.items.length > 3 && (
          <p className="text-xs text-gray-400">+{order.items.length - 3} more items</p>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div>
          <span className="text-xs text-gray-400 capitalize">{order.orderType} · {order.paymentMethod}</span>
          <p className="text-sm font-bold text-orange-500">{formatCurrency(order.finalAmount)}</p>
        </div>
        <Link
          to={`/my-orders`}
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-orange-500 transition"
        >
          Details <FiChevronRight size={12} />
        </Link>
      </div>
    </div>
  );
}
