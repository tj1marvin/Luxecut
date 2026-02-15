
import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import BookingFlow from './components/BookingFlow';
import AIStylist from './components/AIStylist';
import AdminDashboard from './components/AdminDashboard';
import { View, Appointment, Stylist } from './types';
import { SERVICES, STYLISTS } from './constants';
import { Scissors, ArrowRight, ShieldCheck, Clock, Award, Star } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('home');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  // Compute dynamic stylist ratings based on initial rating + new appointment ratings
  const dynamicStylists = useMemo(() => {
    return STYLISTS.map(stylist => {
      const stylistAppts = appointments.filter(a => a.stylistId === stylist.id && a.rating !== undefined);
      if (stylistAppts.length === 0) return stylist;
      
      const totalRatings = stylistAppts.reduce((sum, a) => sum + (a.rating || 0), 0);
      const avgRating = (stylist.rating + totalRatings) / (1 + stylistAppts.length);
      return { ...stylist, rating: parseFloat(avgRating.toFixed(1)) };
    });
  }, [appointments]);

  // Simple hash-based routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (['home', 'booking', 'ai-stylist', 'admin'].includes(hash)) {
        setCurrentView(hash as View);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Initial check
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    window.location.hash = currentView;
    window.scrollTo(0, 0);
  }, [currentView]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const handleBookingComplete = (appt: Appointment) => {
    setAppointments(prev => [appt, ...prev]);
    setCurrentView('home');
    alert(`Success! Appointment confirmed for ${appt.date} at ${appt.time}.`);
  };

  const handleCancelAppointment = (id: string) => {
    setAppointments(prev => prev.map(appt => 
      appt.id === id ? { ...appt, status: 'cancelled' } : appt
    ));
  };

  const handleCompleteAppointment = (id: string) => {
    setAppointments(prev => prev.map(appt => 
      appt.id === id ? { ...appt, status: 'completed' } : appt
    ));
  };

  const handleRateAppointment = (id: string, rating: number) => {
    setAppointments(prev => prev.map(appt => 
      appt.id === id ? { ...appt, rating } : appt
    ));
  };

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return <HomeView 
          onBook={() => setCurrentView('booking')} 
          onAI={() => setCurrentView('ai-stylist')} 
          stylists={dynamicStylists}
        />;
      case 'booking':
        return <BookingFlow onComplete={handleBookingComplete} stylists={dynamicStylists} />;
      case 'ai-stylist':
        return <AIStylist />;
      case 'admin':
        return <AdminDashboard 
          appointments={appointments} 
          onCancelAppointment={handleCancelAppointment} 
          onCompleteAppointment={handleCompleteAppointment}
          onRateAppointment={handleRateAppointment}
          isDarkMode={isDarkMode} 
          stylists={dynamicStylists}
        />;
      default:
        return <HomeView onBook={() => setCurrentView('booking')} onAI={() => setCurrentView('ai-stylist')} stylists={dynamicStylists} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] dark:bg-[#0f1115] text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-300">
      <Header currentView={currentView} setCurrentView={setCurrentView} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      <main className="flex-grow">
        {renderContent()}
      </main>
      <Footer />
    </div>
  );
};

