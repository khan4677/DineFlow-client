import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import axiosPublic from "../../api/axiosPublic";
import MenuCard from "../menu/MenuCard";

export default function FeaturedMenu() {
  const { data: items, isLoading } = useQuery({
    queryKey: ["featuredMenu"],
    queryFn: () => axiosPublic.get("/menu/featured").then((r) => r.data.data),
  });

  if (isLoading || !items?.length) return null;

  return (
    <section className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <p className="text-orange-500 text-sm font-semibold uppercase tracking-widest mb-1">Chef's Pick</p>
          <h2 className="text-2xl font-bold text-gray-800">Featured Dishes</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {items.map((item) => <MenuCard key={item._id} item={item} />)}
        </div>
        <div className="text-center mt-8">
          <Link to="/menu" className="inline-block border border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white px-6 py-2 rounded-xl text-sm font-semibold transition">
            View Full Menu
          </Link>
        </div>
      </div>
    </section>
  );
}
