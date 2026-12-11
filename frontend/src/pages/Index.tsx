import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Facilities from "@/components/Facilities";
import Programs from "@/components/Programs";
import SocialLinks from "@/components/SocialLinks";
import Activities from "@/components/Activities";
import UpcomingEvents from "@/components/UpcomingEvents";
import FeedbackForm from "@/components/FeedbackForm";
import Footer from "@/components/Footer";
import FloatingButtons from "@/components/FloatingButtons";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      <Facilities />
      <About />
      <Programs />
      <SocialLinks />
      <Activities />
      <UpcomingEvents />
      <FeedbackForm />
      <Footer />
      <FloatingButtons />
    </div>
  );
};

export default Index;
