import { useQuery } from "@tanstack/react-query";
import { FaStar } from "react-icons/fa";
import axiosPublic from "../../api/axiosPublic";

export default function TestimonialSlider() {
  const { data: testimonials } = useQuery({
    queryKey: ["testimonials"],
    queryFn: () => axiosPublic.get("/testimonials").then((r) => r.data.data),
  });

  if (!testimonials?.length) return null;

  return (
    <section className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <p className="text-orange-500 text-sm font-semibold uppercase tracking-widest mb-1">Reviews</p>
          <h2 className="text-2xl font-bold text-gray-800">What Our Customers Say</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.slice(0, 6).map((t) => (
            <div key={t._id} className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
              <div className="flex mb-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <FaStar key={i} size={12} className={i < t.rating ? "text-yellow-400" : "text-gray-200"} />
                ))}
              </div>
              <p className="text-gray-600 text-sm mb-4 italic">"{t.message}"</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-orange-200 flex items-center justify-center text-sm font-bold text-orange-600">
                  {t.name[0]}
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-700">{t.name}</p>
                  {t.designation && <p className="text-xs text-gray-400">{t.designation}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
