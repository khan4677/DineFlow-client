import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { FiCheck, FiTrash2 } from "react-icons/fi";
import { MdRateReview } from "react-icons/md";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import StarRating from "../../components/shared/StarRating";
import { formatDate } from "../../utils/formatDate";

const TABS = ["pending", "approved"];

export default function ManageTestimonials() {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("pending");

  const { data: testimonials, isLoading } = useQuery({
    queryKey: ["adminTestimonials"],
    queryFn: () => axiosSecure.get("/testimonials/all").then((r) => r.data.data),
  });

  const { mutate: approve } = useMutation({
    mutationFn: (id) => axiosSecure.patch(`/testimonials/${id}/approve`),
    onSuccess: () => {
      toast.success("Testimonial approved — will now show on homepage");
      queryClient.invalidateQueries(["adminTestimonials"]);
      queryClient.invalidateQueries(["testimonials"]);
    },
    onError: () => toast.error("Approval failed"),
  });

  const { mutate: remove } = useMutation({
    mutationFn: (id) => axiosSecure.delete(`/testimonials/${id}`),
    onSuccess: () => {
      toast.success("Testimonial deleted");
      queryClient.invalidateQueries(["adminTestimonials"]);
      queryClient.invalidateQueries(["testimonials"]);
    },
    onError: () => toast.error("Delete failed"),
  });

  const handleDelete = (id) => {
    if (window.confirm("Delete this testimonial?")) remove(id);
  };

  const filtered = testimonials?.filter((t) =>
    tab === "pending" ? !t.isApproved : t.isApproved
  );

  const pendingCount  = testimonials?.filter((t) => !t.isApproved).length  || 0;
  const approvedCount = testimonials?.filter((t) =>  t.isApproved).length || 0;

  return (
    <>
      <Helmet><title>Testimonials — DineFlow Admin</title></Helmet>

      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">Testimonials</h1>
        <p className="text-sm text-gray-400 mt-0.5">Review and approve customer testimonials</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
        {TABS.map((t) => {
          const count = t === "pending" ? pendingCount : approvedCount;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition capitalize ${
                tab === t
                  ? "bg-white text-gray-800 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t}
              <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${
                tab === t ? "bg-orange-500 text-white" : "bg-gray-200 text-gray-500"
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-gray-400 text-sm">Loading...</div>
      ) : filtered?.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <MdRateReview size={40} className="mx-auto mb-3 opacity-20" />
          <p className="text-sm">
            {tab === "pending" ? "No pending testimonials" : "No approved testimonials yet"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((t) => (
            <div key={t._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center text-sm font-bold text-orange-500 flex-shrink-0">
                    {t.photoURL
                      ? <img src={t.photoURL} alt="" className="w-full h-full object-cover rounded-full" />
                      : t.name[0]?.toUpperCase()
                    }
                  </div>
                  <div>
                    <p className="font-semibold text-gray-700 text-sm">{t.name}</p>
                    {t.designation && (
                      <p className="text-xs text-gray-400">{t.designation}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {!t.isApproved && (
                    <button
                      onClick={() => approve(t._id)}
                      title="Approve"
                      className="p-1.5 text-gray-400 hover:text-green-500 hover:bg-green-50 rounded-lg transition"
                    >
                      <FiCheck size={15} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(t._id)}
                    title="Delete"
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Stars */}
              <div className="mb-2">
                <StarRating mode="display" value={t.rating} size={13} />
              </div>

              {/* Message */}
              <p className="text-sm text-gray-600 italic leading-relaxed">"{t.message}"</p>

              {/* Footer */}
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
                <span className="text-xs text-gray-400">{formatDate(t.createdAt)}</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  t.isApproved ? "bg-green-100 text-green-600" : "bg-yellow-100 text-yellow-600"
                }`}>
                  {t.isApproved ? "Live on homepage" : "Pending review"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
