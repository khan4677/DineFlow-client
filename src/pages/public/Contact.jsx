import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FiMapPin, FiPhone, FiMail, FiClock } from "react-icons/fi";
import { useForm } from "react-hook-form";
import useAuth from "../../hooks/useAuth";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import StarRating from "../../components/shared/StarRating";
import { Link } from "react-router-dom";

const INFO = [
  { icon: FiMapPin, label: "Address", value: "House 12, Road 5, Dhanmondi, Dhaka 1205" },
  { icon: FiPhone, label: "Phone", value: "+880 1700-000000" },
  { icon: FiMail, label: "Email", value: "hello@dineflow.com" },
  { icon: FiClock, label: "Hours", value: "Sun – Thu: 11am – 11pm\nFri – Sat: 11am – 12am" },
];

export default function Contact() {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const { mutate: submitTestimonial, isLoading } = useMutation({
    mutationFn: (data) => axiosSecure.post("/testimonials", { ...data, rating }),
    onSuccess: () => {
      toast.success("Thank you! Your review has been submitted for approval.");
      reset();
      setRating(0);
      setSubmitted(true);
    },
    onError: (err) => toast.error(err.response?.data?.message || "Submission failed"),
  });

  const onSubmit = (data) => {
    if (!rating) return toast.error("Please select a rating");
    submitTestimonial(data);
  };

  return (
    <>
      <Helmet><title>Contact — DineFlow</title></Helmet>

      <div className="bg-orange-50 py-12 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Get in Touch</h1>
        <p className="text-gray-500 text-sm">We'd love to hear from you</p>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Contact info */}
        <div>
          <h2 className="text-lg font-bold text-gray-800 mb-5">Contact Information</h2>
          <div className="space-y-4">
            {INFO.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="w-9 h-9 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon size={16} className="text-orange-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">{label}</p>
                  <p className="text-sm text-gray-700 whitespace-pre-line">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial form */}
        <div>
          <h2 className="text-lg font-bold text-gray-800 mb-5">Share Your Experience</h2>

          {!user ? (
            <div className="bg-gray-50 rounded-2xl p-6 text-center border border-gray-100">
              <p className="text-sm text-gray-500 mb-2">Sign in to leave a review</p>
              <Link to="/login" className="text-orange-500 text-sm font-medium hover:underline">Sign In</Link>
            </div>
          ) : submitted ? (
            <div className="bg-green-50 rounded-2xl p-6 text-center border border-green-100">
              <p className="text-2xl mb-2">🎉</p>
              <p className="font-semibold text-gray-700 mb-1">Thank you for your review!</p>
              <p className="text-sm text-gray-500">It will appear on our homepage once approved.</p>
              <button onClick={() => setSubmitted(false)} className="mt-3 text-sm text-orange-500 hover:underline">
                Submit another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                <input
                  {...register("name", { required: "Name is required" })}
                  defaultValue={user?.displayName || ""}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="Your name"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Designation <span className="text-gray-400 font-normal text-xs">(optional)</span>
                </label>
                <input
                  {...register("designation")}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="e.g. Food Blogger, Regular Customer"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
                <StarRating mode="input" value={rating} onChange={setRating} size={24} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your Review</label>
                <textarea
                  {...register("message", { required: "Please write a review", minLength: { value: 20, message: "Min 20 characters" } })}
                  rows={4}
                  placeholder="Tell us about your experience..."
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                />
                {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition text-sm"
              >
                {isLoading ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
