'use client';

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type ColorFavorite = {
  id: string;
  user_id: string;
  color_hex: string;
  color_name: string | null;
  created_at: string;
};

export type ColorHistoryEntry = {
  id: string;
  user_id: string;
  color_hex: string;
  action: string;
  created_at: string;
};
