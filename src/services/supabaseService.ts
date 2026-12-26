import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  Product,
  Category,
  CelebrationPackage,
  ServiceArea,
  BookingInquiry,
  BookingStatus,
  ContactMessage,
} from '../types';

// ==============================================================================
// MAPPER UTILITIES (PostgreSQL snake_case <-> TypeScript camelCase)
// ==============================================================================

export const mapCategoryFromDb = (row: any): Category => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  shortDescription: row.short_description || '',
  description: row.description || '',
  bannerImage: row.banner_image || '',
  iconName: row.icon_name || 'Sparkles',
  productCount: Number(row.product_count || 0),
  isFeatured: Boolean(row.is_featured),
  metaTitle: row.meta_title || '',
  metaDescription: row.meta_description || '',
});

export const mapCategoryToDb = (cat: Category): any => ({
  id: cat.id,
  slug: cat.slug,
  name: cat.name,
  short_description: cat.shortDescription,
  description: cat.description,
  banner_image: cat.bannerImage,
  icon_name: cat.iconName,
  product_count: cat.productCount,
  is_featured: cat.isFeatured ?? false,
  meta_title: cat.metaTitle,
  meta_description: cat.metaDescription,
  updated_at: new Date().toISOString(),
});

export const mapProductFromDb = (row: any): Product => {
  const primaryImg = row.primary_image || '/images/hero-balloon.jpg';
  const gallery = Array.isArray(row.gallery_images) && row.gallery_images.length > 0
    ? row.gallery_images
    : [primaryImg];

  return {
    id: String(row.id || ''),
    slug: String(row.slug || `decor-${row.id || Date.now()}`),
    title: String(row.title || 'Partyfest Decoration'),
    shortDescription: String(row.short_description || ''),
    fullDescription: String(row.full_description || row.short_description || ''),
    categoryId: String(row.category_id || ''),
    categorySlug: String(row.category_slug || ''),
    categoryName: String(row.category_name || 'Party Decoration'),
    currentPrice: Number(row.current_price || 0),
    originalPrice: Number(row.original_price || row.current_price || 0),
    discountPercent: Number(row.discount_percent || 0),
    isPopular: Boolean(row.is_popular),
    isFeatured: Boolean(row.is_featured),
    isBestseller: Boolean(row.is_bestseller),
    isCustomizable: row.is_customizable !== false,
    primaryImage: primaryImg,
    galleryImages: gallery,
    inclusions: Array.isArray(row.inclusions) ? row.inclusions : [],
    specifications: typeof row.specifications === 'object' && row.specifications ? row.specifications : {},
    setupTime: String(row.setup_time || '2.5 Hours'),
    balloonColors: Array.isArray(row.balloon_colors) ? row.balloon_colors : ['Metallic Gold', 'Pastel Pink'],
    serviceAreas: Array.isArray(row.service_areas) ? row.service_areas : ['Delhi', 'Noida', 'Gurugram', 'Ghaziabad', 'Faridabad'],
    tags: Array.isArray(row.tags) ? row.tags : ['Balloon Decoration', 'Partyfest'],
    rating: Number(row.rating || 5.0),
    reviewsCount: Number(row.reviews_count || 1),
    isActive: Boolean(row.is_active),
    isArchived: Boolean(row.is_archived),
    imageAltText: String(row.image_alt_text || row.title || 'Partyfest Decoration'),
    updatedAt: String(row.updated_at || row.created_at || new Date().toISOString()),
  };
};

