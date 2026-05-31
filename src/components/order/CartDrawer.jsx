import { useNavigate } from "react-router-dom";
import { FiX, FiShoppingBag } from "react-icons/fi";
import useCart from "../../hooks/useCart";
import CartItem from "./CartItem";
import { formatCurrency } from "../../utils/formatCurrency";

export default function CartDrawer({ open, onClose }) {
  const { cartItems, totalPrice, totalItems, clearCart } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    onClose();
    navigate("/checkout");
  };

  return (
    <>
      {/* Overlay */}
      {open && (
        <div className="fixed inset-0 bg-black/30 z-40 backdrop-blur-sm" onClick={onClose} />
      )}

      {/* Drawer */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <FiShoppingBag className="text-orange-500" size={18} />
            <h2 className="font-semibold text-gray-800">Your Cart</h2>
            {totalItems > 0 && (
              <span className="bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{totalItems}</span>
            )}
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <FiX size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-2">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <FiShoppingBag size={40} className="mb-3 opacity-30" />
              <p className="text-sm font-medium">Your cart is empty</p>
              <p className="text-xs mt-1">Add some delicious items!</p>
            </div>
          ) : (
            cartItems.map((item) => <CartItem key={item._id} item={item} />)
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="px-5 py-4 border-t border-gray-100">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Subtotal ({totalItems} items)</span>
              <span className="font-semibold text-gray-800">{formatCurrency(totalPrice)}</span>
            </div>
            <p className="text-xs text-gray-400 mb-4">Delivery charges calculated at checkout</p>
            <button
              onClick={handleCheckout}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-xl transition text-sm"
            >
              Proceed to Checkout
            </button>
            <button
              onClick={clearCart}
              className="w-full mt-2 text-sm text-gray-400 hover:text-red-500 transition"
            >
              Clear cart
            </button>
          </div>
        )}
      </div>
    </>
  );
}
