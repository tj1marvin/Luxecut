
import React, { useState } from 'react';
import { SERVICES, TIME_SLOTS } from '../constants';
import { Service, Stylist, Appointment } from '../types';
import { CheckCircle2, Clock, User, ChevronRight, Calendar as CalendarIcon, Star, X, ShieldAlert } from 'lucide-react';

interface BookingFlowProps {
  onComplete: (appointment: Appointment) => void;
  stylists: Stylist[];
}

const BookingFlow: React.FC<BookingFlowProps> = ({ onComplete, stylists }) => {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedStylist, setSelectedStylist] = useState<Stylist | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [customer, setCustomer] = useState({ name: '', email: '' });
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleNext = () => setStep(step + 1);
  const handleBack = () => setStep(step - 1);

  const isStepValid = () => {
    if (step === 1) return !!selectedService;
    if (step === 2) return !!selectedStylist;
    if (step === 3) return !!date && !!time;
    if (step === 4) return !!customer.name && !!customer.email;
    return false;
  };

  const finalize = () => {
    if (selectedService && selectedStylist) {
      const appt: Appointment = {
        id: Math.random().toString(36).substr(2, 9),
        serviceId: selectedService.id,
        stylistId: selectedStylist.id,
        date,
        time,
        customerName: customer.name,
        customerEmail: customer.email,
        status: 'confirmed'
      };
      onComplete(appt);
      setShowConfirmModal(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 transition-colors duration-300">
      <div className="mb-12">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                step >= s 
                  ? 'bg-black dark:bg-amber-600 border-black dark:border-amber-600 text-white' 
                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-400'
              }`}>
                {step > s ? <CheckCircle2 className="h-6 w-6" /> : s}
              </div>
              <span className={`text-xs mt-2 font-medium ${step >= s ? 'text-black dark:text-white' : 'text-gray-400'}`}>
                {['Service', 'Stylist', 'Time', 'Confirm'][s-1]}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl shadow-gray-100 dark:shadow-black/20 p-8 border border-gray-100 dark:border-gray-700 min-h-[500px] flex flex-col">
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-2xl font-serif mb-6 dark:text-white">Select a Service</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {SERVICES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedService(s)}
                  className={`text-left p-6 rounded-2xl border-2 transition-all ${
                    selectedService?.id === s.id 
                      ? 'border-amber-600 bg-amber-50/50 dark:bg-amber-900/10' 
                      : 'border-gray-100 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-gray-900 dark:text-gray-100">{s.name}</h3>
                    <span className="text-amber-600 dark:text-amber-500 font-bold">${s.price}</span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{s.description}</p>
                  <div className="flex items-center text-xs text-gray-400">
                    <Clock className="h-3 w-3 mr-1" /> {s.duration} mins
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-2xl font-serif mb-6 dark:text-white">Choose Your Stylist</h2>
            <div className="grid sm:grid-cols-3 gap-6">
              {stylists.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedStylist(s)}
                  className={`text-center p-6 rounded-2xl border-2 transition-all ${
                    selectedStylist?.id === s.id 
                      ? 'border-amber-600 bg-amber-50/50 dark:bg-amber-900/10' 
                      : 'border-gray-100 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <img src={s.image} alt={s.name} className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-white dark:border-gray-700 shadow-sm" />
                  <h3 className="font-bold text-gray-900 dark:text-gray-100">{s.name}</h3>
                  <p className="text-sm text-amber-600 dark:text-amber-500 mb-1">{s.role}</p>
                  <div className="flex items-center justify-center gap-1 mb-2">
                    <Star className="h-3 w-3 text-amber-500 fill-current" />
                    <span className="text-xs font-bold dark:text-gray-300">{s.rating}</span>
                  </div>
                  <div className="flex flex-wrap justify-center gap-1">
                    {s.specialties.map((spec) => (
                      <span key={spec} className="text-[10px] bg-gray-100 dark:bg-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-full">{spec}</span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-2xl font-serif mb-6 dark:text-white">Select Date & Time</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Date</label>
                <input
                  type="date"
                  className="w-full p-4 bg-white dark:bg-gray-900 border-2 border-gray-100 dark:border-gray-700 rounded-xl focus:border-amber-600 dark:focus:border-amber-500 focus:outline-none dark:text-white transition-colors"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Available Times</label>
                <div className="grid grid-cols-2 gap-2">
                  {TIME_SLOTS.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTime(t)}
                      className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                        time === t 
                          ? 'border-amber-600 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-500' 
                          : 'border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 text-gray-600 dark:text-gray-400'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-2xl font-serif mb-6 dark:text-white">Your Details</h2>
            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  className="w-full p-4 bg-white dark:bg-gray-900 border-2 border-gray-100 dark:border-gray-700 rounded-xl focus:border-amber-600 dark:focus:border-amber-500 focus:outline-none dark:text-white"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="john@example.com"
                  className="w-full p-4 bg-white dark:bg-gray-900 border-2 border-gray-100 dark:border-gray-700 rounded-xl focus:border-amber-600 dark:focus:border-amber-500 focus:outline-none dark:text-white"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                />
              </div>

              <div className="mt-8 p-6 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                <h4 className="font-bold mb-3 flex items-center gap-2 dark:text-white">
                  <CheckCircle2 className="h-4 w-4 text-green-600" /> Appointment Summary
                </h4>
                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex justify-between"><span>Service:</span> <span className="font-medium text-gray-900 dark:text-white">{selectedService?.name}</span></div>
                  <div className="flex justify-between"><span>Stylist:</span> <span className="font-medium text-gray-900 dark:text-white">{selectedStylist?.name}</span></div>
                  <div className="flex justify-between"><span>Date:</span> <span className="font-medium text-gray-900 dark:text-white">{date}</span></div>
                  <div className="flex justify-between"><span>Time:</span> <span className="font-medium text-gray-900 dark:text-white">{time}</span></div>
                  <div className="flex justify-between pt-2 border-t border-gray-200 dark:border-gray-700 mt-2 font-bold text-gray-900 dark:text-white">
                    <span>Total:</span> <span>${selectedService?.price}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-auto pt-10 flex justify-between gap-4">
          {step > 1 ? (
            <button
              onClick={handleBack}
              className="px-8 py-3 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
            >
              Back
            </button>
          ) : <div />}
          
          <button
            onClick={step === 4 ? () => setShowConfirmModal(true) : handleNext}
            disabled={!isStepValid()}
            className="flex-1 max-w-[200px] bg-black dark:bg-amber-600 text-white px-8 py-4 rounded-full font-bold hover:bg-amber-600 dark:hover:bg-amber-700 disabled:opacity-30 transition-all flex items-center justify-center gap-2"
          >
            {step === 4 ? 'Book Appointment' : 'Continue'}
            {step < 4 && <ChevronRight className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300" 
            onClick={() => setShowConfirmModal(false)}
          />
          <div className="relative bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-300 border border-gray-100 dark:border-gray-700">
            <div className="p-8 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50">
              <div className="flex items-center gap-3">
                <div className="bg-amber-600 p-2 rounded-xl">
                  <ShieldAlert className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-xl font-serif dark:text-white">Confirm Booking</h3>
              </div>
              <button onClick={() => setShowConfirmModal(false)} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors">
                <X className="h-5 w-5 dark:text-gray-400" />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              <p className="text-gray-500 dark:text-gray-400">
                Please review your appointment details carefully before finalizing your booking.
              </p>
              
              <div className="space-y-3 bg-gray-50 dark:bg-gray-900/50 p-6 rounded-3xl border border-gray-100 dark:border-gray-700">
                <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-800">
                  <span className="text-sm text-gray-500">Service</span>
                  <span className="font-bold dark:text-white">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-800">
                  <span className="text-sm text-gray-500">Stylist</span>
                  <span className="font-bold dark:text-white">{selectedStylist?.name}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-800">
                  <span className="text-sm text-gray-500">Date</span>
                  <span className="font-bold dark:text-white">{date}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-800">
                  <span className="text-sm text-gray-500">Time</span>
                  <span className="font-bold dark:text-white">{time}</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-lg font-serif text-amber-600">Total Price</span>
                  <span className="text-2xl font-bold dark:text-white">${selectedService?.price}</span>
                </div>
              </div>
              
              <div className="flex gap-4">
                <button 
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-4 rounded-full border border-gray-200 dark:border-gray-700 font-bold dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Edit Details
                </button>
                <button 
                  onClick={finalize}
                  className="flex-1 py-4 rounded-full bg-black dark:bg-amber-600 text-white font-bold hover:bg-amber-600 dark:hover:bg-amber-700 transition-all shadow-lg shadow-black/10 dark:shadow-amber-600/20"
                >
                  Confirm & Book
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingFlow;
