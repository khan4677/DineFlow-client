import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";

const TEAM = [
  { name: "Arif Hossain", role: "Head Chef", emoji: "👨‍🍳" },
  { name: "Nadia Islam", role: "Pastry Chef", emoji: "👩‍🍳" },
  { name: "Rakib Uddin", role: "Restaurant Manager", emoji: "🧑‍💼" },
];

const STATS = [
  { value: "5+", label: "Years of Service" },
  { value: "120+", label: "Menu Items" },
  { value: "10k+", label: "Happy Customers" },
  { value: "4.8★", label: "Average Rating" },
];

export default function About() {
  return (
    <>
      <Helmet><title>About — DineFlow</title></Helmet>

      {/* Hero */}
      <div className="bg-orange-50 py-16 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-3">Our Story</h1>
        <p className="text-gray-500 text-sm max-w-xl mx-auto">
          DineFlow was born from a simple belief — great food should come with a great experience, from the first click to the last bite.
        </p>
      </div>

      {/* Stats */}
      <div className="bg-orange-500 py-10">
        <div className="max-w-4xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {STATS.map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-extrabold text-white">{s.value}</p>
              <p className="text-orange-100 text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mission */}
      <div className="max-w-3xl mx-auto px-4 py-14 text-center">
        <p className="text-orange-500 text-sm font-semibold uppercase tracking-widest mb-2">Our Mission</p>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Food That Brings People Together</h2>
        <p className="text-gray-500 text-sm leading-relaxed">
          We source the freshest local ingredients every morning and craft each dish with care. Whether you're ordering for delivery, picking up, or dining with us in person, we want every meal to feel like it was made just for you.
        </p>
      </div>

      {/* Team */}
      <div className="bg-gray-50 py-14">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-orange-500 text-sm font-semibold uppercase tracking-widest mb-1">The Team</p>
            <h2 className="text-2xl font-bold text-gray-800">Meet the People Behind DineFlow</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {TEAM.map((member) => (
              <div key={member.name} className="bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100">
                <div className="text-5xl mb-3">{member.emoji}</div>
                <p className="font-semibold text-gray-800">{member.name}</p>
                <p className="text-sm text-gray-400 mt-0.5">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="py-14 text-center">
        <h2 className="text-xl font-bold text-gray-800 mb-3">Ready to Experience DineFlow?</h2>
        <div className="flex gap-3 justify-center">
          <Link to="/menu" className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition">
            Browse Menu
          </Link>
          <Link to="/book-table" className="border border-orange-500 text-orange-500 hover:bg-orange-50 px-6 py-2.5 rounded-xl font-semibold text-sm transition">
            Book a Table
          </Link>
        </div>
      </div>
    </>
  );
}
