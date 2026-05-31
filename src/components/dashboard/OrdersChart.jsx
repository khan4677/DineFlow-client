import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = {
  pending:          "#fbbf24",
  confirmed:        "#60a5fa",
  preparing:        "#a78bfa",
  ready:            "#818cf8",
  out_for_delivery: "#22d3ee",
  delivered:        "#34d399",
  cancelled:        "#f87171",
};

export default function OrdersChart({ data = [] }) {
  const chartData = data.map((d) => ({ name: d._id, value: d.count }));

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <h3 className="font-semibold text-gray-700 mb-4 text-sm">Orders by Status</h3>
      {chartData.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-gray-300 text-sm">No data yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={chartData} cx="50%" cy="50%" innerRadius={50} outerRadius={75}
              paddingAngle={3} dataKey="value">
              {chartData.map((entry, i) => (
                <Cell key={i} fill={COLORS[entry.name] || "#e5e7eb"} />
              ))}
            </Pie>
            <Tooltip formatter={(v, n) => [v, n]} />
            <Legend iconType="circle" iconSize={8}
              formatter={(v) => <span className="text-xs text-gray-500 capitalize">{v.replace(/_/g, " ")}</span>} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
