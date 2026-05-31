import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { FiCamera, FiSave } from "react-icons/fi";
import useAuth from "../../hooks/useAuth";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import { uploadImage } from "../../utils/uploadImage";

export default function Profile() {
  const { user: firebaseUser, updateUserProfile } = useAuth();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => axiosSecure.get("/users/me").then((r) => r.data.data),
  });

  const { register, handleSubmit, formState: { errors } } = useForm({
    values: {
      name:    profile?.name    || "",
      phone:   profile?.phone   || "",
      address: profile?.address || "",
    },
  });

  const { mutate: updateProfile, isLoading: saving } = useMutation({
    mutationFn: (data) => axiosSecure.patch("/users/me", data),
    onSuccess: (res) => {
      toast.success("Profile updated");
      queryClient.invalidateQueries(["profile"]);
      // Sync name back to Firebase display name
      updateUserProfile(res.data.data.name, res.data.data.photoURL || "");
    },
    onError: () => toast.error("Update failed"),
  });

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (data) => {
    let photoURL = profile?.photoURL || "";
    if (avatarFile) {
      setUploading(true);
      try {
        photoURL = await uploadImage(avatarFile);
      } catch {
        toast.error("Image upload failed");
        setUploading(false);
        return;
      }
      setUploading(false);
    }
    updateProfile({ ...data, photoURL });
  };

  const displayPhoto = avatarPreview || profile?.photoURL ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.name || "U")}&background=f97316&color=fff&size=96`;

  return (
    <>
      <Helmet><title>My Profile — DineFlow</title></Helmet>

      <div className="max-w-2xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-800 mb-8">My Profile</h1>

        {isLoading ? (
          <div className="text-center py-20 text-gray-400 text-sm">Loading...</div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Avatar */}
            <div className="flex items-center gap-5">
              <div className="relative">
                <img
                  src={displayPhoto}
                  alt="avatar"
                  className="w-20 h-20 rounded-full object-cover border-2 border-orange-200"
                />
                <label className="absolute bottom-0 right-0 w-7 h-7 bg-orange-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-orange-600 transition shadow">
                  <FiCamera size={13} className="text-white" />
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              </div>
              <div>
                <p className="font-semibold text-gray-800">{profile?.name}</p>
                <p className="text-sm text-gray-400">{profile?.email}</p>
                <span className={`inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${
                  profile?.role === "admin" ? "bg-orange-100 text-orange-600"
                  : profile?.role === "staff" ? "bg-blue-100 text-blue-600"
                  : "bg-gray-100 text-gray-600"
                }`}>
                  {profile?.role}
                </span>
              </div>
            </div>

            {/* Form fields */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  {...register("name", { required: "Name is required" })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  value={profile?.email || ""}
                  disabled
                  className="w-full border border-gray-100 rounded-xl px-3 py-2 text-sm bg-gray-50 text-gray-400 cursor-not-allowed"
                />
                <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  {...register("phone")}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="01XXXXXXXXX"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Address</label>
                <textarea
                  {...register("address")}
                  rows={2}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                  placeholder="Your default delivery address"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || uploading}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-xl transition text-sm"
            >
              <FiSave size={15} />
              {uploading ? "Uploading photo..." : saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}
      </div>
    </>
  );
}
