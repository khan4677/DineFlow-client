import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { FiSearch, FiShield, FiUserX, FiUserCheck } from "react-icons/fi";
import { MdAdminPanelSettings } from "react-icons/md";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import useAuth from "../../hooks/useAuth";
import { formatDate } from "../../utils/formatDate";

const ROLE_STYLES = {
  admin:    "bg-orange-100 text-orange-600",
  staff:    "bg-blue-100 text-blue-600",
  customer: "bg-gray-100 text-gray-600",
};

const ROLE_OPTIONS = ["customer", "staff", "admin"];

export default function ManageUsers() {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const { data: users, isLoading } = useQuery({
    queryKey: ["allUsers"],
    queryFn: () => axiosSecure.get("/users").then((r) => r.data.data),
  });

  const { mutate: updateRole } = useMutation({
    mutationFn: ({ id, role }) => axiosSecure.patch(`/users/${id}/role`, { role }),
    onSuccess: () => {
      toast.success("Role updated");
      queryClient.invalidateQueries(["allUsers"]);
    },
    onError: () => toast.error("Failed to update role"),
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, isActive }) => axiosSecure.patch(`/users/${id}/status`, { isActive }),
    onSuccess: () => {
      toast.success("User status updated");
      queryClient.invalidateQueries(["allUsers"]);
    },
    onError: () => toast.error("Failed to update status"),
  });

  const handleRoleChange = (id, role) => {
    if (window.confirm(`Change this user's role to "${role}"?`)) {
      updateRole({ id, role });
    }
  };

  const handleStatusToggle = (user) => {
    const action = user.isActive ? "deactivate" : "activate";
    if (window.confirm(`Are you sure you want to ${action} this user?`)) {
      updateStatus({ id: user._id, isActive: !user.isActive });
    }
  };

  const filtered = users?.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <>
      <Helmet><title>Users — DineFlow Admin</title></Helmet>

      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">Users</h1>
        <p className="text-sm text-gray-400 mt-0.5">Manage customer and staff accounts</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="pl-8 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 w-64"
          />
        </div>
        <div className="flex gap-1.5">
          {["all", ...ROLE_OPTIONS].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition capitalize border ${
                roleFilter === r
                  ? "bg-orange-500 text-white border-orange-500"
                  : "bg-white text-gray-500 border-gray-200 hover:border-orange-300"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      {users && (
        <div className="grid grid-cols-3 gap-3 mb-5">
          {ROLE_OPTIONS.map((role) => {
            const count = users.filter((u) => u.role === role).length;
            return (
              <div key={role} className="bg-white rounded-xl border border-gray-100 px-4 py-3 shadow-sm">
                <p className="text-2xl font-bold text-gray-800">{count}</p>
                <p className="text-xs text-gray-400 capitalize mt-0.5">{role}s</p>
              </div>
            );
          })}
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-20 text-gray-400 text-sm">Loading...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">User</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Joined</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Status</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-gray-400">No users found</td>
                </tr>
              ) : (
                filtered?.map((u) => {
                  const isSelf = u.email === currentUser?.email;
                  return (
                    <tr key={u._id} className={`hover:bg-gray-50 transition ${!u.isActive ? "opacity-60" : ""}`}>
                      {/* User info */}
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={u.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=f97316&color=fff&size=32`}
                            alt={u.name}
                            className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-gray-700 truncate">
                              {u.name}
                              {isSelf && <span className="ml-1 text-xs text-orange-400">(you)</span>}
                            </p>
                            <p className="text-xs text-gray-400 truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Joined */}
                      <td className="px-5 py-3 text-gray-400 text-xs hidden md:table-cell">
                        {formatDate(u.createdAt)}
                      </td>

                      {/* Role badge */}
                      <td className="px-5 py-3">
                        <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${ROLE_STYLES[u.role]}`}>
                          {u.role}
                        </span>
                      </td>

                      {/* Active status */}
                      <td className="px-5 py-3 hidden lg:table-cell">
                        <span className={`text-xs font-medium ${u.isActive ? "text-green-500" : "text-red-400"}`}>
                          {u.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {!isSelf && (
                            <>
                              {/* Role change dropdown */}
                              <div className="relative group">
                                <button
                                  title="Change role"
                                  className="p-1.5 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition"
                                >
                                  <MdAdminPanelSettings size={16} />
                                </button>
                                <div className="absolute right-0 top-8 bg-white border border-gray-100 rounded-xl shadow-lg py-1 z-10 hidden group-hover:block w-28">
                                  {ROLE_OPTIONS.filter((r) => r !== u.role).map((r) => (
                                    <button
                                      key={r}
                                      onClick={() => handleRoleChange(u._id, r)}
                                      className="block w-full text-left px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 capitalize"
                                    >
                                      Make {r}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Activate / Deactivate */}
                              <button
                                onClick={() => handleStatusToggle(u)}
                                title={u.isActive ? "Deactivate user" : "Activate user"}
                                className={`p-1.5 rounded-lg transition ${
                                  u.isActive
                                    ? "text-gray-400 hover:text-red-500 hover:bg-red-50"
                                    : "text-gray-400 hover:text-green-500 hover:bg-green-50"
                                }`}
                              >
                                {u.isActive ? <FiUserX size={14} /> : <FiUserCheck size={14} />}
                              </button>
                            </>
                          )}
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
    </>
  );
}
