
import { Service, Stylist } from './types';

export const SERVICES: Service[] = [
  {
    id: 's1',
    name: 'Executive Haircut',
    duration: 45,
    price: 65,
    description: 'Precision cut, wash, and style tailored to your face shape.',
    category: 'Hair'
  },
  {
    id: 's2',
    name: 'The Classic Buzz',
    duration: 30,
    price: 35,
    description: 'Clean, uniform clipper cut across the entire head.',
    category: 'Hair'
  },
  {
    id: 's3',
    name: 'Luxury Beard Trim',
    duration: 30,
    price: 40,
    description: 'Sculpting, edging, and hot towel treatment for your beard.',
    category: 'Beard'
  },
  {
    id: 's4',
    name: 'Signature Hot Shave',
    duration: 45,
    price: 55,
    description: 'Traditional straight razor shave with essential oil treatment.',
    category: 'Beard'
  },
  {
    id: 's5',
    name: 'Deep Conditioning Treatment',
    duration: 20,
    price: 25,
    description: 'Revitalize your hair with our botanical scalp and hair mask.',
    category: 'Treatments'
  }
];

export const STYLISTS: Stylist[] = [
  {
    id: 'st1',
    name: 'Alex Rivera',
    role: 'Master Barber',
    image: 'https://picsum.photos/seed/barber1/400/400',
    rating: 4.9,
    specialties: ['Classic Cuts', 'Fades', 'Straight Razor']
  },
  {
    id: 'st2',
    name: 'Sarah Chen',
    role: 'Senior Stylist',
    image: 'https://picsum.photos/seed/barber2/400/400',
    rating: 4.8,
    specialties: ['Modern Styles', 'Long Hair', 'Scissor Work']
  },
  {
    id: 'st3',
    name: 'Jordan Smith',
    role: 'Beard Specialist',
    image: 'https://picsum.photos/seed/barber3/400/400',
    rating: 5.0,
    specialties: ['Beard Sculpting', 'Hot Shaves', 'Grooming']
  }
];

export const TIME_SLOTS = [
  '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
];
