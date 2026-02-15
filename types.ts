
export interface Service {
  id: string;
  name: string;
  duration: number; // in minutes
  price: number;
  description: string;
  category: 'Hair' | 'Beard' | 'Treatments';
}

export interface Stylist {
  id: string;
  name: string;
  role: string;
  image: string;
  rating: number;
  specialties: string[];
}

export interface Appointment {
  id: string;
  serviceId: string;
  stylistId: string;
  date: string;
  time: string;
  customerName: string;
  customerEmail: string;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  rating?: number;
}

export type View = 'home' | 'booking' | 'ai-stylist' | 'admin';
