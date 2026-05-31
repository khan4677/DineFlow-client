import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";

export default function ErrorMessage({ message = "Something went wrong", onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      <FiAlertCircle size={40} className="text-red-400 mb-3" />
      <p className="text-gray-700 font-medium mb-1">Something went wrong</p>
      <p className="text-gray-400 text-sm mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-1.5 text-sm text-orange-500 hover:text-orange-600 font-medium transition"
        >
          <FiRefreshCw size={13} /> Try again
        </button>
      )}
    </div>
  );
}
