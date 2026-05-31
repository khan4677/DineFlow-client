import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  FiPlus, FiEdit2, FiX, FiRefreshCw,
  FiAlertTriangle, FiClock, FiList,
} from "react-icons/fi";
import { MdInventory } from "react-icons/md";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import { formatDate } from "../../utils/formatDate";

// ── Add / Edit modal ──────────────────────────────────────────────────────────
function ItemModal({ item, onClose }) {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const isEdit = !!item;

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name:         item?.name         || "",
      unit:         item?.unit         || "",
      currentStock: item?.currentStock ?? "",
      minimumStock: item?.minimumStock ?? "",
      costPerUnit:  item?.costPerUnit  ?? "",
      supplier:     item?.supplier     || "",
    },
  });

  const { mutate, isLoading } = useMutation({
    mutationFn: (data) =>
      isEdit
        ? axiosSecure.patch(`/inventory/${item._id}`, data)
        : axiosSecure.post("/inventory", data),
    onSuccess: () => {
      toast.success(isEdit ? "Item updated" : "Item added");
      queryClient.invalidateQueries(["inventory"]);
      queryClient.invalidateQueries(["lowStock"]);
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed"),
  });

  const onSubmit = (data) =>
    mutate({
      ...data,
      currentStock: Number(data.currentStock),
      minimumStock: Number(data.minimumStock),
      costPerUnit:  Number(data.costPerUnit),
    });

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">{isEdit ? "Edit Item" : "Add Inventory Item"}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><FiX size={18} /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Ingredient Name</label>
              <input
                {...register("name", { required: "Name is required" })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="e.g. Chicken"
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
              <input
                {...register("unit", { required: "Unit is required" })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="kg / litre / piece"
              />
              {errors.unit && <p className="text-red-500 text-xs mt-1">{errors.unit.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cost per Unit (৳)</label>
              <input
                type="number"
                {...register("costPerUnit")}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Stock</label>
              <input
                type="number"
                {...register("currentStock", { required: "Required", min: { value: 0, message: "Min 0" } })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="0"
              />
              {errors.currentStock && <p className="text-red-500 text-xs mt-1">{errors.currentStock.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Stock</label>
              <input
                type="number"
                {...register("minimumStock", { required: "Required", min: { value: 0, message: "Min 0" } })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="Alert threshold"
              />
              {errors.minimumStock && <p className="text-red-500 text-xs mt-1">{errors.minimumStock.message}</p>}
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
              <input
                {...register("supplier")}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="Supplier name (optional)"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-xl text-sm hover:bg-gray-50 transition">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white py-2 rounded-xl text-sm font-semibold transition"
            >
              {isLoading ? "Saving..." : isEdit ? "Update" : "Add Item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Restock modal ─────────────────────────────────────────────────────────────
function RestockModal({ item, onClose }) {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const { mutate, isLoading } = useMutation({
    mutationFn: (data) =>
      axiosSecure.post(`/inventory/${item._id}/restock`, {
        quantity: Number(data.quantity),
        note: data.note,
      }),
    onSuccess: () => {
      toast.success(`${item.name} restocked successfully`);
      queryClient.invalidateQueries(["inventory"]);
      queryClient.invalidateQueries(["lowStock"]);
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || "Restock failed"),
  });

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">Restock — {item.name}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><FiX size={18} /></button>
        </div>

        <form onSubmit={handleSubmit(mutate)} className="p-5 space-y-4">
          <div className="bg-orange-50 rounded-xl px-4 py-3 text-sm text-gray-600 border border-orange-100">
            Current stock: <span className="font-bold text-orange-500">{item.currentStock} {item.unit}</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity to Add ({item.unit})
            </label>
            <input
              type="number"
              {...register("quantity", { required: "Quantity is required", min: { value: 1, message: "Must be at least 1" } })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="e.g. 20"
            />
            {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Note <span className="text-gray-400 font-normal text-xs">(optional)</span>
            </label>
            <input
              {...register("note")}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="e.g. Weekly supplier delivery"
            />
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-xl text-sm hover:bg-gray-50 transition">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white py-2 rounded-xl text-sm font-semibold transition"
            >
              {isLoading ? "Restocking..." : "Confirm Restock"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Log history modal ─────────────────────────────────────────────────────────
function LogModal({ item, onClose }) {
  const axiosSecure = useAxiosSecure();

  const { data: logs, isLoading } = useQuery({
    queryKey: ["inventoryLogs", item._id],
    queryFn: () => axiosSecure.get(`/inventory/${item._id}/logs`).then((r) => r.data.data),
  });

  const TYPE_STYLES = {
    restock:    "bg-green-100 text-green-700",
    deduction:  "bg-red-100 text-red-700",
    adjustment: "bg-blue-100 text-blue-700",
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-semibold text-gray-800">Stock History — {item.name}</h2>
            <p className="text-xs text-gray-400 mt-0.5">Last 20 entries</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><FiX size={18} /></button>
        </div>

        <div className="overflow-y-auto flex-1 px-5 py-4">
          {isLoading ? (
            <p className="text-sm text-gray-400 text-center py-8">Loading...</p>
          ) : logs?.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No history yet</p>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => (
                <div key={log._id} className="flex items-start justify-between border-b border-gray-50 pb-3 last:border-0">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${TYPE_STYLES[log.type]}`}>
                        {log.type}
                      </span>
                      <span className="text-sm font-bold text-gray-700">
                        +{log.quantity} {item.unit}
                      </span>
                    </div>
                    {log.note && <p className="text-xs text-gray-400">{log.note}</p>}
                    <p className="text-xs text-gray-400 mt-0.5">
                      By {log.performedBy?.name} · {formatDate(log.createdAt)}
                    </p>
                  </div>
                  <FiClock size={12} className="text-gray-300 flex-shrink-0 mt-1" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-gray-100">
          <button onClick={onClose} className="w-full border border-gray-200 text-gray-600 py-2 rounded-xl text-sm hover:bg-gray-50 transition">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ManageInventory() {
  const axiosSecure = useAxiosSecure();
  const [modal, setModal]         = useState(null); // { type: "add"|"edit"|"restock"|"logs", item? }
  const [search, setSearch]       = useState("");
  const [showLowOnly, setShowLowOnly] = useState(false);

  const { data: items, isLoading } = useQuery({
    queryKey: ["inventory"],
    queryFn: () => axiosSecure.get("/inventory").then((r) => r.data.data),
  });

  const filtered = items?.filter((item) => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchLow    = showLowOnly ? item.currentStock <= item.minimumStock : true;
    return matchSearch && matchLow;
  });

  const lowCount = items?.filter((i) => i.currentStock <= i.minimumStock).length || 0;

  return (
    <>
      <Helmet><title>Inventory — DineFlow Admin</title></Helmet>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Inventory</h1>
          <p className="text-sm text-gray-400 mt-0.5">Track ingredient stock levels</p>
        </div>
        <button
          onClick={() => setModal({ type: "add" })}
          className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2 rounded-xl transition"
        >
          <FiPlus size={15} /> Add Item
        </button>
      </div>

      {/* Low stock banner */}
      {lowCount > 0 && (
        <div className="bg-red-50 border border-red-100 rounded-2xl px-4 py-3 flex items-center gap-2 mb-5">
          <FiAlertTriangle className="text-red-500 flex-shrink-0" size={16} />
          <p className="text-sm text-red-600 font-medium">
            {lowCount} item{lowCount > 1 ? "s are" : " is"} below minimum stock level
          </p>
          <button
            onClick={() => setShowLowOnly(!showLowOnly)}
            className="ml-auto text-xs text-red-500 hover:underline font-medium"
          >
            {showLowOnly ? "Show all" : "Show low only"}
          </button>
        </div>
      )}

      {/* Search */}
      <div className="mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search ingredients..."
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
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Ingredient</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Stock</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Min</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Supplier</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Last Restock</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400">
                    {search ? "No items match your search" : "No inventory items yet"}
                  </td>
                </tr>
              ) : (
                filtered?.map((item) => {
                  const isLow = item.currentStock <= item.minimumStock;
                  return (
                    <tr key={item._id} className={`hover:bg-gray-50 transition ${isLow ? "bg-red-50/40" : ""}`}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <MdInventory size={14} className="text-orange-500" />
                          </div>
                          <span className="font-medium text-gray-700">{item.name}</span>
                          {isLow && (
                            <FiAlertTriangle size={12} className="text-red-400" title="Low stock" />
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`font-semibold ${isLow ? "text-red-500" : "text-gray-700"}`}>
                          {item.currentStock}
                        </span>
                        <span className="text-gray-400 ml-1 text-xs">{item.unit}</span>
                      </td>
                      <td className="px-5 py-3 text-gray-500 hidden md:table-cell">
                        {item.minimumStock} {item.unit}
                      </td>
                      <td className="px-5 py-3 text-gray-500 hidden lg:table-cell">
                        {item.supplier || "—"}
                      </td>
                      <td className="px-5 py-3 text-gray-400 text-xs hidden lg:table-cell">
                        {item.lastRestockedAt ? formatDate(item.lastRestockedAt) : "Never"}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setModal({ type: "restock", item })}
                            title="Restock"
                            className="p-1.5 text-gray-400 hover:text-green-500 hover:bg-green-50 rounded-lg transition"
                          >
                            <FiRefreshCw size={14} />
                          </button>
                          <button
                            onClick={() => setModal({ type: "logs", item })}
                            title="View history"
                            className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition"
                          >
                            <FiList size={14} />
                          </button>
                          <button
                            onClick={() => setModal({ type: "edit", item })}
                            title="Edit"
                            className="p-1.5 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition"
                          >
                            <FiEdit2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      {modal?.type === "add"     && <ItemModal    item={null}        onClose={() => setModal(null)} />}
      {modal?.type === "edit"    && <ItemModal    item={modal.item}  onClose={() => setModal(null)} />}
      {modal?.type === "restock" && <RestockModal item={modal.item}  onClose={() => setModal(null)} />}
      {modal?.type === "logs"    && <LogModal     item={modal.item}  onClose={() => setModal(null)} />}
    </>
  );
}
