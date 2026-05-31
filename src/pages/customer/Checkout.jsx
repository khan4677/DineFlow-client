import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { FiShoppingBag } from "react-icons/fi";
import useCart from "../../hooks/useCart";
import useAuth from "../../hooks/useAuth";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import CartItem from "../../components/order/CartItem";
import { formatCurrency } from "../../utils/formatCurrency";

const PAYMENT_METHODS = [
  { value: "cash", label: "Cash on Delivery" },
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "card", label: "Card" },
];

export default function Checkout() {
  const { cartItems, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const navigate = useNavigate();
  const [orderType, setOrderType] = useState("delivery");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { deliveryAddress: "", note: "" },
  });

  const deliveryCharge = orderType === "delivery" ? 60 : 0;
  const finalAmount = totalPrice + deliveryCharge;

  const onSubmit = async (data) => {
    if (cartItems.length === 0) return toast.error("Your cart is empty");
    setLoading(true);
    try {
      const items = cartItems.map((i) => ({
        menuItem: i._id,
        name: i.name,
        price: i.discountedPrice || i.price,
        quantity: i.quantity,
        subtotal: (i.discountedPrice || i.price) * i.quantity,
      }));

      await axiosSecure.post("/orders", {
        items,
        orderType,
        deliveryAddress: orderType === "delivery" ? data.deliveryAddress : null,
        paymentMethod,
        note: data.note,
        discount: 0,
      });

      clearCart();
      toast.success("Order placed successfully!");
      navigate("/my-orders");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-gray-400">
        <FiShoppingBag size={48} className="mb-4 opacity-30" />
        <p className="font-medium text-lg">Your cart is empty</p>
        <button onClick={() => navigate("/menu")} className="mt-4 text-orange-500 text-sm hover:underline">Browse Menu</button>
      </div>
    );
  }

  return (
    <>
      <Helmet><title>Checkout — DineFlow</title></Helmet>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-2 space-y-6">

            {/* Order type */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <h2 className="font-semibold text-gray-700 mb-3">Order Type</h2>
              <div className="flex gap-3">
                {["delivery", "pickup"].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOrderType(type)}
                    className={`flex-1 py-2 rounded-xl border text-sm font-medium transition capitalize ${
                      orderType === type
                        ? "border-orange-500 bg-orange-50 text-orange-500"
                        : "border-gray-200 text-gray-500 hover:border-orange-300"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Delivery address */}
            {orderType === "delivery" && (
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h2 className="font-semibold text-gray-700 mb-3">Delivery Address</h2>
                <textarea
                  {...register("deliveryAddress", { required: "Address is required for delivery" })}
                  rows={3}
                  placeholder="House no, road, area, city..."
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                />
                {errors.deliveryAddress && (
                  <p className="text-red-500 text-xs mt-1">{errors.deliveryAddress.message}</p>
                )}
              </div>
            )}

            {/* Payment */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <h2 className="font-semibold text-gray-700 mb-3">Payment Method</h2>
              <div className="grid grid-cols-2 gap-2">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setPaymentMethod(m.value)}
                    className={`py-2 rounded-xl border text-sm font-medium transition ${
                      paymentMethod === m.value
                        ? "border-orange-500 bg-orange-50 text-orange-500"
                        : "border-gray-200 text-gray-500 hover:border-orange-300"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Note */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <h2 className="font-semibold text-gray-700 mb-3">Special Note <span className="text-gray-400 font-normal text-xs">(optional)</span></h2>
              <textarea
                {...register("note")}
                rows={2}
                placeholder="Any special instructions..."
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition text-sm"
            >
              {loading ? "Placing Order..." : `Place Order — ${formatCurrency(finalAmount)}`}
            </button>
          </form>

          {/* Right — Order Summary */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm h-fit">
            <h2 className="font-semibold text-gray-700 mb-4">Order Summary</h2>
            <div className="divide-y divide-gray-100">
              {cartItems.map((item) => <CartItem key={item._id} item={item} />)}
            </div>
            <div className="mt-4 space-y-2 text-sm text-gray-600 border-t border-gray-100 pt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(totalPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>{orderType === "delivery" ? formatCurrency(deliveryCharge) : "Free"}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-800 text-base pt-2 border-t border-gray-100">
                <span>Total</span>
                <span className="text-orange-500">{formatCurrency(finalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
