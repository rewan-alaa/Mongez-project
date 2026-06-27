import { Link } from 'react-router-dom';
import React, { useState } from 'react';
import { 
  FiSearch, FiCalendar, FiStar, FiCheckCircle, 
  FiClock, FiShield, FiChevronDown, FiChevronUp,
  FiFacebook, FiInstagram, FiTwitter, FiYoutube, FiCpu
} from 'react-icons/fi';
 import heroBg from '../../assets/hero-bg.jpg'; 
import Navbar from '../../components/Navbar';



// --- (Sub-components) ---

{/* اللينكات */}
<Navbar />

const ServiceCard = ({ image, title, description }) => (
  <div className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 text-center flex flex-col items-center group">
    <div className="bg-mongez-gray p-5 rounded-2xl mb-6 group-hover:bg-blue-50 transition-colors w-24 h-24 flex items-center justify-center">
      <img src={image} alt={title} className="max-w-full max-h-full object-contain" />
    </div>
    <h3 className="text-2xl font-bold text-mongez-dark mb-3">{title}</h3>
    <p className="text-mongez-text leading-relaxed">{description}</p>
  </div>
);

const StepCard = ({ number, title, description, icon: Icon, colorClass }) => (
  <div className="flex flex-col items-center text-center relative px-4">
    <div className={`w-20 h-20 rounded-2xl ${colorClass} flex items-center justify-center text-white text-3xl mb-6 shadow-lg relative z-10`}>
      <Icon />
    </div>
    <span className="text-green-500 font-bold text-sm mb-2 uppercase tracking-widest">Step {number}</span>
    <h4 className="text-xl font-bold text-mongez-dark mb-3">{title}</h4>
    <p className="text-mongez-text text-sm leading-relaxed">{description}</p>
  </div>
);

const FeatureCard = ({ icon: Icon, title, description }) => (
  <div className="group bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col items-center text-center relative overflow-hidden">
    
    <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white mb-8 shadow-lg shadow-blue-200 transition-all duration-500  group-hover:scale-110">
      <Icon className="text-4xl" />
    </div>
    
    <h4 className="text-2xl font-bold text-mongez-dark mb-4 group-hover:text-mongez-blue transition-colors">
      {title}
    </h4>
    
    <p className="text-mongez-text leading-relaxed text-base opacity-80 group-hover:opacity-100 transition-opacity">
      {description}
    </p>

    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-1.5 bg-mongez-blue transition-all duration-500 group-hover:w-1/3 rounded-t-full"></div>
  </div>
);

const ProfessionalCard = ({ name, rating, reviews, location, service }) => (
  <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group">
    <div className="h-40 bg-blue-50 flex items-center justify-center relative">
      <div className="w-24 h-24 rounded-full bg-white shadow-inner flex items-center justify-center text-4xl font-bold text-blue-600 border-4 border-white">
        {name.charAt(0)}
      </div>
    </div>
    <div className="p-6 flex flex-col items-center text-center">
      <div className="flex items-center gap-2 mb-1">
        <h4 className="text-lg font-bold text-mongez-dark">{name}</h4>
        <FiCheckCircle className="text-green-500 fill-green-50" />
      </div>
      <div className="flex items-center gap-1 text-yellow-500 mb-4 text-sm">
        <FiStar className="fill-current" />
        <span className="font-bold text-mongez-dark">{rating}</span>
        <span className="text-mongez-text">({reviews})</span>
      </div>
      <div className="flex items-center gap-1 text-mongez-text text-sm mb-4">
        <span className="opacity-70">📍 {location}</span>
      </div>
      <span className="bg-blue-50 text-mongez-blue text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full mb-6">
        {service}
      </span>
      <button className="w-full bg-white border-2 border-blue-400 text-black py-3 rounded-2xl font-bold hover:bg-blue-400 hover:text-white transition-all duration-300 flex items-center justify-center gap-2 group-hover:translate-y-[-2px]">
        <FiCalendar />
        Book Now
      </button>
    </div>
  </div>
);

const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="mb-4 border-b border-gray-200 pb-4">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-4 text-left transition-all"
      >
        <span className={`text-lg font-medium ${isOpen ? 'text-blue-400' : 'text-black'}`}>{question}</span>
        {isOpen ? <FiChevronUp className="text-blue-400" /> : <FiChevronDown className="text-gray-400" />}
      </button>
      {isOpen && <p className="text-gray-600 leading-relaxed pb-2 animate-fadeIn">{answer}</p>}
    </div>
  );
};

// ----------------------------------------------------------------

