import { Link } from "react-router-dom";

export default function CallToAction() {
  return (
    <section className="bg-orange-500 py-14">
      <div className="max-w-3xl mx-auto px-4 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">Ready to Dine With Us?</h2>
        <p className="text-orange-100 text-sm mb-6">Book your table or order online — we're ready when you are.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/book-table" className="bg-white text-orange-500 hover:bg-orange-50 px-6 py-2.5 rounded-xl font-semibold text-sm transition">
            Book a Table
          </Link>
          <Link to="/menu" className="border border-white text-white hover:bg-orange-600 px-6 py-2.5 rounded-xl font-semibold text-sm transition">
            Browse Menu
          </Link>
        </div>
      </div>
    </section>
  );
}
