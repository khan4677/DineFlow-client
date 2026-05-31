import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { FiChevronDown, FiChevronUp, FiPackage } from "react-icons/fi";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import OrderStatusBadge from "../../components/order/OrderStatusBadge";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

const STATUS_OPTIONS = ["all", "pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered", "cancelled"];

// The pipeline: what button(s) to show for each current status
const NEXT_ACTIONS = {
  pending:          [{ label: "Confirm",      value: "confirmed",        style: "bg-blue-500 hover:bg-blue-600" },
                     { label: "Cancel",       value: "cancelled",        style: "bg-red-500 hover:bg-red-600" }],
  confirmed:        [{ label: "Preparing",    value: "preparing",        style: "bg-purple-500 hover:bg-purple-600" }],
  preparing:        [{ label: "Ready",        value: "ready",            style: "bg-indigo-500 hover:bg-indigo-600" }],
  ready:            [{ label: "Out for Del.", value: "out_for_delivery", style: "bg-cyan-500 hover:bg-cyan-600" },
                     { label: "Delivered",    value: "delivered",        style: "bg-green-500 hover:bg-green-600" }],
  out_for_delivery: [{ label: "Delivered",    value: "delivered",        style: "bg-green-500 hover:bg-green-600" }],
  delivered:        [],
  cancelled:        [],
};

function OrderRow({ order, onUpdateStatus }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between px-5 py-4 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <FiPackage className="text-orange-400 flex-shrink-0" size={16} />
          <div className="min-w-0">
            <p className="font-semibold text-gray-800 text-sm">{order.orderNumber}</p>
            <p className="text-xs text-gray-400">
              {order.user?.name} · {formatDate(order.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <OrderStatusBadge status={order.status} />
          <span className="text-sm font-bold text-gray-700">{formatCurrency(order.finalAmount)}</span>
          <span className="text-xs text-gray-400 capitalize">{order.orderType} · {order.paymentMethod}</span>

          {/* Pipeline action buttons */}
          <div className="flex gap-1.5">
            {NEXT_ACTIONS[order.status]?.map((action) => (
              <button
                key={action.value}
                onClick={() => onUpdateStatus(order._id, action.value)}
                className={`${action.style} text-white text-xs font-semibold px-3 py-1.5 rounded-xl transition`}
              >
                {action.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            {expanded ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
          </button>
        </div>
      </div>

      {/* Expanded items */}
      {expanded && (
        <div className="border-t border-gray-100 px-5 py-4 bg-gray-50">
          <div className="space-y-2 mb-3">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm text-gray-600">
                <span>{item.name} × {item.quantity}</span>
                <span className="font-medium">{formatCurrency(item.subtotal)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-200 pt-2 flex justify-between text-sm font-semibold text-gray-700">
            <span>Total</span>
            <span className="text-orange-500">{formatCurrency(order.finalAmount)}</span>
          </div>
          {order.deliveryAddress && (
            <p className="text-xs text-gray-400 mt-2">
              Delivery: {order.deliveryAddress}
            </p>
          )}
          {order.note && (
            <p className="text-xs text-gray-400 mt-1">Note: {order.note}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function ManageOrders() {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["adminOrders", statusFilter, page],
    queryFn: () =>
      axiosSecure.get("/orders", {
        params: {
          status: statusFilter === "all" ? "" : statusFilter,
          page,
          limit: 10,
        },
      }).then((r) => r.data),
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }) => axiosSecure.patch(`/orders/${id}/status`, { status }),
    onSuccess: () => {
      toast.success("Order status updated");
      queryClient.invalidateQueries(["adminOrders"]);
      queryClient.invalidateQueries(["orderStats"]);
    },
    onError: () => toast.error("Update failed"),
  });

  const handleUpdateStatus = (id, status) => updateStatus({ id, status });

  return (
    <>
      <Helmet><title>Orders — DineFlow Admin</title></Helmet>

      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">Orders</h1>
        <p className="text-sm text-gray-400 mt-0.5">Track and manage all customer orders</p>
      </div>

      {/* Status filter */}
      <div className="flex gap-1.5 flex-wrap mb-5">
        {STATUS_OPTIONS.map((s) => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition capitalize border ${
              statusFilter === s
                ? "bg-orange-500 text-white border-orange-500"
                : "bg-white text-gray-500 border-gray-200 hover:border-orange-300"
            }`}
          >
            {s.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-gray-400 text-sm">Loading...</div>
      ) : data?.data?.length === 0 ? (
        <div className="text-center py-20 text-gray-400 text-sm">No orders found</div>
      ) : (
        <div className="space-y-3">
          {data?.data?.map((order) => (
            <OrderRow
              key={order._id}
              order={order}
              onUpdateStatus={handleUpdateStatus}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {data?.pagination?.pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: data.pagination.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-full text-sm font-medium transition ${
                p === page ? "bg-orange-500 text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-orange-400"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
