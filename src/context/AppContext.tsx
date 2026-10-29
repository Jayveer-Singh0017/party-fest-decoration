import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Product,
  Category,
  CelebrationPackage,
  ServiceArea,
  BookingInquiry,
  BusinessSettings,
  CustomerUser,
  CartItem,
  BookingStatus,
} from '../types';
import {
  CATEGORIES,
  PRODUCTS,
  CELEBRATION_PACKAGES,
  SERVICE_AREAS_DATA,
} from '../data/catalogData';
import {
  BUSINESS_CONFIG,
  generateBookingReference,
} from '../config/businessConfig';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  fetchCategoriesFromDb,
  fetchProductsFromDb,
  fetchPackagesFromDb,
  fetchServiceAreasFromDb,
  insertInquiryToDb,
  fetchInquiriesFromDb,
  updateInquiryStatusInDb,
  upsertProductInDb,
  deleteProductFromDb,
  upsertCategoryInDb,
  deleteCategoryFromDb,
} from '../services/supabaseService';
import {
  signInWithPassword,
  signUpWithEmail,
  signOutUser,
  fetchUserProfile,
  getCurrentAuthUser,
  resolveUserRole,
} from '../services/authService';

export interface AppContextType {
  products: Product[];
  categories: Category[];
  packages: CelebrationPackage[];
  serviceAreas: ServiceArea[];
  businessSettings: BusinessSettings;
  inquiries: BookingInquiry[];
  favorites: string[];
  cart: CartItem[];
  cartTotal: number;
  cartItemCount: number;
  isCartOpen: boolean;
  currentUser: CustomerUser | null;
  isAdminLoggedIn: boolean;
  isAuthLoading: boolean;
  selectedCity: string;
  isAiModalOpen: boolean;
  isDbConnected: boolean;
  isSupabaseConfigured: boolean;
  isLoadingCatalog: boolean;
  refreshCatalog: () => Promise<void>;
  refreshInquiries: () => Promise<void>;
  setSelectedCity: (city: string) => void;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  // Cart actions
  addToCart: (productId: string, quantity?: number, options?: { selectedDate?: string; selectedSlot?: string; customizationNotes?: string }) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  // Inquiries
  submitBookingInquiry: (data: Omit<BookingInquiry, 'id' | 'createdAt' | 'status'>) => Promise<BookingInquiry>;
  updateInquiryStatus: (inquiryId: string, status: BookingStatus, note?: string) => Promise<void>;
  getInquiryById: (id: string) => BookingInquiry | undefined;
  // Auth
  loginCustomer: (phoneOrEmail: string, nameOrPassword?: string) => Promise<boolean> | boolean;
  signUpCustomer: (email: string, password: string, name: string, phone: string) => Promise<{ success: boolean; error?: string }>;
  logoutCustomer: () => void;
  loginAdmin: (passwordOrEmail: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  logoutAdmin: () => void;
  // Product CRUD
  updateProduct: (product: Product) => Promise<{ success: boolean; error?: string }>;
  addProduct: (product: Product) => Promise<{ success: boolean; error?: string }>;
  deleteProduct: (productId: string) => Promise<{ success: boolean; message: string; softDeleted?: boolean; error?: string }>;
  toggleProductStatus: (productId: string) => void;
  // Category CRUD
  addCategory: (category: Category) => void;
  updateCategory: (category: Category) => void;
  deleteCategory: (categoryId: string) => { success: boolean; message: string };
  // Settings
  updateBusinessSettings: (settings: Partial<BusinessSettings>) => void;
  openAiModal: () => void;
  closeAiModal: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const SEED_INQUIRIES: BookingInquiry[] = [
  {
    id: 'CS-2026-8192',
    createdAt: '2026-10-23T14:30:00Z',
    customerName: 'Aarav Sharma',
    customerPhone: '+91 98112 33445',
    customerEmail: 'aarav.sharma@example.com',
    pinCode: '110049',
    serviceAreaName: 'Delhi Central & South',
    address: 'B-42, South Extension Part 2',
    landmark: 'Near Ring Road Market',
    eventDate: '2026-10-28',
    timeSlot: '06:00 PM – 09:00 PM',
    productId: 'prod-black-silver-gold',
    productTitle: 'Glamorous Black, Silver & Gold Ring Backdrop',
    productPrice: 4499,
    totalEstimatedAmount: 4499,
    customizationNotes: 'Age number 30 in gold LED. Golden balloons accent.',
    status: 'CONFIRMED',
    statusNote: 'Decorator Team 2 assigned. Arrival scheduled for 3:30 PM.',
    whatsappSent: true,
  },
  {
    id: 'CS-2026-7510',
    createdAt: '2026-10-24T09:15:00Z',
    customerName: 'Pooja Verma',
    customerPhone: '+91 98710 55667',
    customerEmail: 'pooja.verma@example.com',
    pinCode: '201301',
    serviceAreaName: 'Noida & Greater Noida',
    address: 'Tower C, Flat 1204, Prateek Edifice, Sector 107',
    eventDate: '2026-10-26',
    timeSlot: '03:00 PM – 06:00 PM',
    productId: 'prod-dreamy-oh-baby',
    productTitle: 'Dreamy Pastel "Oh Baby" Teddy Bear Setup',
    productPrice: 4999,
    totalEstimatedAmount: 4999,
    customizationNotes: 'Soft pastel sage green and peach palette.',
    status: 'PENDING_CONFIRMATION',
    statusNote: 'Inquiry received. Checking decorator slot for Sector 107.',
    whatsappSent: true,
  },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Products: initialized with static fallback, then hydrated from Supabase
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('cs_products');
    let deletedIds: string[] = [];
    try {
      deletedIds = JSON.parse(localStorage.getItem('cs_deleted_product_ids') || '[]');
    } catch {
      deletedIds = [];
    }

    if (!saved) {
      return PRODUCTS.filter(p => !deletedIds.includes(p.id));
    }
    try {
      const parsed: Product[] = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter(p => !deletedIds.includes(p.id));
      }
      return PRODUCTS.filter(p => !deletedIds.includes(p.id));
    } catch {
      return PRODUCTS.filter(p => !deletedIds.includes(p.id));
    }
  });

  // Categories: initialized with static fallback, then hydrated from Supabase
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('cs_categories');
    if (!saved) return CATEGORIES;
    try {
      const parsed: Category[] = JSON.parse(saved);
      const map = new Map<string, Category>();
      CATEGORIES.forEach(c => map.set(c.id, c));
      parsed.forEach(c => map.set(c.id, c));
      return Array.from(map.values());
    } catch {
      return CATEGORIES;
    }
  });

  const [packages, setPackages] = useState<CelebrationPackage[]>(CELEBRATION_PACKAGES);
  const [serviceAreas, setServiceAreas] = useState<ServiceArea[]>(SERVICE_AREAS_DATA);

  const [businessSettings, setBusinessSettings] = useState<BusinessSettings>(() => {
    const saved = localStorage.getItem('cs_business_settings');
    return saved ? JSON.parse(saved) : BUSINESS_CONFIG;
  });

  const [inquiries, setInquiries] = useState<BookingInquiry[]>(() => {
    const saved = localStorage.getItem('cs_inquiries');
    return saved ? JSON.parse(saved) : SEED_INQUIRIES;
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('cs_favorites');
    return saved ? JSON.parse(saved) : ['prod-black-silver-gold', 'prod-romantic-canopy-cabana'];
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cs_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(() => {
    if (!isSupabaseConfigured) {
      const saved = localStorage.getItem('cs_customer_user');
      return saved ? JSON.parse(saved) : null;
    }
    return null;
  });

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    if (!isSupabaseConfigured) {
      return localStorage.getItem('cs_admin_auth') === 'true';
    }
    return false;
  });

  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [selectedCity, setSelectedCity] = useState<string>('Delhi NCR');
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);

  // Connection & loading state
  const [isDbConnected, setIsDbConnected] = useState<boolean>(false);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState<boolean>(false);

  // Sync to localStorage in local mode
  useEffect(() => {
    if (!isSupabaseConfigured) {
      localStorage.setItem('cs_inquiries', JSON.stringify(inquiries));
    }
  }, [inquiries]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      localStorage.setItem('cs_products', JSON.stringify(products));
    }
  }, [products]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      localStorage.setItem('cs_categories', JSON.stringify(categories));
    }
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('cs_business_settings', JSON.stringify(businessSettings));
  }, [businessSettings]);

  useEffect(() => {
    localStorage.setItem('cs_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('cs_cart', JSON.stringify(cart));
  }, [cart]);

  // Load Catalog Data from Supabase with safe fallback
  const refreshCatalog = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setIsDbConnected(false);
      return;
    }
    setIsLoadingCatalog(true);
    try {
      const [dbCats, dbProds, dbPkgs, dbAreas] = await Promise.all([
        fetchCategoriesFromDb(),
        fetchProductsFromDb(),
        fetchPackagesFromDb(),
        fetchServiceAreasFromDb(),
      ]);

      if (dbCats && dbCats.length > 0) setCategories(dbCats);
      if (dbProds && dbProds.length > 0) {
        const activeProds = dbProds.filter(p => !p.isArchived);
        setProducts(activeProds);
      }
      if (dbPkgs && dbPkgs.length > 0) setPackages(dbPkgs);
      if (dbAreas && dbAreas.length > 0) setServiceAreas(dbAreas);

      if (dbProds || dbCats) {
        setIsDbConnected(true);
      } else {
        setIsDbConnected(false);
      }
    } catch (err) {
      console.warn('Could not refresh catalog from Supabase, using local catalog:', err);
      setIsDbConnected(false);
    } finally {
      setIsLoadingCatalog(false);
    }
  }, []);

  // Live Refresh Bookings from Supabase
  const refreshInquiries = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const dbInquiries = await fetchInquiriesFromDb();
      if (dbInquiries && dbInquiries.length > 0) {
        setInquiries(dbInquiries);
      }
    } catch (err) {
      console.warn('Could not refresh inquiries from Supabase:', err);
    }
  }, []);

  // Initial Data & Auth Session Hydration
  useEffect(() => {
    refreshCatalog();

    if (!isSupabaseConfigured) {
      setIsAuthLoading(false);
      return;
    }

    let isMounted = true;

    // Check existing Supabase Auth Session
    getCurrentAuthUser()
      .then(user => {
        if (!isMounted) return;
        if (user) {
          setCurrentUser(user);
          if (user.role === 'admin') {
            setIsAdminLoggedIn(true);
            fetchInquiriesFromDb().then(dbInquiries => {
              if (isMounted && dbInquiries) {
                setInquiries(dbInquiries);
              }
            });
          } else {
            setIsAdminLoggedIn(false);
          }
        } else {
          setCurrentUser(null);
          setIsAdminLoggedIn(false);
        }
        setIsAuthLoading(false);
      })
      .catch(() => {
        if (isMounted) setIsAuthLoading(false);
      });

    // Listen for Auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return;
      if (session?.user) {
        const profile = await fetchUserProfile(session.user.id);
        const role = resolveUserRole(session.user, profile);
        const authUser: CustomerUser = {
          id: session.user.id,
          name: profile?.name || session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'Valued Client',
          email: session.user.email || '',
          phone: profile?.phone || session.user.user_metadata?.phone || '',
          role,
          savedAddresses: profile?.savedAddresses || [],
        };
        setCurrentUser(authUser);
        if (role === 'admin') {
          setIsAdminLoggedIn(true);
          fetchInquiriesFromDb().then(dbInquiries => {
            if (isMounted && dbInquiries) {
              setInquiries(dbInquiries);
            }
          });
        } else {
          setIsAdminLoggedIn(false);
        }
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setIsAdminLoggedIn(false);
        localStorage.removeItem('cs_customer_user');
        localStorage.removeItem('cs_admin_auth');
      }
    });

    // If Admin is logged in, fetch live inquiries
    if (isAdminLoggedIn) {
      fetchInquiriesFromDb().then(dbInquiries => {
        if (dbInquiries && dbInquiries.length > 0) {
          setInquiries(dbInquiries);
        }
      });
    }

    // Set up Real-time listener for inquiries
    const inquiriesChannel = supabase
      .channel('realtime:inquiries')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'inquiries' },
        (payload: any) => {
          if (payload.eventType === 'INSERT' && payload.new) {
            const newInq: BookingInquiry = {
              id: payload.new.id,
              createdAt: payload.new.created_at,
              customerName: payload.new.customer_name,
              customerPhone: payload.new.customer_phone,
              customerEmail: payload.new.customer_email || undefined,
              pinCode: payload.new.pin_code,
              serviceAreaName: payload.new.service_area_name,
              address: payload.new.address,
              landmark: payload.new.landmark || undefined,
              eventDate: payload.new.event_date,
              timeSlot: payload.new.time_slot,
              productId: payload.new.product_id,
              productTitle: payload.new.product_title,
              productPrice: Number(payload.new.product_price || 0),
              totalEstimatedAmount: Number(payload.new.total_estimated_amount || 0),
              customizationNotes: payload.new.customization_notes || undefined,
              selectedColorTheme: payload.new.selected_color_theme || undefined,
              status: payload.new.status as BookingStatus,
              statusNote: payload.new.status_note || undefined,
              adminNotes: payload.new.admin_notes || undefined,
              whatsappSent: Boolean(payload.new.whatsapp_sent),
            };

            setInquiries(prev => {
              if (prev.some(i => i.id === newInq.id)) return prev;
              return [newInq, ...prev];
            });
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            setInquiries(prev =>
              prev.map(item =>
                item.id === payload.new.id
                  ? {
                      ...item,
                      status: payload.new.status as BookingStatus,
                      statusNote: payload.new.status_note || item.statusNote,
                      adminNotes: payload.new.admin_notes || item.adminNotes,
                    }
                  : item
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
      supabase.removeChannel(inquiriesChannel);
    };
  }, [refreshCatalog, isAdminLoggedIn]);

  // Wishlist / Favorites
  const toggleFavorite = (productId: string) => {
    setFavorites(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const isFavorite = (productId: string) => favorites.includes(productId);

  // Booking Inquiry Submission
  const submitBookingInquiry = async (
    data: Omit<BookingInquiry, 'id' | 'createdAt' | 'status'>
  ): Promise<BookingInquiry> => {
    // Strict Validation
    if (!data.customerName || !data.customerName.trim()) {
      throw new Error('Please enter your full name.');
    }
    const cleanPhone = (data.customerPhone || '').replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      throw new Error('Please enter a valid 10-digit mobile number.');
    }
    if (!data.eventDate) {
      throw new Error('Please select an event date.');
    }

    const newInquiry: BookingInquiry = {
      ...data,
      id: generateBookingReference(),
      createdAt: new Date().toISOString(),
      status: 'PENDING_CONFIRMATION',
      statusNote: 'Inquiry received. Coordinator reviewing slot and decorator allocation.',
      whatsappSent: false,
    };

    // Save to Supabase
    if (isSupabaseConfigured) {
      const res = await insertInquiryToDb(newInquiry, currentUser?.id);
      if (!res.success) {
        throw new Error(res.error || 'Failed to submit booking inquiry to the database.');
      }
    }

    // Persist to local state & storage for immediate tracking on this device
    setInquiries(prev => [newInquiry, ...prev]);

    // Trigger celebratory confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#D4AF37', '#E05275', '#FBD5DF', '#25D366'],
      });
    } catch {
      // Ignore if canvas-confetti is not supported
    }

    // Auto-create local guest profile if not logged in
    if (!currentUser && data.customerPhone) {
      const guestCustomer: CustomerUser = {
        id: 'cust-' + Date.now(),
        name: data.customerName,
        phone: data.customerPhone,
        email: data.customerEmail || '',
        role: 'customer',
      };
      setCurrentUser(guestCustomer);
      localStorage.setItem('cs_customer_user', JSON.stringify(guestCustomer));
    }

    return newInquiry;
  };

  const updateInquiryStatus = async (inquiryId: string, status: BookingStatus, note?: string) => {
    setInquiries(prev =>
      prev.map(item => {
        if (item.id === inquiryId) {
          return {
            ...item,
            status,
            statusNote: note !== undefined ? note : item.statusNote,
          };
        }
        return item;
      })
    );

    if (isSupabaseConfigured) {
      await updateInquiryStatusInDb(inquiryId, status, note);
    }
  };

  const getInquiryById = (id: string) => {
    return inquiries.find(i => i.id.toUpperCase() === id.trim().toUpperCase());
  };

  // Auth: Customer
  const loginCustomer = async (phoneOrEmail: string, nameOrPassword?: string): Promise<boolean> => {
    if (isSupabaseConfigured && phoneOrEmail.includes('@') && nameOrPassword) {
      const res = await signInWithPassword(phoneOrEmail, nameOrPassword);
      if (res.success && res.user) {
        setCurrentUser(res.user);
        localStorage.setItem('cs_customer_user', JSON.stringify(res.user));
        return true;
      }
      return false;
    }

    // Guest phone login fallback
    const user: CustomerUser = {
      id: 'cust-' + Date.now(),
      phone: phoneOrEmail,
      name: nameOrPassword || 'Valued Guest',
      email: phoneOrEmail.includes('@') ? phoneOrEmail : '',
      role: 'customer',
    };
    setCurrentUser(user);
    localStorage.setItem('cs_customer_user', JSON.stringify(user));
    return true;
  };

  const signUpCustomer = async (
    email: string,
    password: string,
    name: string,
    phone: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!isSupabaseConfigured) {
      // Local demo fallback
      const user: CustomerUser = {
        id: 'cust-' + Date.now(),
        name,
        email,
        phone,
        role: 'customer',
      };
      setCurrentUser(user);
      localStorage.setItem('cs_customer_user', JSON.stringify(user));
      return { success: true };
    }

    const res = await signUpWithEmail(email, password, name, phone);
    if (res.success && res.user) {
      setCurrentUser(res.user);
      localStorage.setItem('cs_customer_user', JSON.stringify(res.user));
      return { success: true };
    }
    return { success: false, error: res.error };
  };

  const logoutCustomer = () => {
    if (isSupabaseConfigured) {
      signOutUser();
    }
    setCurrentUser(null);
    localStorage.removeItem('cs_customer_user');
  };

  // Auth: Admin
  const loginAdmin = async (
    passwordOrEmail: string,
    password?: string
  ): Promise<{ success: boolean; error?: string }> => {
    // Supabase Authenticated Login
    if (isSupabaseConfigured) {
      const email = passwordOrEmail.includes('@') ? passwordOrEmail.trim() : '';
      const pass = password || (passwordOrEmail.includes('@') ? '' : passwordOrEmail);

      if (!email || !pass) {
        return {
          success: false,
          error: 'Please enter your administrator email and password.',
        };
      }

      const res = await signInWithPassword(email, pass);
      if (!res.success || !res.user) {
        return { success: false, error: res.error || 'Invalid administrator credentials.' };
      }

      if (res.user.role !== 'admin') {
        await signOutUser();
        return {
          success: false,
          error: 'Access denied: This account does not have administrator privileges.',
        };
      }

      setIsAdminLoggedIn(true);
      setCurrentUser(res.user);
      localStorage.setItem('cs_admin_auth', 'true');
      const dbInquiries = await fetchInquiriesFromDb();
      if (dbInquiries && dbInquiries.length > 0) {
        setInquiries(dbInquiries);
      }
      return { success: true };
    }

    // Local Demo Mode only (when Supabase credentials are not configured)
    const pass = password || passwordOrEmail;
    if (pass === 'admin123' || pass === 'celebrate2026') {
      setIsAdminLoggedIn(true);
      localStorage.setItem('cs_admin_auth', 'true');
      refreshInquiries();
      return { success: true };
    }

    return {
      success: false,
      error: 'Incorrect demo password. (Demo: admin123)',
    };
  };

  const logoutAdmin = async () => {
    if (isSupabaseConfigured) {
      await signOutUser();
    }
    setIsAdminLoggedIn(false);
    setCurrentUser(null);
    localStorage.removeItem('cs_admin_auth');
    localStorage.removeItem('cs_customer_user');
  };

  // Cart calculations
  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  const cartTotal = cart.reduce((sum, item) => {
    const prod = products.find(p => p.id === item.productId);
    const price = prod ? prod.currentPrice : item.unitPrice;
    return sum + price * item.quantity;
  }, 0);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const addToCart = (
    productId: string,
    quantity = 1,
    options?: { selectedDate?: string; selectedSlot?: string; customizationNotes?: string }
  ) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.productId === productId);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
          selectedDate: options?.selectedDate || updated[existingIndex].selectedDate,
          selectedSlot: options?.selectedSlot || updated[existingIndex].selectedSlot,
          customizationNotes: options?.customizationNotes || updated[existingIndex].customizationNotes,
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            productId,
            quantity,
            selectedDate: options?.selectedDate,
            selectedSlot: options?.selectedSlot,
            customizationNotes: options?.customizationNotes,
            addedAt: new Date().toISOString(),
            unitPrice: product.currentPrice,
          },
        ];
      }
    });

    setIsCartOpen(true);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev =>
      prev.map(item => (item.productId === productId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Product CRUD
  const updateProduct = async (updated: Product): Promise<{ success: boolean; error?: string }> => {
    const withTimestamp: Product = {
      ...updated,
      updatedAt: new Date().toISOString(),
      galleryImages: Array.isArray(updated.galleryImages) && updated.galleryImages.length > 0
        ? updated.galleryImages
        : [updated.primaryImage || '/images/hero-balloon.jpg'],
      tags: Array.isArray(updated.tags) ? updated.tags : ['Balloon Decoration'],
      inclusions: Array.isArray(updated.inclusions) ? updated.inclusions : [],
    };

    if (isSupabaseConfigured && isAdminLoggedIn) {
      const res = await upsertProductInDb(withTimestamp);
      if (!res.success) {
        return { success: false, error: res.error || 'Failed to update decoration in database.' };
      }
    }

    setProducts(prev => prev.map(p => (p.id === updated.id ? withTimestamp : p)));
    return { success: true };
  };

  const addProduct = async (newProduct: Product): Promise<{ success: boolean; error?: string }> => {
    const primaryImg = newProduct.primaryImage || '/images/hero-balloon.jpg';
    const gallery = Array.isArray(newProduct.galleryImages) && newProduct.galleryImages.length > 0
      ? newProduct.galleryImages
      : [primaryImg];

    const prepared: Product = {
      ...newProduct,
      primaryImage: primaryImg,
      galleryImages: gallery,
      inclusions: Array.isArray(newProduct.inclusions) ? newProduct.inclusions : [],
      tags: Array.isArray(newProduct.tags) && newProduct.tags.length > 0 ? newProduct.tags : ['Balloon Decoration', 'Partyfest'],
      balloonColors: Array.isArray(newProduct.balloonColors) && newProduct.balloonColors.length > 0 ? newProduct.balloonColors : ['Metallic Gold', 'Pastel Pink'],
      serviceAreas: Array.isArray(newProduct.serviceAreas) && newProduct.serviceAreas.length > 0 ? newProduct.serviceAreas : ['Delhi', 'Noida', 'Gurugram', 'Ghaziabad', 'Faridabad'],
      rating: Number(newProduct.rating || 5.0),
      reviewsCount: Number(newProduct.reviewsCount || 1),
      isActive: newProduct.isActive !== undefined ? newProduct.isActive : true,
      isArchived: false,
      updatedAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured && isAdminLoggedIn) {
      const dbRes = await upsertProductInDb(prepared);
      if (!dbRes.success) {
        return {
          success: false,
          error: dbRes.error || 'Database rejected decoration publish request.',
        };
      }
    }

    // Un-mark from deleted set if adding back
    try {
      const deletedIds: string[] = JSON.parse(localStorage.getItem('cs_deleted_product_ids') || '[]');
      const filtered = deletedIds.filter(id => id !== prepared.id);
      localStorage.setItem('cs_deleted_product_ids', JSON.stringify(filtered));
    } catch {
      // ignore
    }

    setProducts(prev => [prepared, ...prev.filter(p => p.id !== prepared.id)]);
    return { success: true };
  };

  const deleteProduct = async (productId: string): Promise<{ success: boolean; message: string; softDeleted?: boolean; error?: string }> => {
    const isBooked = inquiries.some(inq => inq.productId === productId);

    // Call Supabase if configured & logged in
    if (isSupabaseConfigured && isAdminLoggedIn) {
      const dbRes = await deleteProductFromDb(productId, isBooked);
      if (!dbRes.success) {
        return {
          success: false,
          message: dbRes.error || 'Database rejected deletion request. Please check RLS permissions.',
          error: dbRes.error,
        };
      }
    }

    // Record ID in permanent deleted list for this client
    try {
      const deletedIds: string[] = JSON.parse(localStorage.getItem('cs_deleted_product_ids') || '[]');
      if (!deletedIds.includes(productId)) {
        deletedIds.push(productId);
        localStorage.setItem('cs_deleted_product_ids', JSON.stringify(deletedIds));
      }
    } catch {
      // ignore
    }

    if (isBooked) {
      setProducts(prev =>
        prev.map(p =>
          p.id === productId
            ? { ...p, isArchived: true, isActive: false, updatedAt: new Date().toISOString() }
            : p
        )
      );

      return {
        success: true,
        message: 'Decoration has active/past bookings. It has been safely archived & removed from the public website.',
        softDeleted: true,
      };
    }

    setProducts(prev => prev.filter(p => p.id !== productId));

    return {
      success: true,
      message: 'Decoration successfully removed from database and public website.',
      softDeleted: false,
    };
  };

  const toggleProductStatus = (productId: string) => {
    const target = products.find(p => p.id === productId);
    if (!target) return;

    const updated: Product = {
      ...target,
      isActive: !target.isActive,
      updatedAt: new Date().toISOString(),
    };

    setProducts(prev => prev.map(p => (p.id === productId ? updated : p)));

    if (isSupabaseConfigured && isAdminLoggedIn) {
      upsertProductInDb(updated);
    }
  };

  // Category CRUD
  const addCategory = (category: Category) => {
    setCategories(prev => [...prev, category]);

    if (isSupabaseConfigured && isAdminLoggedIn) {
      upsertCategoryInDb(category);
    }
  };

  const updateCategory = (updated: Category) => {
    setCategories(prev => prev.map(c => (c.id === updated.id ? updated : c)));

    if (isSupabaseConfigured && isAdminLoggedIn) {
      upsertCategoryInDb(updated);
    }
  };

  const deleteCategory = (categoryId: string): { success: boolean; message: string } => {
    const hasProducts = products.some(p => p.categoryId === categoryId && !p.isArchived);
    if (hasProducts) {
      return {
        success: false,
        message: 'Cannot delete category while active decoration designs belong to it. Reassign or archive them first.',
      };
    }
    setCategories(prev => prev.filter(c => c.id !== categoryId));

    if (isSupabaseConfigured && isAdminLoggedIn) {
      deleteCategoryFromDb(categoryId);
    }

    return {
      success: true,
      message: 'Category removed successfully.',
    };
  };

  // Business Settings
  const updateBusinessSettings = (settings: Partial<BusinessSettings>) => {
    setBusinessSettings(prev => ({ ...prev, ...settings }));
  };

  const openAiModal = () => setIsAiModalOpen(true);
  const closeAiModal = () => setIsAiModalOpen(false);

  return (
    <AppContext.Provider
      value={{
        products,
        categories,
        packages,
        serviceAreas,
        businessSettings,
        inquiries,
        favorites,
        cart,
        cartTotal,
        cartItemCount,
        isCartOpen,
        currentUser,
        isAdminLoggedIn,
        isAuthLoading,
        selectedCity,
        isAiModalOpen,
        isDbConnected,
        isSupabaseConfigured,
        isLoadingCatalog,
        refreshCatalog,
        refreshInquiries,
        setSelectedCity,
        toggleFavorite,
        isFavorite,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        openCart,
        closeCart,
        submitBookingInquiry,
        updateInquiryStatus,
        getInquiryById,
        loginCustomer,
        signUpCustomer,
        logoutCustomer,
        loginAdmin,
        logoutAdmin,
        updateProduct,
        addProduct,
        deleteProduct,
        toggleProductStatus,
        addCategory,
        updateCategory,
        deleteCategory,
        updateBusinessSettings,
        openAiModal,
        closeAiModal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