export const mapProductToDb = (p: Product): any => {
  const primaryImg = p.primaryImage || '/images/hero-balloon.jpg';
  const gallery = Array.isArray(p.galleryImages) && p.galleryImages.length > 0
    ? p.galleryImages
    : [primaryImg];

  return {
    id: p.id,
    slug: p.slug || `decor-${Date.now()}`,
    title: (p.title || 'Partyfest Decoration').trim(),
    short_description: p.shortDescription || p.title || '',
    full_description: p.fullDescription || p.shortDescription || p.title || '',
    category_id: p.categoryId || null,
    category_slug: p.categorySlug || '',
    category_name: p.categoryName || 'Party Decoration',
    current_price: Number(p.currentPrice || 0),
    original_price: Number(p.originalPrice || p.currentPrice || 0),
    discount_percent: Number(p.discountPercent || 0),
    is_popular: p.isPopular ?? false,
    is_featured: p.isFeatured ?? false,
    is_bestseller: p.isBestseller ?? false,
    is_customizable: p.isCustomizable !== false,
    primary_image: primaryImg,
    gallery_images: gallery,
    inclusions: Array.isArray(p.inclusions) ? p.inclusions : [],
    specifications: typeof p.specifications === 'object' && p.specifications ? p.specifications : {},
    setup_time: p.setupTime || '2.5 Hours',
    balloon_colors: Array.isArray(p.balloonColors) ? p.balloonColors : [],
    service_areas: Array.isArray(p.serviceAreas) ? p.serviceAreas : [],
    tags: Array.isArray(p.tags) ? p.tags : [],
    rating: Number(p.rating || 5.0),
    reviews_count: Number(p.reviewsCount || 1),
    is_active: p.isActive !== false,
    is_archived: p.isArchived ?? false,
    image_alt_text: p.imageAltText || p.title || '',
    updated_at: new Date().toISOString(),
  };
};

// UUID validation helper for Postgres uuid columns
const isValidUuid = (val?: string | null): boolean => {
  if (!val) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val.trim());
};

export const mapInquiryToDb = (inq: BookingInquiry, userId?: string | null): any => ({
  id: inq.id,
  created_at: inq.createdAt || new Date().toISOString(),
  customer_name: (inq.customerName || 'Customer').trim(),
  customer_phone: (inq.customerPhone || '').trim(),
  customer_email: inq.customerEmail?.trim() || null,
  pin_code: (inq.pinCode || '110059').trim(),
  service_area_name: inq.serviceAreaName || 'Delhi NCR',
  address: (inq.address || '').trim(),
  landmark: inq.landmark?.trim() || null,
  event_date: inq.eventDate,
  time_slot: inq.timeSlot || '03:00 PM – 06:00 PM',
  product_id: inq.productId || null,
  product_title: inq.productTitle || 'Partyfest Celebration Decoration',
  product_price: Number(inq.productPrice || 0),
  total_estimated_amount: Number(inq.totalEstimatedAmount || inq.productPrice || 0),
  customization_notes: inq.customizationNotes || null,
  selected_color_theme: inq.selectedColorTheme || null,
  status: inq.status || 'PENDING_CONFIRMATION',
  status_note: inq.statusNote || null,
  admin_notes: inq.adminNotes || null,
  whatsapp_sent: inq.whatsappSent ?? false,
  user_id: isValidUuid(userId) ? userId : null,
});

export const mapPackageFromDb = (row: any): CelebrationPackage => ({
  id: String(row.id || ''),
  slug: String(row.slug || ''),
  name: String(row.name || ''),
  tier: row.tier || 'Gold',
  tagline: String(row.tagline || ''),
  description: String(row.description || ''),
  price: Number(row.price || 0),
  originalPrice: Number(row.original_price || row.price || 0),
  discountPercent: Number(row.discount_percent || 0),
  image: String(row.image || '/images/hero-balloon.jpg'),
  inclusions: Array.isArray(row.inclusions) ? row.inclusions : [],
  popularFor: Array.isArray(row.popular_for) ? row.popular_for : [],
  recommendedVenue: String(row.recommended_venue || 'Indoor / Living Room'),
  setupHours: String(row.setup_hours || '2.5 Hours'),
  isBestseller: Boolean(row.is_bestseller),
});

