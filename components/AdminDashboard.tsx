
import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Appointment, Service, Stylist } from '../types';
import { SERVICES, STYLISTS, TIME_SLOTS } from '../constants';
import { 
  Users, Calendar, DollarSign, TrendingUp, XCircle, CheckCircle, 
  Star, ChevronLeft, ChevronRight, List, Calendar as CalendarIcon, 
  Mail, Loader2, Info, Clock, UserCheck, ShieldAlert 
} from 'lucide-react';

interface AdminDashboardProps {
  appointments: Appointment[];
  onCancelAppointment: (id: string) => void;
  onCompleteAppointment: (id: string) => void;
  onRateAppointment: (id: string, rating: number) => void;
  isDarkMode: boolean;
  stylists: Stylist[];
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  appointments, 
  onCancelAppointment, 
  onCompleteAppointment,
  onRateAppointment,
  isDarkMode,
  stylists
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [sendingReminders, setSendingReminders] = useState(false);

  const activeAppts = appointments.filter(appt => appt.status !== 'cancelled');
  
  const totalRevenue = activeAppts.reduce((sum, appt) => {
    const service = SERVICES.find(s => s.id === appt.serviceId);
    return sum + (service?.price || 0);
  }, 0);

  const ratedAppts = appointments.filter(a => a.rating !== undefined);
  const avgSalonRating = ratedAppts.length > 0
    ? (ratedAppts.reduce((sum, a) => sum + (a.rating || 0), 0) / ratedAppts.length).toFixed(1)
    : "N/A";

  const netBookings = activeAppts.length;

  const appointmentsByStylist = stylists.map(stylist => ({
    name: stylist.name.split(' ')[0],
    count: appointments.filter(a => a.stylistId === stylist.id && a.status !== 'cancelled').length,
    rating: stylist.rating
  }));

  const stats = [
    { label: 'Net Bookings', value: netBookings, icon: Calendar, color: 'bg-blue-500' },
    { label: 'Total Revenue', value: `$${totalRevenue}`, icon: DollarSign, color: 'bg-green-500' },
    { label: 'Avg Rating', value: avgSalonRating, icon: Star, color: 'bg-amber-500' },
    { label: 'Avg Ticket', value: `$${netBookings ? (totalRevenue / netBookings).toFixed(0) : 0}`, icon: TrendingUp, color: 'bg-purple-500' },
  ];

  const sendEmailReminders = async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    const tomorrowAppts = appointments.filter(a => a.date === tomorrowStr && a.status === 'confirmed');
    
    if (tomorrowAppts.length === 0) {
      alert("No confirmed appointments found for tomorrow.");
      return;
    }

    setSendingReminders(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log(`Sending reminders to: ${tomorrowAppts.map(a => a.customerEmail).join(', ')}`);
    alert(`Success! Reminders sent to ${tomorrowAppts.length} customers scheduled for tomorrow (${tomorrowStr}).`);
    setSendingReminders(false);
  };

