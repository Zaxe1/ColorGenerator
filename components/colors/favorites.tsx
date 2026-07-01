'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Copy, Check, Trash2, Loader2 } from 'lucide-react';
import { supabase, type ColorFavorite } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/auth-context';
import { useCopyColor } from '@/hooks/use-copy-color';
import { getColorInfo } from '@/lib/colors';

export function Favorites() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<ColorFavorite[]>([]);
  const [loading, setLoading] = useState(true);
  const { copied, copy } = useCopyColor();

  const loadFavorites = useCallback(async () => {
    if (!user) {
      setFavorites([]);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('color_favorites')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setFavorites(data as ColorFavorite[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('color_favorites_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'color_favorites', filter: `user_id=eq.${user.id}` },
        () => loadFavorites()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, loadFavorites]);

  const removeFavorite = async (id: string) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
    await supabase.from('color_favorites').delete().eq('id', id);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
        <Heart className="h-8 w-8 text-zinc-600" />
        <p className="text-sm text-zinc-500">Sign in to save your favorite colors</p>
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
        <Heart className="h-8 w-8 text-zinc-600" />
        <p className="text-sm text-zinc-500">No favorites yet. Click the heart on any color to save it.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      <AnimatePresence>
        {favorites.map((fav, i) => {
          const info = getColorInfo(fav.color_hex);
          return (
            <motion.div
              key={fav.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.03 }}
              className="group relative overflow-hidden rounded-xl border border-white/10"
              style={{ backgroundColor: info.hex }}
            >
              <div className="flex h-20 items-center justify-center">
                <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: info.textColor }}>
                  {info.hex}
                </span>
              </div>
              <div
                className="flex items-center justify-between px-3 py-2"
                style={{
                  borderTop: `1px solid ${info.textColor === '#0A0A0B' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)'}`,
                }}
              >
                <button
                  onClick={() => copy(info.hexString, info.hex)}
                  className="flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium transition-all hover:bg-black/10 dark:hover:bg-white/10"
                  style={{ color: info.textColor }}
                >
                  {copied === info.hex ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
                <button
                  onClick={() => removeFavorite(fav.id)}
                  className="rounded-md p-1 transition-all hover:bg-black/10 dark:hover:bg-white/10"
                  style={{ color: info.textColor }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