const HomeView: React.FC<{ onBook: () => void; onAI: () => void; stylists: Stylist[] }> = ({ onBook, onAI, stylists }) => (
  <div className="animate-in fade-in duration-700">
    {/* Hero Section */}
    <section className="relative h-[85vh] flex items-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=2000" 
          className="w-full h-full object-cover" 
          alt="Luxury Barber Shop"
        />
        <div className="absolute inset-0 bg-black/50 dark:bg-black/70" />
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-amber-600/20 backdrop-blur-md border border-amber-600/30 px-4 py-2 rounded-full mb-6">
            <Scissors className="h-4 w-4 text-amber-500" />
            <span className="text-amber-100 text-sm font-medium">New AI Styling Feature Now Live</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-serif text-white mb-8 tracking-tight">
            Elevate Your <span className="italic text-amber-500">Style</span>
          </h1>
          <p className="text-xl text-gray-200 mb-10 max-w-xl leading-relaxed">
            Experience the perfect blend of traditional craftsmanship and modern AI styling recommendations. Book your transformation today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={onBook}
              className="bg-amber-600 hover:bg-amber-700 text-white px-10 py-5 rounded-full font-bold text-lg transition-all flex items-center justify-center gap-2"
            >
              Book Appointment <ArrowRight className="h-5 w-5" />
            </button>
            <button 
              onClick={onAI}
              className="bg-white hover:bg-gray-100 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 text-black px-10 py-5 rounded-full font-bold text-lg transition-all border border-white dark:border-gray-700"
            >
              Try AI Stylist
            </button>
          </div>
        </div>
      </div>
    </section>

    {/* Features Section */}
    <section className="py-24 bg-white dark:bg-[#0f1115]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-serif mb-4 dark:text-white">Why LuxeCut?</h2>
          <div className="h-1 w-20 bg-amber-600 mx-auto" />
        </div>
        
        <div className="grid md:grid-cols-3 gap-12">
          {[
            { icon: ShieldCheck, title: 'Master Craftsmanship', text: 'Our barbers have over 10+ years of experience in classical and modern cutting techniques.' },
            { icon: Clock, title: 'Smart Scheduling', text: 'Real-time availability and instant confirmation. No more phone tag for your next trim.' },
            { icon: Award, title: 'AI-Powered Vision', text: 'Not sure what you want? Our AI analyzes your face shape to suggest the most flattering styles.' },
          ].map((feature, i) => (
            <div key={i} className="text-center group">
              <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-amber-600 transition-colors">
                <feature.icon className="h-8 w-8 text-amber-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold mb-3 dark:text-gray-100">{feature.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{feature.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Services Showcase */}
    <section className="py-24 bg-gray-50 dark:bg-gray-900/50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-4xl font-serif mb-2 dark:text-white">Our Menu</h2>
            <p className="text-gray-500 dark:text-gray-400">Premium treatments for the modern individual.</p>
          </div>
          <button onClick={onBook} className="text-amber-600 font-bold hover:underline">View All Services</button>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SERVICES.slice(0, 3).map((service) => (
            <div key={service.id} className="bg-white dark:bg-gray-800 p-8 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl dark:hover:shadow-black/20 transition-all cursor-pointer" onClick={onBook}>
              <div className="flex justify-between items-start mb-6">
                <span className="text-xs font-bold uppercase tracking-widest text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-full">{service.category}</span>
                <span className="text-2xl font-serif text-gray-900 dark:text-white">${service.price}</span>
              </div>
              <h3 className="text-xl font-bold mb-3 dark:text-gray-100">{service.name}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">{service.description}</p>
              <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                <Clock className="h-4 w-4" /> {service.duration} Minutes
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Stylists Section */}
    <section className="py-24 bg-white dark:bg-[#0f1115]">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-4xl font-serif mb-12 text-center dark:text-white">Meet the Experts</h2>
        <div className="grid sm:grid-cols-3 gap-8">
          {stylists.map((s) => (
            <div key={s.id} className="relative group overflow-hidden rounded-3xl aspect-[3/4]">
              <img src={s.image} alt={s.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                <div className="flex items-center gap-1 text-amber-500 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < Math.floor(s.rating) ? 'fill-current' : 'text-gray-500/50'}`} />
                  ))}
                  <span className="text-white text-xs ml-2 font-bold">{s.rating}</span>
                </div>
                <h3 className="text-2xl font-serif mb-1">{s.name}</h3>
                <p className="text-amber-500 text-sm font-medium mb-4">{s.role}</p>
                <div className="flex flex-wrap gap-2">
                  {s.specialties.map(spec => (
                    <span key={spec} className="text-[10px] uppercase tracking-wider bg-white/20 backdrop-blur-md px-2 py-1 rounded-md">{spec}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA Banner */}
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-black dark:bg-gray-900 rounded-[2.5rem] p-12 md:p-20 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-600/20 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-600/20 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <h2 className="text-4xl md:text-5xl font-serif text-white mb-8 relative z-10">Ready for your best look yet?</h2>
          <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
            <button 
              onClick={onBook}
              className="bg-amber-600 hover:bg-amber-700 text-white px-10 py-5 rounded-full font-bold transition-all"
            >
              Book My Appointment
            </button>
            <button 
              onClick={onAI}
              className="bg-transparent hover:bg-white/10 text-white border-2 border-white/20 px-10 py-5 rounded-full font-bold transition-all"
            >
              Get Style Advice
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
);

const Footer: React.FC = () => (
  <footer className="bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 pt-20 pb-10 transition-colors duration-300">
    <div className="max-w-7xl mx-auto px-4">
      <div className="grid md:grid-cols-4 gap-12 mb-16">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <div className="bg-black dark:bg-amber-600 p-2 rounded-lg">
              <Scissors className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-serif tracking-tight dark:text-white">LuxeCut</span>
          </div>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm mb-8">
            The modern grooming destination that combines heritage barbering with cutting-edge technology for the ultimate styling experience.
          </p>
          <div className="flex gap-4">
            {['Twitter', 'Instagram', 'Facebook'].map(social => (
              <a key={social} href="#" className="text-gray-400 hover:text-amber-600 dark:hover:text-amber-500 font-medium transition-colors">{social}</a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-bold mb-6 dark:text-gray-100">Location</h4>
          <p className="text-gray-500 dark:text-gray-400 mb-2">123 Styling Blvd.</p>
          <p className="text-gray-500 dark:text-gray-400 mb-2">Design District</p>
          <p className="text-gray-500 dark:text-gray-400">Milan, IT 20121</p>
        </div>
        <div>
          <h4 className="font-bold mb-6 dark:text-gray-100">Hours</h4>
          <div className="space-y-2 text-gray-500 dark:text-gray-400">
            <div className="flex justify-between"><span>Mon - Fri</span> <span>9:00 - 19:00</span></div>
            <div className="flex justify-between"><span>Saturday</span> <span>10:00 - 17:00</span></div>
            <div className="flex justify-between"><span>Sunday</span> <span>Closed</span></div>
          </div>
        </div>
      </div>
      <div className="pt-8 border-t border-gray-100 dark:border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-400">
        <p>&copy; 2025 LuxeCut AI Salon. All rights reserved.</p>
        <div className="flex gap-8">
          <a href="#" className="hover:text-amber-600 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-amber-600 transition-colors">Terms of Service</a>
        </div>
      </div>
    </div>
  </footer>
);

export default App;
