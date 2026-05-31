import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <>
      <Helmet><title>404 — Page Not Found</title></Helmet>
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-orange-50">
        <div className="text-8xl mb-4">🍽️</div>
        <h1 className="text-6xl font-extrabold text-orange-500 mb-2">404</h1>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Oops! Page not found</h2>
        <p className="text-gray-500 text-sm mb-8 max-w-xs">
          Looks like this page went off the menu. Let's get you back to something delicious.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => navigate(-1)}
            className="border border-orange-500 text-orange-500 hover:bg-orange-50 px-5 py-2.5 rounded-xl text-sm font-semibold transition"
          >
            Go Back
          </button>
          <Link
            to="/"
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </>
  );
}
