import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FiCalendar, FiUsers, FiClock } from "react-icons/fi";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import useAuth from "../../hooks/useAuth";
import axiosPublic from "../../api/axiosPublic";
import { toLocalDateString } from "../../utils/formatDate";

export default function BookingForm() {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState(null);
  const [guestCount, setGuestCount] = useState(2);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
    defaultValues: {
      guestName: user?.displayName || "",
      guestEmail: user?.email || "",
      guestPhone: "",
      specialRequest: "",
    },
  });

  // Fetch available slots when date or guest count changes
  useEffect(() => {
    if (!selectedDate) return;
    const fetch = async () => {
      setLoadingSlots(true);
      setSelectedSlot("");
      try {
        const res = await axiosPublic.get("/bookings/available-slots", {
          params: {
            date: toLocalDateString(selectedDate),
            guestCount,
          },
        });
        setAvailableSlots(res.data.data);
      } catch {
        toast.error("Could not fetch available slots");
      } finally {
        setLoadingSlots(false);
      }
    };
    fetch();
  }, [selectedDate, guestCount]);

  const onSubmit = async (data) => {
    if (!selectedDate) return toast.error("Please select a date");
    if (!selectedSlot) return toast.error("Please select a time slot");
    setSubmitting(true);
    try {
      await axiosSecure.post("/bookings", {
        ...data,
        date: toLocalDateString(selectedDate),
        timeSlot: selectedSlot,
        guestCount,
      });
      toast.success("Table booked successfully!");
      navigate("/my-bookings");
    } catch (err) {
      toast.error(err.response?.data?.message || "Booking failed");
    } finally {
      setSubmitting(false);
    }
  };

  // Disable past dates and today
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Date + Guest count row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <FiCalendar className="inline mr-1 text-orange-400" size={14} />
            Select Date
          </label>
          <DatePicker
            selected={selectedDate}
            onChange={(date) => setSelectedDate(date)}
            minDate={minDate}
            dateFormat="dd MMM yyyy"
            placeholderText="Pick a date"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <FiUsers className="inline mr-1 text-orange-400" size={14} />
            Number of Guests
          </label>
          <select
            value={guestCount}
            onChange={(e) => setGuestCount(Number(e.target.value))}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>{n} {n === 1 ? "guest" : "guests"}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Time slots */}
      {selectedDate && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FiClock className="inline mr-1 text-orange-400" size={14} />
            Available Time Slots
          </label>
          {loadingSlots ? (
            <p className="text-sm text-gray-400">Checking availability...</p>
          ) : availableSlots.length === 0 ? (
            <p className="text-sm text-red-400">No slots available for this date. Try another day.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {availableSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`py-2 px-3 rounded-xl border text-xs font-medium transition ${
                    selectedSlot === slot
                      ? "border-orange-500 bg-orange-50 text-orange-500"
                      : "border-gray-200 text-gray-600 hover:border-orange-300"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Guest details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          <input
            {...register("guestName", { required: "Name is required" })}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            placeholder="Your name"
          />
          {errors.guestName && <p className="text-red-500 text-xs mt-1">{errors.guestName.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
          <input
            {...register("guestPhone", { required: "Phone is required" })}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            placeholder="01XXXXXXXXX"
          />
          {errors.guestPhone && <p className="text-red-500 text-xs mt-1">{errors.guestPhone.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
        <input
          {...register("guestEmail", { required: "Email is required" })}
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          placeholder="you@example.com"
        />
        {errors.guestEmail && <p className="text-red-500 text-xs mt-1">{errors.guestEmail.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Special Request <span className="text-gray-400 font-normal text-xs">(optional)</span>
        </label>
        <textarea
          {...register("specialRequest")}
          rows={2}
          placeholder="Window seat, birthday cake, allergies..."
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition text-sm"
      >
        {submitting ? "Confirming Booking..." : "Confirm Booking"}
      </button>
    </form>
  );
}
