import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { FaStar } from "react-icons/fa";
import { FiShoppingCart, FiClock, FiArrowLeft } from "react-icons/fi";
import { HiOutlineFire } from "react-icons/hi";
import { MdOutlineLocalDining } from "react-icons/md";
import toast from "react-hot-toast";
import axiosPublic from "../../api/axiosPublic";
import useCart from "../../hooks/useCart";
import useAuth from "../../hooks/useAuth";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import Loader from "../../components/shared/Loader";
import StarRating from "../../components/shared/StarRating";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

export default function MenuItemDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const { data: item, isLoading } = useQuery({
    queryKey: ["menuItem", id],
    queryFn: () => axiosPublic.get(`/menu/${id}`).then((r) => r.data.data),
  });

  const { data: reviews } = useQuery({
    queryKey: ["reviews", id],
    queryFn: () => axiosPublic.get(`/reviews/menu/${id}`).then((r) => r.data.data),
  });

  const { mutate: submitReview, isLoading: submitting } = useMutation({
    mutationFn: () => axiosSecure.post("/reviews", { menuItem: id, rating, comment }),
    onSuccess: () => {
      toast.success("Review submitted!");
      setRating(0);
      setComment("");
      queryClient.invalidateQueries(["reviews", id]);
      queryClient.invalidateQueries(["menuItem", id]);
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to submit review"),
  });

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!rating) return toast.error("Please select a rating");
    submitReview();
  };

  if (isLoading) return <Loader />;
  if (!item) return <div className="text-center py-20 text-gray-400">Item not found</div>;

  const displayPrice = item.discountedPrice || item.price;

  return (
    <>
      <Helmet><title>{item.name} — DineFlow</title></Helmet>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link to="/menu" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-orange-500 mb-6 transition">
          <FiArrowLeft size={14} /> Back to Menu
        </Link>

        {/* Item detail */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
          <div className="rounded-2xl overflow-hidden h-72 md:h-full">
            <img src={item.imageURL} alt={item.name} className="w-full h-full object-cover" />
          </div>

          <div className="flex flex-col justify-center">
            <span className="text-orange-500 text-sm font-medium mb-1">{item.category?.name}</span>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">{item.name}</h1>

            <div className="flex items-center gap-2 mb-3 flex-wrap">
              {item.isSpicy && (
                <span className="flex items-center gap-1 bg-orange-100 text-orange-600 text-xs px-2 py-0.5 rounded-full">
                  <HiOutlineFire size={12} /> Spicy
                </span>
              )}
              {item.isVegetarian && (
                <span className="flex items-center gap-1 bg-green-100 text-green-600 text-xs px-2 py-0.5 rounded-full">
                  <MdOutlineLocalDining size={12} /> Vegetarian
                </span>
              )}
              {item.ratings.count > 0 && (
                <span className="flex items-center gap-1 bg-yellow-50 text-yellow-600 text-xs px-2 py-0.5 rounded-full">
                  <FaStar size={10} /> {item.ratings.average.toFixed(1)} ({item.ratings.count} reviews)
                </span>
              )}
              <span className="flex items-center gap-1 bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">
                <FiClock size={10} /> {item.preparationTime} min
              </span>
            </div>

            <p className="text-gray-500 text-sm mb-5 leading-relaxed">{item.description}</p>

            {item.ingredients?.length > 0 && (
              <div className="mb-5">
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Ingredients</p>
                <div className="flex flex-wrap gap-1">
                  {item.ingredients.map((ing, i) => (
                    <span key={i} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full capitalize">{ing}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
              <div>
                <span className="text-2xl font-bold text-orange-500">{formatCurrency(displayPrice)}</span>
                {item.discountedPrice && (
                  <span className="text-gray-400 text-sm line-through ml-2">{formatCurrency(item.price)}</span>
                )}
              </div>
              <button
                onClick={() => { addToCart(item); toast.success(`${item.name} added to cart`); }}
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
              >
                <FiShoppingCart size={16} /> Add to Cart
              </button>
            </div>
          </div>
        </div>

        {/* Reviews section */}
        <div className="border-t border-gray-100 pt-10">
          <h2 className="text-xl font-bold text-gray-800 mb-6">
            Customer Reviews
            {reviews?.length > 0 && <span className="text-gray-400 font-normal text-base ml-2">({reviews.length})</span>}
          </h2>

          {/* Review form */}
          {user ? (
            <form onSubmit={handleReviewSubmit} className="bg-orange-50 rounded-2xl p-5 mb-8 border border-orange-100">
              <p className="text-sm font-semibold text-gray-700 mb-3">Leave a Review</p>
              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-1">Your Rating</p>
                <StarRating mode="input" value={rating} onChange={setRating} size={22} />
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                placeholder="Share your experience with this dish..."
                className="w-full border border-orange-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none bg-white mb-3"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2 rounded-xl transition"
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          ) : (
            <div className="bg-gray-50 rounded-2xl p-5 mb-8 text-center border border-gray-100">
              <p className="text-sm text-gray-500 mb-2">Sign in to leave a review</p>
              <Link to="/login" className="text-orange-500 text-sm font-medium hover:underline">Sign In</Link>
            </div>
          )}

          {/* Reviews list */}
          {!reviews?.length ? (
            <div className="text-center py-10 text-gray-400">
              <p className="text-sm">No reviews yet — be the first to review!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review._id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-sm font-bold text-orange-500 flex-shrink-0 overflow-hidden">
                        {review.user?.photoURL
                          ? <img src={review.user.photoURL} alt="" className="w-full h-full object-cover" />
                          : review.user?.name?.[0]?.toUpperCase()
                        }
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-700">{review.user?.name}</p>
                        <p className="text-xs text-gray-400">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <StarRating mode="display" value={review.rating} size={12} />
                  </div>
                  {review.comment && (
                    <p className="text-sm text-gray-600 mt-2 leading-relaxed">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
