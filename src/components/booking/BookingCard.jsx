import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FiCalendar, FiClock, FiUsers, FiMapPin, FiX } from "react-icons/fi";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import { formatDate } from "../../utils/formatDate";

const STATUS_STYLES = {
  pending:   "bg-yellow-100 text-yellow-700",
  confirmed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  completed: "bg-gray-100 text-gray-600",
};

export default function BookingCard({ booking }) {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [showConfirm, setShowConfirm] = useState(false);

  const { mutate: cancel, isLoading } = useMutation({
    mutationFn: () => axiosSecure.patch(`/bookings/my/${booking._id}/cancel`),
    onSuccess: () => {
      toast.success("Booking cancelled");
      queryClient.invalidateQueries(["myBookings"]);
      setShowConfirm(false);
    },
    onError: () => toast.error("Failed to cancel booking"),
  });

  const canCancel = booking.status === "pending" || booking.status === "confirmed";

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="font-semibold text-gray-800">
            Table {booking.table?.tableNumber}
            <span className="text-gray-400 font-normal text-sm ml-1">· {booking.table?.location}</span>
          </p>
          <p className="text-xs text-gray-400 mt-0.5">Booked on {formatDate(booking.createdAt)}</p>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_STYLES[booking.status]}`}>
          {booking.status}
        </span>
      </div>

      {/* Details */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiCalendar size={13} className="text-orange-400 flex-shrink-0" />
          {formatDate(booking.date)}
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiClock size={13} className="text-orange-400 flex-shrink-0" />
          {booking.timeSlot}
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiUsers size={13} className="text-orange-400 flex-shrink-0" />
          {booking.guestCount} guests
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600 capitalize">
          <FiMapPin size={13} className="text-orange-400 flex-shrink-0" />
          {booking.table?.location || "—"}
        </div>
      </div>

      {booking.specialRequest && (
        <p className="text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2 mb-4">
          Note: {booking.specialRequest}
        </p>
      )}

      {/* Cancel */}
      {canCancel && !showConfirm && (
        <button
          onClick={() => setShowConfirm(true)}
          className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600 transition"
        >
          <FiX size={12} /> Cancel Booking
        </button>
      )}

      {showConfirm && (
        <div className="flex items-center gap-2 mt-1">
          <p className="text-xs text-gray-500">Are you sure?</p>
          <button
            onClick={() => cancel()}
            disabled={isLoading}
            className="text-xs text-white bg-red-500 hover:bg-red-600 px-3 py-1 rounded-lg transition"
          >
            {isLoading ? "Cancelling..." : "Yes, cancel"}
          </button>
          <button onClick={() => setShowConfirm(false)} className="text-xs text-gray-400 hover:text-gray-600">
            Keep it
          </button>
        </div>
      )}
    </div>
  );
}
