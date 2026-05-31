export default function StatCard({ label, value, icon: Icon, color = "orange", sub }) {
    const colors = {
      orange: "bg-orange-50 text-orange-500",
      blue:   "bg-blue-50 text-blue-500",
      green:  "bg-green-50 text-green-500",
      purple: "bg-purple-50 text-purple-500",
    };
  
    return (
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
            <Icon size={20} />
          </div>
        </div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-sm text-gray-500 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
    );
  }
  