export default function MenuFilter({ categories, selected, onSelect }) {
    return (
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onSelect("")}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition border ${
            selected === ""
              ? "bg-orange-500 text-white border-orange-500"
              : "bg-white text-gray-600 border-gray-200 hover:border-orange-400"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => onSelect(cat._id)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition border ${
              selected === cat._id
                ? "bg-orange-500 text-white border-orange-500"
                : "bg-white text-gray-600 border-gray-200 hover:border-orange-400"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>
    );
  }
  