export type Occasion =
  | 'birthday'
  | 'baby-shower'
  | 'anniversary'
  | 'welcome-baby'
  | 'kids-birthday'
  | 'romantic-surprise'
  | 'canopy-cabana'
  | 'car-boot'
  | 'ring-setup'
  | 'marquee-lights'
  | 'garland-wall'
  | 'bachelorette'
  | 'premium-luxury'
  | 'wedding'
  | 'party-games';

export interface ProductSpecification {
  balloonCount?: string;
  setupTime?: string;
  materials?: string;
  backdropSize?: string;
  lightingIncluded?: string;
  stayDuration?: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  currentPrice: number;
  originalPrice: number;
  discountPercent: number;
  isPopular?: boolean;
  isFeatured?: boolean;
  isBestseller?: boolean;
  isCustomizable: boolean;
  primaryImage: string;
  galleryImages: string[];
  inclusions: string[];
  specifications: ProductSpecification;
  setupTime: string;
  balloonColors: string[];
  serviceAreas: string[];
  tags: string[];
  rating: number;
  reviewsCount: number;
  isActive: boolean;
  updatedAt?: string;
  imageAltText?: string;
  isArchived?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
  selectedDate?: string;
  selectedSlot?: string;
  customizationNotes?: string;
  addedAt: string;
  unitPrice: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  bannerImage: string;
  iconName: string;
  productCount: number;
  isFeatured?: boolean;
  metaTitle: string;
  metaDescription: string;
}

export interface PackageInclusionItem {
  name: string;
  included: boolean;
}

export interface CelebrationPackage {
  id: string;
  slug: string;
  name: string;
  tier: 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Custom';
  tagline: string;
  description: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  image: string;
  inclusions: string[];
  popularFor: string[];
  recommendedVenue: string;
  setupHours: string;
  isBestseller?: boolean;
}

export interface ServiceArea {
  id: string;
  slug: string;
  name: string;
  state: string;
  tagline: string;
  description: string;
  servicedPinCodes: string[];
  estimatedLeadHours: number;
  standardDeliveryFee: number;
  popularHighlights: string[];
  landmarks: string[];
  faqs: { question: string; answer: string }[];
}

export type BookingStatus =
  | 'PENDING_CONFIRMATION'
  | 'VERIFIED'
  | 'CONFIRMED'
  | 'SETUP_IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RESCHEDULED';

export interface BookingInquiry {
  id: string; // e.g. CS-2026-8942
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  pinCode: string;
  serviceAreaName: string;
  address: string;
  landmark?: string;
  eventDate: string;
  timeSlot: string;
  productId: string;
  productTitle: string;
  productPrice: number;
  totalEstimatedAmount: number;
  customizationNotes?: string;
  selectedColorTheme?: string;
  status: BookingStatus;
  statusNote?: string;
  adminNotes?: string;
  whatsappSent?: boolean;
}

export interface BusinessSettings {
  businessName: string;
  tagline: string;
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  whatsappDisplay: string;
  whatsappUrl: string;
  email: string;
  registeredAddress: string;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
  };
  operatingHours: string;
  supportedServiceAreas: string[];
  currencySymbol: string;
  currencyCode: string;
  minAdvanceBookingHours: number;
  freeCancellationHours: number;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  announcementNotice?: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  savedAddresses?: string[];
  role: 'customer' | 'admin';
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email?: string;
  message: string;
  occasion?: string;
  createdAt: string;
  status: 'NEW' | 'RESPONDED' | 'ARCHIVED';
}