export const mapServiceAreaFromDb = (row: any): ServiceArea => ({
  id: String(row.id || ''),
  slug: String(row.slug || ''),
  name: String(row.name || ''),
  state: String(row.state || 'Delhi NCR'),
  tagline: String(row.tagline || ''),
  description: String(row.description || ''),
  servicedPinCodes: Array.isArray(row.serviced_pin_codes) ? row.serviced_pin_codes : [],
  estimatedLeadHours: Number(row.estimated_lead_hours || 4),
  standardDeliveryFee: Number(row.standard_delivery_fee || 0),
  popularHighlights: Array.isArray(row.popular_highlights) ? row.popular_highlights : [],
  landmarks: Array.isArray(row.landmarks) ? row.landmarks : [],
  faqs: Array.isArray(row.faqs) ? row.faqs : [],
});

export const mapInquiryFromDb = (row: any): BookingInquiry => ({
  id: String(row.id || ''),
  createdAt: String(row.created_at || new Date().toISOString()),
  customerName: String(row.customer_name || ''),
  customerPhone: String(row.customer_phone || ''),
  customerEmail: row.customer_email || undefined,
  pinCode: String(row.pin_code || '110059'),
  serviceAreaName: String(row.service_area_name || 'Delhi NCR'),
  address: String(row.address || ''),
  landmark: row.landmark || undefined,
  eventDate: String(row.event_date || ''),
  timeSlot: String(row.time_slot || ''),
  productId: String(row.product_id || ''),
  productTitle: String(row.product_title || 'Partyfest Celebration Decoration'),
  productPrice: Number(row.product_price || 0),
  totalEstimatedAmount: Number(row.total_estimated_amount || row.product_price || 0),
  customizationNotes: row.customization_notes || undefined,
  selectedColorTheme: row.selected_color_theme || undefined,
  status: (row.status as BookingStatus) || 'PENDING_CONFIRMATION',
  statusNote: row.status_note || undefined,
  adminNotes: row.admin_notes || undefined,
  whatsappSent: Boolean(row.whatsapp_sent),
});

// ==============================================================================
// CATALOG DATA SERVICE
// ==============================================================================

export const fetchCategoriesFromDb = async (): Promise<Category[] | null> => {
  if (!isSupabaseConfigured) return null;
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) {
      console.warn('Supabase fetchCategories warning:', error.message);
      return null;
    }
    if (!data || data.length === 0) return null;
    return data.map(mapCategoryFromDb);
  } catch (err) {
    console.warn('Network error fetching categories from Supabase:', err);
    return null;
  }
};

export const fetchProductsFromDb = async (): Promise<Product[] | null> => {
  if (!isSupabaseConfigured) return null;
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase fetchProducts warning:', error.message);
      return null;
    }
    if (!data || data.length === 0) return null;
    return data.map(mapProductFromDb);
  } catch (err) {
    console.warn('Network error fetching products from Supabase:', err);
    return null;
  }
};

export const fetchPackagesFromDb = async (): Promise<CelebrationPackage[] | null> => {
  if (!isSupabaseConfigured) return null;
  try {
    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .order('price', { ascending: true });

    if (error) {
      console.warn('Supabase fetchPackages warning:', error.message);
      return null;
    }
    if (!data || data.length === 0) return null;
    return data.map(mapPackageFromDb);
  } catch (err) {
    console.warn('Network error fetching packages from Supabase:', err);
    return null;
  }
};

export const fetchServiceAreasFromDb = async (): Promise<ServiceArea[] | null> => {
  if (!isSupabaseConfigured) return null;
  try {
    const { data, error } = await supabase
      .from('service_areas')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      console.warn('Supabase fetchServiceAreas warning:', error.message);
      return null;
    }
    if (!data || data.length === 0) return null;
    return data.map(mapServiceAreaFromDb);
  } catch (err) {
    console.warn('Network error fetching service areas from Supabase:', err);
    return null;
  }
};

// ==============================================================================
// INQUIRY OPERATIONS
// ==============================================================================

