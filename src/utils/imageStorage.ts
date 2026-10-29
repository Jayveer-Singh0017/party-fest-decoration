import { isSupabaseConfigured } from '../lib/supabase';
import { uploadImageToSupabase } from '../services/supabaseService';

// Image Storage & Upload Utility for Partyfest Decoration Admin

export interface ImageUploadResult {
  url: string;
  filename: string;
  sizeBytes: number;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export const validateImageFile = (file: File): { valid: boolean; error?: string } => {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Unsupported file format (${file.type || 'unknown'}). Please upload JPEG, PNG, or WebP.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File is too large (${sizeMb} MB). Maximum allowed size is 5.0 MB.`,
    };
  }

  return { valid: true };
};

// Convert File to Base64 data string
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};


/**
 * Uploads an image file to Supabase Storage ('decorations' bucket).
 * If Supabase is not configured or fails, falls back gracefully to client-side Base64 Data URL.
 */
export const uploadImageFile = async (
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> => {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  if (isSupabaseConfigured) {
    try {
      return await uploadImageToSupabase(file, onProgress);
    } catch (err) {
      console.warn('Supabase storage upload failed, falling back to base64:', err);
    }
  }

  // Graceful client-side fallback
  onProgress?.(30);
  const base64Data = await fileToBase64(file);
  onProgress?.(100);
  return base64Data;
};

// Studio catalog preset images for fast selection
export const STUDIO_GALLERY_PRESETS = [
  { label: 'Hero Grand Arch', url: '/images/hero-balloon.jpg' },
  { label: 'Black & Gold Ring', url: '/images/birthday-decor.jpg' },
  { label: 'Anniversary Ring', url: '/images/anniversary-ring.jpg' },
  { label: 'Pastel Baby Shower', url: '/images/baby-shower-decor.jpg' },
  { label: 'Romantic Canopy Cabana', url: '/images/romantic-canopy.jpg' },
  { label: 'Car Boot Surprise', url: '/images/car-boot-decor.jpg' },
  { label: 'Kids Pastel Arch', url: '/images/kids-balloon-decor.jpg' },
  { label: 'Marquee Light Garland', url: '/images/marquee-balloon.jpg' },
  { label: 'Metallic Wall Garland', url: '/images/garland-metallic.jpg' },
  { label: 'Bachelorette Glam', url: '/images/bachelor-party.jpg' },
];
