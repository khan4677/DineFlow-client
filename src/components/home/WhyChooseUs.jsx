const features = [
    { icon: "🥗", title: "Fresh Ingredients", desc: "We source locally every morning for the freshest possible flavors." },
    { icon: "⚡", title: "Fast Delivery", desc: "Your order delivered hot to your door in 40 minutes or less." },
    { icon: "📅", title: "Easy Booking", desc: "Reserve your table in seconds — no phone calls needed." },
    { icon: "⭐", title: "Top Rated", desc: "Consistently rated 4.8+ by hundreds of happy customers." },
  ];
  
  export default function WhyChooseUs() {
    return (
      <section className="py-14 bg-orange-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-orange-500 text-sm font-semibold uppercase tracking-widest mb-1">Why Us</p>
            <h2 className="text-2xl font-bold text-gray-800">Why Choose DineFlow</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-white rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition">
                <div className="text-4xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-gray-800 mb-1">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }
  