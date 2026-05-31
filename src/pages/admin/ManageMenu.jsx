import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiUpload } from "react-icons/fi";
import { HiOutlineFire } from "react-icons/hi";
import { MdOutlineLocalDining } from "react-icons/md";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import { uploadImage } from "../../utils/uploadImage";
import { formatCurrency } from "../../utils/formatCurrency";
import axiosPublic from "../../api/axiosPublic";

function MenuItemModal({ item, categories, onClose }) {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const isEdit = !!item;

  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    defaultValues: {
      name: item?.name || "",
      description: item?.description || "",
      price: item?.price || "",
      discountedPrice: item?.discountedPrice || "",
      category: item?.category?._id || item?.category || "",
      ingredients: item?.ingredients?.join(", ") || "",
      preparationTime: item?.preparationTime || 15,
      isVegetarian: item?.isVegetarian || false,
      isSpicy: item?.isSpicy || false,
      isFeatured: item?.isFeatured || false,
      isAvailable: item?.isAvailable ?? true,
    },
  });

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(item?.imageURL || "");
  const [uploading, setUploading] = useState(false);

  const { mutate, isLoading } = useMutation({
    mutationFn: (data) =>
      isEdit
        ? axiosSecure.patch(`/menu/${item._id}`, data)
        : axiosSecure.post("/menu", data),
    onSuccess: () => {
      toast.success(isEdit ? "Item updated" : "Item created");
      queryClient.invalidateQueries(["adminMenu"]);
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed"),
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (data) => {
    if (!preview && !imageFile) return toast.error("Please upload an image");
    let imageURL = item?.imageURL || "";
    if (imageFile) {
      setUploading(true);
      try {
        imageURL = await uploadImage(imageFile);
      } catch {
        toast.error("Image upload failed");
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    const ingredients = data.ingredients
      ? data.ingredients.split(",").map((i) => i.trim()).filter(Boolean)
      : [];

    mutate({
      ...data,
      imageURL,
      ingredients,
      price: Number(data.price),
      discountedPrice: data.discountedPrice ? Number(data.discountedPrice) : null,
      preparationTime: Number(data.preparationTime),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-xl shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="font-semibold text-gray-800">{isEdit ? "Edit Menu Item" : "Add Menu Item"}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><FiX size={18} /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
          {/* Image upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
            <label className="flex items-center gap-2 border border-dashed border-gray-300 rounded-xl px-4 py-3 cursor-pointer hover:border-orange-400 transition">
              <FiUpload size={14} className="text-gray-400" />
              <span className="text-sm text-gray-400">
                {imageFile ? imageFile.name : "Click to upload image"}
              </span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
            {preview && (
              <img src={preview} alt="preview" className="mt-2 h-24 w-24 object-cover rounded-xl border border-gray-100" />
            )}
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              {...register("name", { required: "Name is required" })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="Dish name"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              {...register("description", { required: "Description is required" })}
              rows={2}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
              placeholder="Describe the dish..."
            />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
          </div>

          {/* Price row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (৳)</label>
              <input
                type="number"
                {...register("price", { required: "Price is required", min: 1 })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="300"
              />
              {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Discounted Price (৳)</label>
              <input
                type="number"
                {...register("discountedPrice")}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="Optional"
              />
            </div>
          </div>

          {/* Category + prep time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                {...register("category", { required: "Category is required" })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
              >
                <option value="">Select category</option>
                {categories?.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
              {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prep Time (min)</label>
              <input
                type="number"
                {...register("preparationTime")}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>
          </div>

          {/* Ingredients */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ingredients <span className="text-gray-400 font-normal text-xs">(comma separated)</span>
            </label>
            <input
              {...register("ingredients")}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="chicken, rice, spices"
            />
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { name: "isVegetarian", label: "Vegetarian" },
              { name: "isSpicy", label: "Spicy" },
              { name: "isFeatured", label: "Featured" },
              { name: "isAvailable", label: "Available" },
            ].map(({ name, label }) => (
              <label key={name} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register(name)} className="accent-orange-500 w-4 h-4" />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>

          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-xl text-sm hover:bg-gray-50 transition">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || uploading}
              className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white py-2 rounded-xl text-sm font-semibold transition"
            >
              {uploading ? "Uploading..." : isLoading ? "Saving..." : isEdit ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ManageMenu() {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data: menuData, isLoading } = useQuery({
    queryKey: ["adminMenu", search, page],
    queryFn: () =>
      axiosSecure.get("/menu", { params: { search, page, limit: 10 } }).then((r) => r.data),
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => axiosPublic.get("/categories").then((r) => r.data.data),
  });

  const { mutate: deleteItem } = useMutation({
    mutationFn: (id) => axiosSecure.delete(`/menu/${id}`),
    onSuccess: () => {
      toast.success("Item removed from menu");
      queryClient.invalidateQueries(["adminMenu"]);
    },
    onError: () => toast.error("Delete failed"),
  });

  const handleDelete = (id) => {
    if (window.confirm("Remove this item from the menu?")) deleteItem(id);
  };

  return (
    <>
      <Helmet><title>Menu Items — DineFlow Admin</title></Helmet>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">Menu Items</h1>
        <button
          onClick={() => setModal("add")}
          className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2 rounded-xl transition"
        >
          <FiPlus size={15} /> Add Item
        </button>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search menu items..."
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 w-full max-w-xs"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-gray-400 text-sm">Loading...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Item</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Category</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Price</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Flags</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {menuData?.data?.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-10 text-gray-400">No items found</td></tr>
              ) : (
                menuData?.data?.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50 transition">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img src={item.imageURL} alt={item.name} className="w-10 h-10 rounded-xl object-cover flex-shrink-0" />
                        <span className="font-medium text-gray-700 line-clamp-1">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-500 hidden md:table-cell">{item.category?.name}</td>
                    <td className="px-5 py-3 text-gray-700 font-medium">
                      {formatCurrency(item.discountedPrice || item.price)}
                      {item.discountedPrice && (
                        <span className="text-gray-400 text-xs line-through ml-1">{formatCurrency(item.price)}</span>
                      )}
                    </td>
                    <td className="px-5 py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-1">
                        {item.isSpicy && <HiOutlineFire className="text-orange-500" size={14} title="Spicy" />}
                        {item.isVegetarian && <MdOutlineLocalDining className="text-green-500" size={14} title="Vegetarian" />}
                        {item.isFeatured && <span className="text-yellow-500 text-xs font-medium">★ Featured</span>}
                        {!item.isAvailable && <span className="text-red-400 text-xs">Hidden</span>}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setModal(item)}
                          className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition"
                        >
                          <FiEdit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination */}
          {menuData?.pagination?.pages > 1 && (
            <div className="flex justify-center gap-2 px-5 py-4 border-t border-gray-100">
              {Array.from({ length: menuData.pagination.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-full text-sm font-medium transition ${
                    p === page ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {modal && (
        <MenuItemModal
          item={modal === "add" ? null : modal}
          categories={categories}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}
