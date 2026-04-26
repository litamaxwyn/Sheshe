import type { User, FishPrice, DepartureLog, BuyerContact, PriceHistory } from './types';

const STORAGE_KEYS = {
  USER: 'seatracker_user',
  PRICES: 'seatracker_prices',
  DEPARTURES: 'seatracker_departures',
  BUYERS: 'seatracker_buyers',
  PRICE_HISTORY: 'seatracker_price_history',
};

// User Management
export function getUser(): User | null {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem(STORAGE_KEYS.USER);
  return data ? JSON.parse(data) : null;
}

export function setUser(user: User): void {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
}

export function clearUser(): void {
  localStorage.removeItem(STORAGE_KEYS.USER);
}

// Price Management
export function getPrices(): FishPrice[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.PRICES);
  return data ? JSON.parse(data) : getDefaultPrices();
}

export function setPrices(prices: FishPrice[]): void {
  localStorage.setItem(STORAGE_KEYS.PRICES, JSON.stringify(prices));
}

export function addPrice(price: FishPrice): void {
  const prices = getPrices();
  const existingIndex = prices.findIndex(
    (p) => p.fishName.toLowerCase() === price.fishName.toLowerCase() && p.vendorId === price.vendorId
  );
  if (existingIndex >= 0) {
    prices[existingIndex] = price;
  } else {
    prices.push(price);
  }
  setPrices(prices);
}

// Departure Logs
export function getDepartures(): DepartureLog[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.DEPARTURES);
  return data ? JSON.parse(data) : getDefaultDepartures();
}

export function setDepartures(departures: DepartureLog[]): void {
  localStorage.setItem(STORAGE_KEYS.DEPARTURES, JSON.stringify(departures));
}

export function addDeparture(departure: DepartureLog): void {
  const departures = getDepartures();
  departures.push(departure);
  setDepartures(departures);
}

export function updateDeparture(id: string, updates: Partial<DepartureLog>): void {
  const departures = getDepartures();
  const index = departures.findIndex((d) => d.id === id);
  if (index >= 0) {
    departures[index] = { ...departures[index], ...updates };
    setDepartures(departures);
  }
}

// Buyer Contacts
export function getBuyers(): BuyerContact[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.BUYERS);
  return data ? JSON.parse(data) : getDefaultBuyers();
}

// Price History
export function getPriceHistory(): PriceHistory[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.PRICE_HISTORY);
  return data ? JSON.parse(data) : getDefaultPriceHistory();
}

// Default Data
function getDefaultPrices(): FishPrice[] {
  return [
    { id: '1', fishName: 'Tuna', pricePerKg: 280, vendorId: 'v1', vendorName: 'Ocean Fresh', updatedAt: new Date().toISOString() },
    { id: '2', fishName: 'Mackerel', pricePerKg: 150, vendorId: 'v1', vendorName: 'Ocean Fresh', updatedAt: new Date().toISOString() },
    { id: '3', fishName: 'Sardine', pricePerKg: 80, vendorId: 'v2', vendorName: 'Bay Catch', updatedAt: new Date().toISOString() },
    { id: '4', fishName: 'Squid', pricePerKg: 220, vendorId: 'v2', vendorName: 'Bay Catch', updatedAt: new Date().toISOString() },
    { id: '5', fishName: 'Shrimp', pricePerKg: 350, vendorId: 'v1', vendorName: 'Ocean Fresh', updatedAt: new Date().toISOString() },
    { id: '6', fishName: 'Crab', pricePerKg: 450, vendorId: 'v3', vendorName: 'Coastal Traders', updatedAt: new Date().toISOString() },
  ];
}

function getDefaultDepartures(): DepartureLog[] {
  const now = new Date();
  const hours = (h: number) => new Date(now.getTime() + h * 60 * 60 * 1000).toISOString();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000).toISOString();
  
  return [
    {
      id: '1',
      fishermanId: 'f1',
      fishermanName: 'Carlos Santos',
      boatName: 'Sea Spirit',
      crewMembers: ['Miguel', 'Jose'],
      departureTime: hoursAgo(4),
      expectedReturnTime: hours(6),
      location: 'Northern fishing grounds',
      status: 'at_sea',
    },
    {
      id: '2',
      fishermanId: 'f2',
      fishermanName: 'Antonio Cruz',
      boatName: 'Blue Wave',
      crewMembers: ['Pedro'],
      departureTime: hoursAgo(8),
      expectedReturnTime: hours(2),
      location: 'Eastern reef area',
      status: 'at_sea',
    },
    {
      id: '3',
      fishermanId: 'f3',
      fishermanName: 'Ramon Dela Cruz',
      boatName: 'Lucky Star',
      crewMembers: ['Juan', 'Marco', 'Luis'],
      departureTime: hoursAgo(12),
      expectedReturnTime: hoursAgo(2),
      status: 'returned',
    },
  ];
}

function getDefaultBuyers(): BuyerContact[] {
  return [
    { id: '1', name: 'Manila Fish Market', phone: '+63 912 345 6789', location: 'Manila', specialization: 'Wholesale' },
    { id: '2', name: 'Fresh Catch Restaurant', phone: '+63 917 123 4567', location: 'Quezon City', specialization: 'Restaurant' },
    { id: '3', name: 'Ocean Export Co.', phone: '+63 922 987 6543', location: 'Cebu', specialization: 'Export' },
    { id: '4', name: 'Local Market Coop', phone: '+63 933 456 7890', location: 'Batangas', specialization: 'Retail' },
  ];
}

function getDefaultPriceHistory(): PriceHistory[] {
  const history: PriceHistory[] = [];
  const now = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    history.push({
      date: date.toISOString().split('T')[0],
      averagePrice: 180 + Math.random() * 60,
    });
  }
  
  return history;
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}
