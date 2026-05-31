import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import axiosPublic from "../../api/axiosPublic";
import MenuCard from "../../components/menu/MenuCard";
import MenuFilter from "../../components/menu/MenuFilter";
import MenuSearch from "../../components/menu/MenuSearch";
import { MenuCardSkeleton } from "../../components/shared/Loader";

const SORT_OPTIONS = [
  { value: "newest",     label: "Newest" },
  { value: "price-asc",  label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating",     label: "Top Rated" },
];

export default function Menu() {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch]                     = useState("");
  const [sort, setSort]                         = useState("newest");
  const [page, setPage]                         = useState(1);

  const { data: categoryData } = useQuery({
    queryKey: ["categories"],
    queryFn:  () => axiosPublic.get("/categories").then((r) => r.data.data),
  });

  const { data: menuData, isLoading } = useQuery({
    queryKey:        ["menu", selectedCategory, search, sort, page],
    queryFn:         () =>
      axiosPublic.get("/menu", {
        params: { category: selectedCategory, search, sort, page, limit: 12 },
      }).then((r) => r.data),
    keepPreviousData: true,
  });

  const handleCategorySelect = (id) => { setSelectedCategory(id); setPage(1); };
  const handleSearch         = (val) => { setSearch(val);          setPage(1); };

  return (
    <>
      <Helmet><title>Menu — DineFlow</title></Helmet>

      <div className="bg-orange-50 py-12 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Our Menu</h1>
        <p className="text-gray-500 text-sm">Freshly prepared with the finest ingredients</p>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <MenuSearch onSearch={handleSearch} />
          <div className="flex items-center gap-3 flex-wrap">
            <MenuFilter
              categories={categoryData || []}
              selected={selectedCategory}
              onSelect={handleCategorySelect}
            />
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              className="border border-gray-200 rounded-full px-3 py-1.5 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        {!isLoading && menuData && (
          <p className="text-sm text-gray-400 mb-4">{menuData.pagination.total} items found</p>
        )}

        {/* Grid — skeletons while loading */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <MenuCardSkeleton key={i} />)}
          </div>
        ) : menuData?.data?.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg font-medium mb-1">No dishes found</p>
            <p className="text-sm">Try a different search or category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {menuData?.data?.map((item) => <MenuCard key={item._id} item={item} />)}
          </div>
        )}

        {/* Pagination */}
        {menuData?.pagination?.pages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {Array.from({ length: menuData.pagination.pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-full text-sm font-medium transition ${
                  p === page
                    ? "bg-orange-500 text-white"
                    : "bg-white border border-gray-200 text-gray-600 hover:border-orange-400"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
