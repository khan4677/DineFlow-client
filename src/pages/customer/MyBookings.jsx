import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { FiCalendar } from "react-icons/fi";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import BookingCard from "../../components/booking/BookingCard";
import Loader from "../../components/shared/Loader";

export default function MyBookings() {
  const axiosSecure = useAxiosSecure();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ["myBookings"],
    queryFn: () => axiosSecure.get("/bookings/my").then((r) => r.data.data),
  });

  return (
    <>
      <Helmet><title>My Bookings — DineFlow</title></Helmet>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">My Bookings</h1>
          <Link
            to="/book-table"
            className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2 rounded-xl transition"
          >
            + New Booking
          </Link>
        </div>

        {isLoading ? (
          <Loader />
        ) : bookings?.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <FiCalendar size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-medium text-lg mb-1">No bookings yet</p>
            <p className="text-sm mb-4">Reserve a table for your next visit</p>
            <Link to="/book-table" className="text-orange-500 text-sm hover:underline">Book a Table</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.map((booking) => (
              <BookingCard key={booking._id} booking={booking} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