  const COLORS = isDarkMode 
    ? ['#f59e0b', '#fbbf24', '#6b7280', '#4b5563']
    : ['#d97706', '#000000', '#4b5563', '#9ca3af'];

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const getApptsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return appointments.filter(a => a.date === dateStr);
  };

  const renderApptItem = (appt: Appointment) => (
    <div key={appt.id} className={`flex flex-col gap-3 p-4 rounded-2xl border transition-all ${
      appt.status === 'cancelled' 
        ? 'bg-gray-50/50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-800 opacity-60' 
        : 'bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-800'
    }`}>
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0 ${
          appt.status === 'cancelled' 
            ? 'bg-gray-200 dark:bg-gray-800 text-gray-500' 
            : appt.status === 'completed' 
              ? 'bg-green-100 dark:bg-green-900/30 text-green-700'
              : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500'
        }`}>
          {appt.customerName.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-bold truncate dark:text-gray-100 ${appt.status === 'cancelled' ? 'line-through' : ''}`}>
            {appt.customerName}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {SERVICES.find(s => s.id === appt.serviceId)?.name} • {stylists.find(s => s.id === appt.stylistId)?.name}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium dark:text-gray-200">{appt.time}</p>
          <p className="text-[10px] text-gray-400 dark:text-gray-500">{appt.date}</p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
        <div className="flex gap-2">
          {appt.status === 'confirmed' && (
            <>
              <button
                onClick={() => onCompleteAppointment(appt.id)}
                className="text-[10px] px-2 py-1 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg font-bold flex items-center gap-1 hover:bg-green-100 transition-colors"
              >
                <CheckCircle className="h-2.5 w-2.5" /> Complete
              </button>
              <button
                onClick={() => onCancelAppointment(appt.id)}
                className="text-[10px] px-2 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:text-red-600 rounded-lg font-medium shadow-sm transition-all"
              >
                Cancel
              </button>
            </>
          )}
          {appt.status === 'completed' && appt.rating === undefined && (
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-gray-400 mr-1 italic">Rate:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => onRateAppointment(appt.id, star)}
                  className="text-gray-300 hover:text-amber-500 transition-colors"
                >
                  <Star className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          )}
          {appt.status === 'completed' && appt.rating !== undefined && (
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-green-600 bg-green-50 dark:bg-green-900/20 px-1.5 py-0.5 rounded mr-1">Completed</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  className={`h-3 w-3 ${star <= (appt.rating || 0) ? 'text-amber-500 fill-current' : 'text-gray-200 dark:text-gray-700'}`} 
                />
              ))}
            </div>
          )}
          {appt.status === 'cancelled' && (
            <span className="text-[10px] px-2 py-0.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-full font-bold flex items-center gap-1">
              <XCircle className="h-2.5 w-2.5" /> Cancelled
            </span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 space-y-12 transition-colors duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-serif mb-2 dark:text-white">Salon Overview</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage client visits and monitor stylist performance.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button 
            onClick={sendEmailReminders}
            disabled={sendingReminders}
            className="flex items-center gap-2 px-6 py-2 bg-amber-600 text-white rounded-2xl text-sm font-bold shadow-lg shadow-amber-600/20 hover:bg-amber-700 transition-all disabled:opacity-50"
          >
            {sendingReminders ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Send Tomorrow's Reminders
          </button>
          
          <div className="flex items-center gap-2 p-1 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <button 
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                viewMode === 'list' ? 'bg-black text-white' : 'text-gray-500 hover:text-black dark:hover:text-white'
              }`}
            >
              <List className="h-4 w-4" /> List
            </button>
            <button 
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                viewMode === 'calendar' ? 'bg-black text-white' : 'text-gray-500 hover:text-black dark:hover:text-white'
              }`}
            >
              <CalendarIcon className="h-4 w-4" /> Calendar
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4 transition-all">
            <div className={`${stat.color} p-3 rounded-2xl`}>
              <stat.icon className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-xs text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wider">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {viewMode === 'list' ? (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Chart Section */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-8 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h3 className="text-xl font-serif mb-8 dark:text-white">Volume & Average Rating</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={appointmentsByStylist}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#374151" : "#f3f4f6"} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: isDarkMode ? '#9ca3af' : '#9ca3af', fontSize: 12}} 
                    dy={10} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: isDarkMode ? '#9ca3af' : '#9ca3af', fontSize: 12}} 
                  />
                  <Tooltip 
                    cursor={{fill: isDarkMode ? '#1f2937' : '#f9fafb'}}
                    contentStyle={{
                      borderRadius: '16px', 
                      border: 'none', 
                      backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                      color: isDarkMode ? '#ffffff' : '#000000',
                      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'
                    }}
                    formatter={(value, name) => [value, name === 'count' ? 'Bookings' : 'Rating']}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={40}>
                    {appointmentsByStylist.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
            <h3 className="text-xl font-serif mb-6 dark:text-white">Appointment Log</h3>
            <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {appointments.length === 0 ? (
                <p className="text-gray-400 dark:text-gray-500 text-center py-10">No appointments yet.</p>
              ) : (
                appointments.map((appt) => renderApptItem(appt))
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
          <div className="p-8 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-serif dark:text-white">{monthNames[month]} {year}</h2>
              <div className="flex gap-1">
                <button onClick={prevMonth} className="p-2 hover:bg-white dark:hover:bg-gray-800 rounded-full transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700">
                  <ChevronLeft className="h-5 w-5 dark:text-gray-300" />
                </button>
                <button onClick={nextMonth} className="p-2 hover:bg-white dark:hover:bg-gray-800 rounded-full transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700">
                  <ChevronRight className="h-5 w-5 dark:text-gray-300" />
                </button>
              </div>
            </div>
            <button 
              onClick={() => setCurrentDate(new Date())}
              className="text-xs font-bold uppercase tracking-widest text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-4 py-2 rounded-full hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-all"
            >
              Today
            </button>
          </div>
          
          <div className="grid lg:grid-cols-4 divide-x divide-gray-100 dark:divide-gray-700">
            <div className="lg:col-span-3 p-8">
              <div className="grid grid-cols-7 gap-px mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-xs font-bold text-gray-400 uppercase tracking-widest py-2">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {[...Array(firstDay)].map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square" />
                ))}
                {[...Array(daysInMonth)].map((_, i) => {
                  const dayNum = i + 1;
                  const dayAppts = getApptsForDay(dayNum);
                  const isToday = new Date().toDateString() === new Date(year, month, dayNum).toDateString();
                  const isSelected = selectedDay === dayNum;

                  return (
                    <button
                      key={dayNum}
                      onClick={() => setSelectedDay(dayNum)}
                      className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center transition-all border-2 ${
                        isSelected 
                          ? 'border-amber-600 bg-amber-50/30 dark:bg-amber-900/10' 
                          : 'border-transparent hover:border-gray-100 dark:hover:border-gray-700 hover:bg-gray-50/50 dark:hover:bg-gray-900/50'
                      }`}
                    >
                      <span className={`text-sm font-bold ${
                        isToday ? 'bg-amber-600 text-white w-7 h-7 flex items-center justify-center rounded-full' : 'dark:text-gray-300'
                      }`}>
                        {dayNum}
                      </span>
                      <div className="flex gap-1 mt-1.5 flex-wrap justify-center px-1">
                        {dayAppts.slice(0, 4).map((a, idx) => (
                          <div 
                            key={a.id} 
                            className={`w-1.5 h-1.5 rounded-full ${
                              a.status === 'completed' ? 'bg-green-500' : 
                              a.status === 'cancelled' ? 'bg-red-400' : 'bg-amber-500'
                            }`}
                          />
                        ))}
                        {dayAppts.length > 4 && <span className="text-[8px] font-bold text-gray-400">+{dayAppts.length - 4}</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-8 bg-gray-50/50 dark:bg-gray-900/30">
              <h3 className="text-lg font-serif mb-6 dark:text-white flex items-center justify-between">
                {selectedDay ? (
                  <>Details for {monthNames[month]} {selectedDay}</>
                ) : (
                  <>Select a day</>
                )}
                {selectedDay && (
                  <span className="text-xs bg-black dark:bg-amber-600 text-white px-2 py-0.5 rounded-full font-sans">
                    {getApptsForDay(selectedDay).length} Appts
                  </span>
                )}
              </h3>
              
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                {!selectedDay ? (
                  <div className="text-center py-20 opacity-30 flex flex-col items-center gap-3">
                    <CalendarIcon className="h-10 w-10" />
                    <p className="text-sm">Click a date in the calendar to view appointments.</p>
                  </div>
                ) : getApptsForDay(selectedDay).length === 0 ? (
                  <div className="text-center py-20 opacity-30">
                    <p className="text-sm">No appointments for this day.</p>
                  </div>
                ) : (
                  getApptsForDay(selectedDay).map(appt => renderApptItem(appt))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stylist Mini-Calendars Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="bg-purple-600 p-2 rounded-xl">
            <UserCheck className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-2xl font-serif dark:text-white">Stylist Availability</h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {stylists.map(stylist => (
            <div key={stylist.id} className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col">
              <div className="flex items-center gap-4 mb-6">
                <img src={stylist.image} alt={stylist.name} className="w-12 h-12 rounded-full object-cover border-2 border-amber-600" />
                <div>
                  <h3 className="font-bold dark:text-white">{stylist.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{stylist.role}</p>
                </div>
              </div>
              
              {/* Simplified Week Grid for Mini-Calendar */}
              <div className="flex-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Availability Next 7 Days</p>
                <div className="grid grid-cols-7 gap-2">
                  {[...Array(7)].map((_, i) => {
                    const d = new Date();
                    d.setDate(d.getDate() + i);
                    const dStr = d.toISOString().split('T')[0];
                    const appts = appointments.filter(a => a.stylistId === stylist.id && a.date === dStr && a.status !== 'cancelled');
                    const isFullyBooked = appts.length >= TIME_SLOTS.length;
                    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });

                    return (
                      <div key={i} className="flex flex-col items-center gap-1">
                        <span className="text-[8px] text-gray-400">{dayLabel}</span>
                        <div 
                          className={`w-full aspect-square rounded-lg flex items-center justify-center transition-all ${
                            isFullyBooked 
                              ? 'bg-red-500 text-white' 
                              : appts.length > 0 
                                ? 'bg-amber-500 text-white' 
                                : 'bg-green-100 dark:bg-green-900/20 text-green-600'
                          }`}
                        >
                          <span className="text-[10px] font-bold">{appts.length || 'O'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 flex justify-between items-center text-[10px] text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-green-500" /> Open
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-amber-500" /> Busy
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-red-500" /> Full
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Cancellation Policy Section */}
      <section className="bg-amber-50 dark:bg-amber-900/10 rounded-[2.5rem] p-8 md:p-12 border border-amber-100 dark:border-amber-900/20 flex flex-col md:flex-row gap-8 items-center">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-xl shadow-amber-600/5 shrink-0">
          <ShieldAlert className="h-12 w-12 text-amber-600" />
        </div>
        <div>
          <h2 className="text-2xl font-serif mb-4 dark:text-white flex items-center gap-2">
            Salon Cancellation Policy
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <h4 className="font-bold text-sm dark:text-gray-200 flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" /> Free Cancellation
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                Cancellations made more than <strong>24 hours</strong> before the appointment time are free of charge.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-sm dark:text-gray-200 flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-500" /> Late Notice (50%)
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                Cancellations made between <strong>12 to 24 hours</strong> prior will incur a fee equal to 50% of the service.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-sm dark:text-gray-200 flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" /> No-Show (100%)
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                Cancellations under <strong>12 hours</strong> or no-shows are subject to a fee of 100% of the scheduled service.
              </p>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-amber-200/50 dark:border-amber-900/30 flex items-center gap-3 text-xs text-amber-800 dark:text-amber-200 italic">
            <Info className="h-4 w-4" /> 
            Fees are automatically charged to the card on file. For medical emergencies, please call the salon.
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
