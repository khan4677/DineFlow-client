import { Link } from "react-router-dom";
import { FiShoppingCart } from "react-icons/fi";
import { FaStar } from "react-icons/fa";
import { HiOutlineFire } from "react-icons/hi";
import { MdOutlineLocalDining } from "react-icons/md";
import useCart from "../../hooks/useCart";
import toast from "react-hot-toast";
import { formatCurrency } from "../../utils/formatCurrency";

export default function MenuCard({ item }) {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(item);
    toast.success(`${item.name} added to cart`);
  };

  const displayPrice = item.discountedPrice || item.price;

  return (
    <Link to={`/menu/${item._id}`} className="group bg-white rounded-2xl shadow-sm hover:shadow-md transition overflow-hidden border border-gray-100 flex flex-col">
      {/* Image */}
      <div className="relative overflow-hidden h-48">
        <img
          src={item.imageURL}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        {item.discountedPrice && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
            Sale
          </span>
        )}
        <div className="absolute top-2 right-2 flex flex-col gap-1">
          {item.isSpicy && (
            <span className="bg-orange-500 text-white rounded-full p-1" title="Spicy">
              <HiOutlineFire size={12} />
            </span>
          )}
          {item.isVegetarian && (
            <span className="bg-green-500 text-white rounded-full p-1" title="Vegetarian">
              <MdOutlineLocalDining size={12} />
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-orange-500 font-medium mb-1">{item.category?.name}</p>
        <h3 className="font-semibold text-gray-800 text-sm mb-1 line-clamp-1">{item.name}</h3>
        <p className="text-gray-400 text-xs line-clamp-2 mb-3 flex-1">{item.description}</p>

        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="text-orange-500 font-bold text-sm">{formatCurrency(displayPrice)}</span>
            {item.discountedPrice && (
              <span className="text-gray-400 text-xs line-through ml-1">{formatCurrency(item.price)}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {item.ratings.count > 0 && (
              <span className="flex items-center gap-0.5 text-xs text-gray-500">
                <FaStar className="text-yellow-400" size={10} />
                {item.ratings.average.toFixed(1)}
              </span>
            )}
            <button
              onClick={handleAddToCart}
              className="bg-orange-500 hover:bg-orange-600 text-white p-1.5 rounded-lg transition"
            >
              <FiShoppingCart size={14} />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
