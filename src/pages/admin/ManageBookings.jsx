import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { FiCalendar, FiUsers, FiClock, FiMapPin } from "react-icons/fi";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import { formatDate } from "../../utils/formatDate";

const STATUS_OPTIONS = ["all", "pending", "confirmed", "cancelled", "completed"];

const STATUS_STYLES = {
  pending:   "bg-yellow-100 text-yellow-700",
  confirmed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  completed: "bg-gray-100 text-gray-600",
};

const NEXT_ACTIONS = {
  pending:   [{ label: "Confirm",  value: "confirmed", style: "bg-green-500 hover:bg-green-600" },
              { label: "Cancel",   value: "cancelled", style: "bg-red-500 hover:bg-red-600" }],
  confirmed: [{ label: "Complete", value: "completed", style: "bg-blue-500 hover:bg-blue-600" },
              { label: "Cancel",   value: "cancelled", style: "bg-red-500 hover:bg-red-600" }],
  completed: [],
  cancelled: [],
};

export default function ManageBookings() {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["adminBookings", statusFilter, dateFilter, page],
    queryFn: () =>
      axiosSecure.get("/bookings", {
        params: {
          status: statusFilter === "all" ? "" : statusFilter,
          date: dateFilter,
          page,
          limit: 10,
        },
      }).then((r) => r.data),
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }) => axiosSecure.patch(`/bookings/${id}/status`, { status }),
    onSuccess: () => {
      toast.success("Booking updated");
      queryClient.invalidateQueries(["adminBookings"]);
    },
    onError: () => toast.error("Update failed"),
  });

  return (
    <>
      <Helmet><title>Bookings — DineFlow Admin</title></Helmet>

      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">Bookings</h1>
        <p className="text-sm text-gray-400 mt-0.5">Manage all table reservations</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="flex gap-1.5 flex-wrap">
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
              {s}
            </button>
          ))}
        </div>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
          className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white text-gray-600"
        />
        {dateFilter && (
          <button
            onClick={() => setDateFilter("")}
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            Clear date
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-gray-400 text-sm">Loading...</div>
      ) : data?.data?.length === 0 ? (
        <div className="text-center py-20 text-gray-400 text-sm">No bookings found</div>
      ) : (
        <div className="space-y-3">
          {data?.data?.map((booking) => (
            <div key={booking._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                {/* Left info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold text-gray-800">{booking.guestName}</span>
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${STATUS_STYLES[booking.status]}`}>
                      {booking.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <FiCalendar size={12} className="text-orange-400" />
                      {formatDate(booking.date)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FiClock size={12} className="text-orange-400" />
                      {booking.timeSlot}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FiUsers size={12} className="text-orange-400" />
                      {booking.guestCount} guests
                    </span>
                    <span className="flex items-center gap-1.5 capitalize">
                      <FiMapPin size={12} className="text-orange-400" />
                      Table {booking.table?.tableNumber} · {booking.table?.location}
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-gray-400">
                    {booking.guestEmail} · {booking.guestPhone}
                  </div>
                  {booking.specialRequest && (
                    <p className="mt-2 text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg inline-block">
                      Note: {booking.specialRequest}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {NEXT_ACTIONS[booking.status]?.map((action) => (
                    <button
                      key={action.value}
                      onClick={() => updateStatus({ id: booking._id, status: action.value })}
                      className={`${action.style} text-white text-xs font-semibold px-3 py-1.5 rounded-xl transition`}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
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
