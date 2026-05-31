import { useForm } from "react-hook-form";
import { Link, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import useAuth from "../../hooks/useAuth";
import axiosPublic from "../../api/axiosPublic";

export default function Login() {
  const { login: firebaseLogin, googleLogin } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const onSubmit = async (data) => {
    try {
      await firebaseLogin(data.email, data.password);
      const res = await axiosPublic.post("/auth/login", { email: data.email, password: data.password });
      localStorage.setItem("token", res.data.token);
      toast.success("Welcome back!");
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  const handleGoogle = async () => {
    try {
      const result = await googleLogin();
      const { displayName, email, photoURL } = result.user;
      const res = await axiosPublic.post("/auth/firebase", { name: displayName, email, photoURL, authProvider: "google" });
      localStorage.setItem("token", res.data.token);
      toast.success("Welcome!");
      navigate(from, { replace: true });
    } catch (err) {
      toast.error("Google login failed");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">Welcome back</h2>
      <p className="text-gray-500 text-sm mb-6">Sign in to your DineFlow account</p>

      <button onClick={handleGoogle} className="w-full flex items-center justify-center gap-2 border border-gray-300 rounded-lg py-2 text-sm font-medium hover:bg-gray-50 transition mb-4">
        <FcGoogle size={18} /> Continue with Google
      </button>

      <div className="flex items-center gap-2 mb-4">
        <hr className="flex-1 border-gray-200" />
        <span className="text-xs text-gray-400">or</span>
        <hr className="flex-1 border-gray-200" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            {...register("email", { required: "Email is required" })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            placeholder="you@example.com"
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input
            type="password"
            {...register("password", { required: "Password is required" })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            placeholder="Your password"
          />
          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
        </div>

        <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded-lg transition">
          Sign In
        </button>
      </form>

      <p className="text-sm text-center text-gray-500 mt-4">
        Don't have an account?{" "}
        <Link to="/register" className="text-orange-500 font-medium hover:underline">Sign up</Link>
      </p>
    </div>
  );
}
