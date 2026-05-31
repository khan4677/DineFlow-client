import { Helmet } from "react-helmet-async";
import BookingForm from "../../components/booking/BookingForm";

export default function BookTable() {
  return (
    <>
      <Helmet><title>Book a Table — DineFlow</title></Helmet>

      <div className="bg-orange-50 py-12 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Reserve Your Table</h1>
        <p className="text-gray-500 text-sm">Choose your date, time and we'll have it ready for you</p>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          <BookingForm />
        </div>
      </div>
    </>
  );
}
