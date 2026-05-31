import { FiTrash2, FiPlus, FiMinus } from "react-icons/fi";
import useCart from "../../hooks/useCart";
import { formatCurrency } from "../../utils/formatCurrency";

export default function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart();

  return (
    <div className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
      <img src={item.imageURL} alt={item.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
        <p className="text-orange-500 text-sm font-semibold mt-0.5">
          {formatCurrency((item.discountedPrice || item.price) * item.quantity)}
        </p>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          onClick={() => updateQuantity(item._id, item.quantity - 1)}
          className="w-6 h-6 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-orange-400 hover:text-orange-500 transition"
        >
          <FiMinus size={10} />
        </button>
        <span className="text-sm font-medium w-5 text-center">{item.quantity}</span>
        <button
          onClick={() => updateQuantity(item._id, item.quantity + 1)}
          className="w-6 h-6 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-orange-400 hover:text-orange-500 transition"
        >
          <FiPlus size={10} />
        </button>
        <button
          onClick={() => removeFromCart(item._id)}
          className="w-6 h-6 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 transition ml-1"
        >
          <FiTrash2 size={12} />
        </button>
      </div>
    </div>
  );
}
