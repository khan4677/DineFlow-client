import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 text-sm pt-10 pb-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        <div>
          <h3 className="text-white text-lg font-bold mb-2">Dine<span className="text-orange-400">Flow</span></h3>
          <p className="text-gray-500 text-sm">A modern dining experience — great food, seamless service.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-2">Quick Links</h4>
          <ul className="space-y-1">
            {["/menu", "/book-table", "/about", "/contact"].map((path) => (
              <li key={path}><Link to={path} className="hover:text-orange-400 capitalize">{path.replace("/", "").replace("-", " ")}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-2">Contact</h4>
          <p>Dhanmondi, Dhaka, Bangladesh</p>
          <p>+880 1700 000000</p>
          <p>hello@dineflow.com</p>
        </div>
      </div>
      <div className="border-t border-gray-800 pt-4 text-center text-gray-600 text-xs">
        © {new Date().getFullYear()} DineFlow. All rights reserved.
      </div>
    </footer>
  );
}
