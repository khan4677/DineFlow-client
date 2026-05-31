import { useState, useEffect } from "react";
import { FiSearch, FiX } from "react-icons/fi";

export default function MenuSearch({ onSearch }) {
  const [value, setValue] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => onSearch(value), 400);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="relative w-full max-w-sm">
      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search dishes..."
        className="w-full pl-9 pr-8 py-2 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
      />
      {value && (
        <button onClick={() => setValue("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
          <FiX size={14} />
        </button>
      )}
    </div>
  );
}
