import { Link } from "react-router-dom";
import { MdWarning } from "react-icons/md";

export default function LowStockAlert({ items = [] }) {
  if (!items.length) return null;

  return (
    <div className="bg-red-50 border border-red-100 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <MdWarning className="text-red-500" size={18} />
        <h3 className="font-semibold text-red-600 text-sm">
          Low Stock Alert ({items.length} item{items.length > 1 ? "s" : ""})
        </h3>
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item._id} className="flex items-center justify-between text-sm">
            <span className="text-gray-700">{item.name}</span>
            <span className="text-red-500 font-medium">
              {item.currentStock} {item.unit} left
              <span className="text-gray-400 font-normal ml-1">(min: {item.minimumStock})</span>
            </span>
          </div>
        ))}
      </div>
      <Link
        to="/dashboard/inventory"
        className="inline-block mt-3 text-xs text-red-500 hover:underline font-medium"
      >
        Manage Inventory →
      </Link>
    </div>
  );
}
