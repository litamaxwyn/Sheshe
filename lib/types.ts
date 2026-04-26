export type UserRole = 'fisherman' | 'vendor' | 'rescuer' | 'buyer';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  phone?: string;
  createdAt: string;
}

export interface FishPrice {
  id: string;
  fishName: string;
  pricePerKg: number;
  vendorId: string;
  vendorName: string;
  updatedAt: string;
}

export interface DepartureLog {
  id: string;
  fishermanId: string;
  fishermanName: string;
  boatName: string;
  crewMembers: string[];
  departureTime: string;
  expectedReturnTime: string;
  location?: string;
  status: 'at_sea' | 'returned' | 'delayed';
  notes?: string;
}

export interface PriceHistory {
  date: string;
  averagePrice: number;
}

export interface BuyerContact {
  id: string;
  name: string;
  phone: string;
  location: string;
  specialization?: string;
}
