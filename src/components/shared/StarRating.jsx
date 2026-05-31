import { useState } from "react";
import { FaStar } from "react-icons/fa";

// mode="display" just shows stars
// mode="input" lets user click to pick a rating
export default function StarRating({ value = 0, onChange, mode = "display", size = 16 }) {
  const [hovered, setHovered] = useState(0);

  if (mode === "display") {
    return (
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <FaStar
            key={i}
            size={size}
            className={i < Math.round(value) ? "text-yellow-400" : "text-gray-200"}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => {
        const star = i + 1;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            className="focus:outline-none transition-transform hover:scale-110"
          >
            <FaStar
              size={size}
              className={star <= (hovered || value) ? "text-yellow-400" : "text-gray-200"}
            />
          </button>
        );
      })}
    </div>
  );
}
