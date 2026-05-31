const STATUS_STYLES = {
    pending:          "bg-yellow-100 text-yellow-700",
    confirmed:        "bg-blue-100 text-blue-700",
    preparing:        "bg-purple-100 text-purple-700",
    ready:            "bg-indigo-100 text-indigo-700",
    out_for_delivery: "bg-cyan-100 text-cyan-700",
    delivered:        "bg-green-100 text-green-700",
    cancelled:        "bg-red-100 text-red-700",
  };
  
  const STATUS_LABELS = {
    pending:          "Pending",
    confirmed:        "Confirmed",
    preparing:        "Preparing",
    ready:            "Ready",
    out_for_delivery: "Out for Delivery",
    delivered:        "Delivered",
    cancelled:        "Cancelled",
  };
  
  export default function OrderStatusBadge({ status }) {
    return (
      <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLES[status] || "bg-gray-100 text-gray-600"}`}>
        {STATUS_LABELS[status] || status}
      </span>
    );
  }
  