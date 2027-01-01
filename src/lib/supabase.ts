import { createClient } from '@supabase/supabase-js';

/**
 * Supabase client configured with the user's publishable project credentials.
 * Make sure Row Level Security (RLS) is enabled on both `products` and `wishlists`
 * tables so users can only manage their own wishlist items and only ADMIN_EMAIL
 * can insert/delete products.
 */
export const SUPABASE_URL = 'https://mudvdydfedhyerkvgqix.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_HWRs9YQCMWLwxtYukncCxw_SFRVNj5F';

/**
 * Secret PIN to unlock the Admin Dashboard UI (lock icon in the navbar).
 * Change this value anytime you want to update your admin lock PIN.
 * Note: For strict database write protection in production, configure
 * Supabase Row Level Security (RLS) policies on the `products` table.
 */
export const ADMIN_PIN = '8592';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
