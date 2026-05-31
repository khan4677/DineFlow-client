import { Link } from "react-router-dom";

export default function HeroBanner() {
  return (
    <section className="bg-gradient-to-br from-orange-50 to-amber-50 py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center gap-10">
        <div className="flex-1 text-center md:text-left">
          <p className="text-orange-500 font-semibold text-sm uppercase tracking-widest mb-3">Welcome to DineFlow</p>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 leading-tight mb-4">
            Great Food,<br />
            <span className="text-orange-500">Seamless Experience</span>
          </h1>
          <p className="text-gray-500 text-base mb-6 max-w-md mx-auto md:mx-0">
            Fresh ingredients, bold flavors, and a dining experience designed around you. Order online or book your table today.
          </p>
          <div className="flex gap-3 justify-center md:justify-start">
            <Link to="/menu" className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition">
              Order Now
            </Link>
            <Link to="/book-table" className="border border-orange-500 text-orange-500 hover:bg-orange-50 px-6 py-2.5 rounded-xl font-semibold text-sm transition">
              Book a Table
            </Link>
          </div>
        </div>
        <div className="flex-1 flex justify-center">
          <div className="w-64 h-64 md:w-80 md:h-80 rounded-full bg-orange-100 flex items-center justify-center text-8xl shadow-inner">
            🍽️
          </div>
        </div>
      </div>
    </section>
  );
}
