import { BusinessSettings } from '../types';

export const BUSINESS_CONFIG: BusinessSettings = {
  businessName: 'Partyfest Decoration',
  tagline: 'Premier Balloon Decoration & Event Management Specialists',
  phone: '+919818343684',
  phoneDisplay: '+91 98183 43684',
  whatsapp: '919711952156', // Raw international format for wa.me links
  whatsappDisplay: '+91 97119 52156',
  whatsappUrl: 'https://wa.me/919711952156',
  email: 'contact@partyfestdecoration.com',
  registeredAddress: 'Mohan Garden, Near Nawada Metro Station, New Delhi, Delhi, India – 110059',
  address: {
    street: 'Mohan Garden, Near Nawada Metro Station',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110059',
  },
  operatingHours: '8:00 AM – 10:00 PM (All 7 Days)',
  supportedServiceAreas: ['Delhi', 'Noida', 'Gurugram', 'Ghaziabad', 'Faridabad'],
  currencySymbol: '₹',
  currencyCode: 'INR',
  minAdvanceBookingHours: 4, // 4 hours express booking supported
  freeCancellationHours: 48,
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
  youtubeUrl: 'https://youtube.com',
  announcementNotice: '🎈 Partyfest Decoration: Best Birthday, Anniversary & Balloon Setups in Delhi NCR! Book in 2 Minutes.',
};

// Formatter for Indian Rupees (₹)
export const formatINR = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

// Verified Delhi NCR Service Areas with representative PIN code prefixes/lists
export interface PinVerificationResult {
  isServiced: boolean;
  status: 'verified' | 'unverified' | 'invalid';
  areaName?: string;
  leadTimeHours?: number;
  deliveryNote: string;
}

// PIN code prefixes and mappings for Delhi NCR
const SERVICED_PIN_RANGES: { [key: string]: { area: string; leadHours: number } } = {
  // Delhi (110001 - 110096)
  '11': { area: 'Delhi Central & NCR', leadHours: 4 },
  // Noida & Greater Noida (201301 - 201318)
  '2013': { area: 'Noida & Greater Noida', leadHours: 4 },
  // Gurugram (122001 - 122052)
  '122': { area: 'Gurugram', leadHours: 4 },
  // Ghaziabad (201001 - 201018)
  '2010': { area: 'Ghaziabad', leadHours: 5 },
  // Faridabad (121001 - 121010)
  '121': { area: 'Faridabad', leadHours: 5 },
};

export const verifyPinCode = (pin: string): PinVerificationResult => {
  const cleaned = pin.trim();
  if (!/^\d{6}$/.test(cleaned)) {
    return {
      isServiced: false,
      status: 'invalid',
      deliveryNote: 'Please enter a valid 6-digit Indian PIN code.',
    };
  }

  // Check 4-digit prefixes first (e.g. 2013, 2010)
  const prefix4 = cleaned.substring(0, 4);
  if (SERVICED_PIN_RANGES[prefix4]) {
    const info = SERVICED_PIN_RANGES[prefix4];
    return {
      isServiced: true,
      status: 'verified',
      areaName: info.area,
      leadTimeHours: info.leadHours,
      deliveryNote: `Service available in ${info.area}! Same-day setup slots available with 0 setup surcharge.`,
    };
  }

  // Check 3-digit prefixes (e.g. 122, 121)
  const prefix3 = cleaned.substring(0, 3);
  if (SERVICED_PIN_RANGES[prefix3]) {
    const info = SERVICED_PIN_RANGES[prefix3];
    return {
      isServiced: true,
      status: 'verified',
      areaName: info.area,
      leadTimeHours: info.leadHours,
      deliveryNote: `Service available in ${info.area}! Standard express setup slots available.`,
    };
  }

  // Check 2-digit prefix (e.g. 11 for Delhi)
  const prefix2 = cleaned.substring(0, 2);
  if (SERVICED_PIN_RANGES[prefix2]) {
    const info = SERVICED_PIN_RANGES[prefix2];
    return {
      isServiced: true,
      status: 'verified',
      areaName: info.area,
      leadTimeHours: info.leadHours,
      deliveryNote: `Service verified across ${info.area}! Free setup on orders above ₹2,000.`,
    };
  }

  return {
    isServiced: false,
    status: 'unverified',
    deliveryNote: 'Outside our standard Delhi NCR automated coverage zone. We can arrange special destination decorators—click WhatsApp to discuss bespoke logistics.',
  };
};

export const AVAILABLE_TIME_SLOTS = [
  { id: 'morning_9_12', label: '09:00 AM – 12:00 PM', period: 'Morning Slot' },
  { id: 'afternoon_12_3', label: '12:00 PM – 03:00 PM', period: 'Afternoon Slot' },
  { id: 'evening_3_6', label: '03:00 PM – 06:00 PM', period: 'Evening Slot' },
  { id: 'prime_6_9', label: '06:00 PM – 09:00 PM', period: 'Prime Evening Slot' },
  { id: 'midnight_9_11', label: '09:00 PM – 11:30 PM', period: 'Surprise / Late Night Slot' },
];

export const generateBookingReference = (): string => {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `PF-2026-${randomSuffix}`;
};

export const createWhatsAppInquiryLink = (data: {
  productTitle?: string;
  packageTier?: string;
  eventDate?: string;
  timeSlot?: string;
  pinCode?: string;
  address?: string;
  customizationNotes?: string;
  customerName?: string;
  inquiryId?: string;
}): string => {
  let text = `*New Decoration Inquiry - ${BUSINESS_CONFIG.businessName}*\n`;
  if (data.inquiryId) text += `🔖 *Reference ID:* ${data.inquiryId}\n`;
  if (data.productTitle) text += `🎈 *Theme/Package:* ${data.productTitle}\n`;
  if (data.packageTier) text += `⭐ *Package Tier:* ${data.packageTier}\n`;
  if (data.eventDate) text += `📅 *Date of Event:* ${data.eventDate}\n`;
  if (data.timeSlot) text += `⏰ *Requested Slot:* ${data.timeSlot}\n`;
  if (data.pinCode) text += `📍 *Location PIN:* ${data.pinCode}\n`;
  if (data.address) text += `🏠 *Venue Address:* ${data.address}\n`;
  if (data.customerName) text += `👤 *Client Name:* ${data.customerName}\n`;
  if (data.customizationNotes) text += `📝 *Notes/Custom Colors:* ${data.customizationNotes}\n`;
  text += `\nPlease confirm decorator availability and setup schedule. Thank you!`;

  return `https://wa.me/${BUSINESS_CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
};