const LandingPage = () => {
  return (
    <div className="font-sans text-black ">
      <Navbar />

 {/* 1. Hero Section */}
<section className="relative h-screen bg-mongez-dark flex items-center px-6 md:px-20 overflow-hidden">
  <img 
    src={heroBg} 
    alt="Hero Background" 
    className="absolute inset-0 w-full h-full object-cover z-0" 
  />
  <div className="absolute inset-0 bg-black/30 z-10"></div>
  <div className="relative z-20 max-w-3xl text-white">
    <h1 className="text-7xl md:text-9xl font-bold font-serif mb-6 tracking-tighter">Mongez</h1>
    <p className="text-2xl md:text-4xl font-light mb-2 tracking-[0.2em] text-blue-400 uppercase font-sans">Smart & Effortless</p>
    <p className="text-xl md:text-3xl font-medium mb-2">Home Services</p>
    <p className="text-xl md:text-3xl font-medium mb-2">ANYTIME & ANYWHERE</p>
  </div>
</section>

{/* 2. Services Section */}
<section className="py-24 px-6 md:px-20 bg-gray-50">
  <div className="text-center mb-20">
    <h2 className="text-4xl font-black mb-6 uppercase">How Can We <span className="text-blue-600">Help</span> ?</h2>
    <p className="text-gray-600 text-xl max-w-3xl mx-auto font-light italic">
      We fix the most common issues in your home fast, ensuring your home runs smoothly and efficiently again
    </p>
  </div>
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
    <ServiceCard image="/plumbing.png" title="Plumbing" description="Fixing leaks, pipes, drains, and all water system problems in your home" />
    <ServiceCard image="/carpenter.png" title="Carpentry" description="Building, repairing, or installing wooden doors, windows, furniture, and cabinets" />
    <ServiceCard image="/electric.png" title="Electrical" description="Installing and repairing electrical wiring, switches, outlets, and home electrical issues" />
    <ServiceCard image="/cleaning.png" title="Cleaning" description="Deep cleaning for homes, kitchens, bathrooms, floors, and regular housekeeping" />
    <ServiceCard image="/appliance.png" title="Appliance Repair" description="Repairing home appliances like washing machines, fridges, ovens, and ACs" />
    <ServiceCard image="/painting.png" title="Painting" description="Painting, coating, and finishing walls, ceilings, and buildings to enhance appearance" />
  </div>
</section>


      {/* 3. How It Works Section */}
      <section id="how-it-works" className="py-24 px-6 md:px-20 bg-white">
        <div className="text-center mb-20">
          <h2 className="text-4xl font-extrabold text-mongez-dark mb-4">How It <span className="text-blue-600">Works</span> ?</h2>
          <p className="text-gray-600 text-lg italic font-light">From request to completion in four simple steps</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 relative">
          <div className="hidden lg:block absolute top-10 left-0 w-full h-0.5 bg-gray-100 z-0"></div>
          <StepCard number="1" title="Describe Your Need" description="Tell us what service you need and when you need it." icon={FiSearch} colorClass="bg-blue-500" />
          <StepCard number="2" title="AI Finds Best Match" description="Our AI analyzes ratings, availability, and experience to find the perfect provider." icon={FiCpu} colorClass="bg-green-500" />
          <StepCard number="3" title="Book & Track" description="Confirm your booking and track the service in real time." icon={FiCalendar} colorClass="bg-purple-500" />
          <StepCard number="4" title="Rate & Improve" description="Leave a review. Your feedback trains our AI to make even better matches." icon={FiStar} colorClass="bg-orange-500" />
        </div>
      </section>


      {/* 4. Why Choose Us Section */}
      <section className="py-24 px-6 md:px-20 bg-gray-50">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-extrabold text-mongez-dark mb-4 tracking-tight">Why Choose <span className="text-blue-600">Mongez</span></h2>
          <p className="text-gray-600 text-lg">Experience the future of home services with our AI-powered platform</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard icon={FiShield} title="Verified Providers" description="All service providers are thoroughly vetted and verified" />
          <FeatureCard icon={FiCpu} title="AI-Powered Matching" description="Get matched with the best provider using smart algorithms" />
          <FeatureCard icon={FiClock} title="Real-Time Tracking" description="Track your service progress in real-time from start to finish" />
          <FeatureCard icon={FiCheckCircle} title="Quality Guarantee" description="100% satisfaction guarantee on all services booked" />
        </div>
      </section>

 {/* 5. Professionals CTA Section */}
<section className="py-16 px-6 md:px-20">
  <div className="bg-dark rounded-[3rem] p-12 relative overflow-hidden flex flex-col items-center text-center min-h-[500px] justify-center">
    
    <img 
      src="/filters.jpg"  
      alt="Professional worker" 
      className="absolute inset-0 w-full h-full object-cover z-0" 
    />
    
    {/* black layer */}
    <div className="absolute inset-0 bg-black/50 z-10"></div>

    <div className="relative z-20 bg-white/5 backdrop-blur-sm p-10 rounded-[2.5rem] border border-white/20 max-w-2xl">
      <h3 className="text-xl md:text-5xl font-bold text-white mb-6 leading-tight">
        Find the Right Professional <br /> for Your Job
      </h3>
      <p className="text-white/80 mb-8 text-xl font-light">
        Filter service providers by distance, price, and customer ratings to get the best match.
      </p>
      <button className="border border-white text-white px-12 py-4 rounded-2xl font-bold hover:bg-white hover:text-black transition-all duration-300 shadow-xl shadow-blue-900/20">
        Find Now!
      </button>
    </div>
  </div>
</section>

      {/* 6. Top-Rated Professionals */}
      <section className="py-24 px-6 md:px-20 bg-white">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-extrabold text-mongez-dark mb-4">Top-Rated Professionals</h2>
          <p className="text-gray-600 text-md">Handpicked based on customer satisfaction and ratings</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <ProfessionalCard name="Ahmed Al-Rashid" rating={4.9} reviews={127} location="Downtown" service="Electrical" />
          <ProfessionalCard name="Maria Johnson" rating={4.9} reviews={78} location="Eastside" service="Painting" />
          <ProfessionalCard name="Sarah Martinez" rating={4.8} reviews={89} location="Midtown" service="Cleaning" />
          <ProfessionalCard name="Adel Hassan" rating={4.8} reviews={63} location="New cairo" service="Carpentery" />
        </div>
      </section>

      {/* 7. FAQ Section */}
      <section className="py-24 px-6 md:px-20 bg-white grid grid-cols-1 lg:grid-cols-2 gap-20">
        <div>
          <div className="bg-gray-50 p-10 rounded-3xl">
            <FAQItem question="What makes Mongez different from other repair services?" answer="Mongez connects you with verified professionals and smart matching based on distance, price, and customer ratings." />
            <FAQItem question="What types of Services are available?" answer="Plumbing, electrical work, carpentry, painting, cleaning , repair appliance" />
            <FAQItem question="How does Mongez help me choose the right professional?" answer="Mongez uses smart filters that allow you to compare service providers based on distance, price, and customer ratings, helping you find the best match for your needs quickly and easily." />
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <h2 className="text-5xl font-bold text-black mb-4">Questions <br/><span className="text-blue-600">Answered FAQ</span></h2>
          <p className="text-gray-600 text-lg mb-8">Our expert technicians provide professional, and caring appliance repair service you can always trust.</p>
          <button className="border border-blue-600 text-black w-fit px-8 py-4 rounded-2xl font-bold  hover:bg-blue-600 hover:text-white transition-all mb-12">
            View All FAQ
          </button>
          
          
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="bg-white pt-24 pb-12 px-6 md:px-20 border-t border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
          <div className="col-span-1 lg:col-span-1">
            <h3 className="text-3xl font-bold mb-6">Mongez</h3>
            <p className="text-mongez-text mb-8 leading-relaxed">Mongez connects you with trusted local professionals for all your home services quickly, easily, and reliably.</p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-mongez-dark hover:bg-blue-600 hover:text-white transition"><FiFacebook /></a>
              <a href="#" className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-mongez-dark hover:bg-blue-600 hover:text-white transition"><FiInstagram /></a>
              <a href="#" className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-mongez-dark hover:bg-blue-600 hover:text-white transition"><FiTwitter /></a>
              <a href="#" className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-mongez-dark hover:bg-blue-600 hover:text-white transition"><FiYoutube /></a>
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-6 uppercase text-sm tracking-widest">Company</h4>
            <ul className="space-y-4 text-mongez-text">
              <li><a href="#" className="hover:text-blue-600 transition">Home</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">About Us</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Contact Us</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-6 uppercase text-sm tracking-widest">Services</h4>
            <ul className="space-y-4 text-mongez-text">
              <li><a href="#" className="hover:text-blue-600 transition">Plumbing</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Carpentry</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Electrical</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Appliance Repair</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Painting</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Cleaning</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-6 uppercase text-sm tracking-widest">Resources</h4>
            <ul className="space-y-4 text-mongez-text">
              <li><a href="#" className="hover:text-blue-600 transition">FAQ</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Terms & Conditions</a></li>
            </ul>
          </div>
        </div>
        <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-600">
          <p>© 2026 Mongez. All rights reserved.</p>
          <a href="#" className="hover:text-blue-600 transition">Privacy Policy</a>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;