export const insertInquiryToDb = async (
  inquiry: BookingInquiry,
  userId?: string | null
): Promise<{ success: boolean; data?: BookingInquiry; error?: string }> => {
  if (!isSupabaseConfigured) {
    return { success: true, data: inquiry };
  }

  try {
    const payload = mapInquiryToDb(inquiry, userId);

    // Standard insert without select() to prevent RLS denial on returning clause for anonymous clients
    const { error } = await supabase
      .from('inquiries')
      .insert([payload]);

    if (error) {
      // If error is code PGRST116 (0 rows returned on select check), the insert actually succeeded
      if (error.code === 'PGRST116') {
        return { success: true, data: inquiry };
      }

      // If foreign key constraint failed on product_id (e.g. package ID or custom product), retry safely with product_id: null
      if (error.code === '23503' && error.message.includes('product_id')) {
        console.warn('Foreign key on product_id blocked insert. Retrying with product_id: null...');
        const retryPayload = { ...payload, product_id: null };
        const { error: retryError } = await supabase
          .from('inquiries')
          .insert([retryPayload]);

        if (!retryError || retryError.code === 'PGRST116') {
          return { success: true, data: inquiry };
        }
        return { success: false, error: retryError.message };
      }

      console.error('Failed to insert inquiry to Supabase:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data: inquiry };
  } catch (err: any) {
    console.error('Unexpected error inserting inquiry to Supabase:', err);
    return { success: false, error: err?.message || 'Database connection error' };
  }
};

export const fetchInquiriesFromDb = async (): Promise<BookingInquiry[] | null> => {
  if (!isSupabaseConfigured) return null;
  try {
    const { data, error } = await supabase
      .from('inquiries')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase fetchInquiries note (RLS may restrict anonymous queries):', error.message);
      return null;
    }
    if (!data) return null;
    return data.map(mapInquiryFromDb);
  } catch (err) {
    console.warn('Network error fetching inquiries:', err);
    return null;
  }
};

export const fetchInquiryTrackingStatus = async (
  inquiryId: string
): Promise<Partial<BookingInquiry> | null> => {
  if (!isSupabaseConfigured) return null;
  try {
    // Calls the secure public RPC to fetch non-sensitive tracking status
    const { data, error } = await supabase
      .rpc('get_inquiry_tracking_status', { p_inquiry_id: inquiryId.trim() });

    if (error) {
      console.warn('RPC tracking check error:', error.message);
      return null;
    }

    if (data && data.length > 0) {
      const match = data[0];
      return {
        id: match.id,
        status: match.status as BookingStatus,
        statusNote: match.status_note,
        eventDate: match.event_date,
        timeSlot: match.time_slot,
        productTitle: match.product_title,
        serviceAreaName: match.service_area_name,
        createdAt: match.created_at,
      };
    }
    return null;
  } catch (err) {
    console.warn('Error fetching tracking status from Supabase:', err);
    return null;
  }
};

export const updateInquiryStatusInDb = async (
  inquiryId: string,
  status: BookingStatus,
  statusNote?: string,
  adminNotes?: string
): Promise<{ success: boolean; error?: string }> => {

  if (!isSupabaseConfigured) {
    return {
      success: false,
      error: 'Database connection is not configured.'
    };
  }

  try {
    const updates: any = { status };

    if (statusNote !== undefined) {
      updates.status_note = statusNote;
    }

    if (adminNotes !== undefined) {
      updates.admin_notes = adminNotes;
    }

    const { data, error } = await supabase
      .from('inquiries')
      .update(updates)
      .eq('id', inquiryId)
      .select('id, status')
      .maybeSingle();

    if (error) {
      console.error('Error updating inquiry:', error);

      return {
        success: false,
        error: error.message
      };
    }

    if (!data || data.status !== status) {
      return {
        success: false,
        error: 'Booking status update could not be verified. Check database permissions.'
      };
    }

    return { success: true };

  } catch (err: any) {
    console.error('Booking status update failed:', err);

    return {
      success: false,
      error: err?.message || 'Failed to update booking status.'
    };
  }
};

// ==============================================================================
// ADMIN CATALOG MUTATIONS (Protected by RLS)
// ==============================================================================

export const upsertProductInDb = async (
  product: Product
): Promise<{ success: boolean; error?: string }> => {
  if (!isSupabaseConfigured) return { success: true };
  try {
    const payload = mapProductToDb(product);
    const { error } = await supabase
      .from('products')
      .upsert(payload, { onConflict: 'id' });

    if (error) {
      console.error('Error upserting product to Supabase:', error);
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err: any) {
    console.error('Error in upsertProductInDb:', err);
    return { success: false, error: err?.message || 'Database error while publishing decoration' };
  }
};

export const deleteProductFromDb = async (
  productId: string,
  softDelete = false
): Promise<{ success: boolean; error?: string }> => {
  if (!isSupabaseConfigured) return { success: true };
  try {
    if (softDelete) {
      const { error } = await supabase
        .from('products')
        .update({ is_archived: true, is_active: false, updated_at: new Date().toISOString() })
        .eq('id', productId);
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } else {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      // If foreign key constraint blocks deletion (e.g. past inquiries reference this product)
      if (error && (error.code === '23503' || error.message.includes('foreign key'))) {
        console.warn('Foreign key constraint blocked hard delete; safely archiving product instead...');
        const { error: archiveError } = await supabase
          .from('products')
          .update({ is_archived: true, is_active: false, updated_at: new Date().toISOString() })
          .eq('id', productId);
        if (archiveError) {
          return { success: false, error: archiveError.message };
        }
        return { success: true };
      }

      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    }
  } catch (err: any) {
    console.error('Error in deleteProductFromDb:', err);
    return { success: false, error: err?.message || 'Failed to delete decoration from database' };
  }
};

export const upsertCategoryInDb = async (category: Category): Promise<boolean> => {
  if (!isSupabaseConfigured) return true;
  try {
    const payload = mapCategoryToDb(category);
    const { error } = await supabase
      .from('categories')
      .upsert(payload, { onConflict: 'id' });

    if (error) {
      console.error('Error upserting category to Supabase:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Error in upsertCategoryInDb:', err);
    return false;
  }
};

export const deleteCategoryFromDb = async (categoryId: string): Promise<boolean> => {
  if (!isSupabaseConfigured) return true;
  try {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', categoryId);

    if (error) {
      console.error('Error deleting category from Supabase:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Error in deleteCategoryFromDb:', err);
    return false;
  }
};

// ==============================================================================
// CONTACT MESSAGES
// ==============================================================================

export const insertContactMessageToDb = async (
  data: Omit<ContactMessage, 'id' | 'createdAt' | 'status'>
): Promise<{ success: boolean; error?: string }> => {
  if (!isSupabaseConfigured) return { success: true };
  try {
    const id = 'MSG-' + Date.now();
    const { error } = await supabase.from('contact_messages').insert([
      {
        id,
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email?.trim() || null,
        occasion: data.occasion || null,
        message: data.message.trim(),
        status: 'NEW',
        created_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      console.error('Error inserting contact message:', error);
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Database error' };
  }
};

// ==============================================================================
// STORAGE UPLOAD (Supabase Storage with fallback)
// ==============================================================================

export const uploadImageToSupabase = async (
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> => {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured yet');
  }

  onProgress?.(20);
  const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
  const filePath = `catalog/${fileName}`;

  onProgress?.(40);
  const { error: uploadError } = await supabase.storage
    .from('decorations')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    console.error('Supabase storage upload error:', uploadError);
    throw new Error(uploadError.message);
  }

  onProgress?.(80);
  const { data: publicUrlData } = supabase.storage
    .from('decorations')
    .getPublicUrl(filePath);

  onProgress?.(100);
  return publicUrlData.publicUrl;
};
