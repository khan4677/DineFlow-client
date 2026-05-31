import { Helmet } from "react-helmet-async";
import HeroBanner from "../../components/home/HeroBanner";
import FeaturedMenu from "../../components/home/FeaturedMenu";
import WhyChooseUs from "../../components/home/WhyChooseUs";
import TestimonialSlider from "../../components/home/TestimonialSlider";
import CallToAction from "../../components/home/CallToAction";

export default function Home() {
  return (
    <>
      <Helmet><title>DineFlow — Great Food, Seamless Experience</title></Helmet>
      <HeroBanner />
      <FeaturedMenu />
      <WhyChooseUs />
      <TestimonialSlider />
      <CallToAction />
    </>
  );
}
