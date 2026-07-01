'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Heart, History, Eye, Palette, Circle, ScanSearch } from 'lucide-react';
import { Header } from '@/components/layout/header';
import { ColorGenerator } from '@/components/colors/color-generator';
import { ColorWheel } from '@/components/colors/color-wheel';
import { AICompatibility } from '@/components/colors/ai-compatibility';
import { ContrastChecker } from '@/components/colors/contrast-checker';
import { Favorites } from '@/components/colors/favorites';
import { ColorHistory } from '@/components/colors/color-history';
import { useAuth } from '@/components/auth/auth-context';
import { supabase } from '@/lib/supabase/client';
import { normalizeHex } from '@/lib/colors';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Toaster as SonnerToaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

type Tab = 'generator' | 'wheel' | 'ai' | 'contrast' | 'favorites' | 'history';

export default function Home() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('generator');
  const [favoriteHexes, setFavoriteHexes] = useState<string[]>([]);
  const historyCooldown = useRef<Map<string, number>>(new Map());

  const loadFavoriteHexes = useCallback(async () => {
    if (!user) {
      setFavoriteHexes([]);
      return;
    }
    const { data } = await supabase
      .from('color_favorites')
      .select('color_hex')
      .eq('user_id', user.id);
    if (data) {
      setFavoriteHexes(data.map((d: { color_hex: string }) => d.color_hex.toUpperCase()));
    }
  }, [user]);

  const handleFavorite = useCallback(async (hex: string) => {
    const normalized = normalizeHex(hex);
    if (!user) {
      toast.error('Please sign in to save favorites');
      return;
    }

    const existing = favoriteHexes.includes(normalized);
    if (existing) {
      await supabase
        .from('color_favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('color_hex', normalized);
      setFavoriteHexes((prev) => prev.filter((h) => h !== normalized));
      toast.success('Removed from favorites');
    } else {
      const { error } = await supabase
        .from('color_favorites')
        .insert({ color_hex: normalized });
      if (error) {
        toast.error('Failed to save favorite');
        return;
      }
      setFavoriteHexes((prev) => [...prev, normalized]);
      toast.success('Added to favorites', {
        description: normalized,
      });
    }
  }, [user, favoriteHexes]);

  const handleColorGenerated = useCallback((hex: string) => {
    if (!user) return;
    const normalized = normalizeHex(hex);
    const now = Date.now();
    const last = historyCooldown.current.get(normalized) ?? 0;
    if (now - last < 5000) return;
    historyCooldown.current.set(normalized, now);

    supabase
      .from('color_history')
      .insert({ color_hex: normalized, action: 'generated' })
      .then(({ error }) => {
        if (error) console.error('History insert failed:', error);
      });
  }, [user]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <BackgroundDecor />
      <Header />

      <main className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-400">
            <Sparkles className="h-3 w-3 text-cyan-400" />
            <span>WCAG-Compliant Color Tools</span>
          </div>
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400 bg-clip-text text-transparent">
              Chroma
            </span>{' '}
            Color Studio
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
            Generate beautiful palettes, fine-tune with RGB/HSL sliders, check accessibility,
            and save your favorites — all in one place.
          </p>
        </motion.div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="w-full">
          <div className="flex justify-center">
            <TabsList className="mb-6 grid h-auto w-full max-w-3xl grid-cols-3 gap-1 rounded-2xl border border-white/10 bg-zinc-900/50 p-1.5 sm:grid-cols-6">
              <TabsTrigger
                value="generator"
                className="gap-1.5 rounded-xl py-2.5 data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
              >
                <Palette className="h-4 w-4" />
                <span className="hidden sm:inline">Generator</span>
              </TabsTrigger>
              <TabsTrigger
                value="wheel"
                className="gap-1.5 rounded-xl py-2.5 data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
              >
                <Circle className="h-4 w-4" />
                <span className="hidden sm:inline">Wheel</span>
              </TabsTrigger>
              <TabsTrigger
                value="ai"
                className="gap-1.5 rounded-xl py-2.5 data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
              >
                <ScanSearch className="h-4 w-4" />
                <span className="hidden sm:inline">AI Match</span>
              </TabsTrigger>
              <TabsTrigger
                value="contrast"
                className="gap-1.5 rounded-xl py-2.5 data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
              >
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">Contrast</span>
              </TabsTrigger>
              <TabsTrigger
                value="favorites"
                className="gap-1.5 rounded-xl py-2.5 data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
              >
                <Heart className="h-4 w-4" />
                <span className="hidden sm:inline">Favorites</span>
              </TabsTrigger>
              <TabsTrigger
                value="history"
                className="gap-1.5 rounded-xl py-2.5 data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
              >
                <History className="h-4 w-4" />
                <span className="hidden sm:inline">History</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="generator" className="mt-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ColorGenerator
                onFavorite={handleFavorite}
                favorites={favoriteHexes}
                onColorGenerated={handleColorGenerated}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="wheel" className="mt-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-4 flex items-center gap-2">
                <Circle className="h-5 w-5 text-cyan-400" />
                <h3 className="text-lg font-semibold">Color Wheel & Harmony</h3>
              </div>
              <ColorWheel
                onFavorite={handleFavorite}
                favorites={favoriteHexes}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="ai" className="mt-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-4 flex items-center gap-2">
                <ScanSearch className="h-5 w-5 text-emerald-400" />
                <h3 className="text-lg font-semibold">AI Color Compatibility</h3>
              </div>
              <p className="mb-6 max-w-2xl text-sm text-zinc-400">
                Upload an image and pick a color — the AI analyzes the image's dominant colors
                using k-means clustering and scores how well your color fits.
              </p>
              <AICompatibility />
            </motion.div>
          </TabsContent>

          <TabsContent value="contrast" className="mt-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="mx-auto max-w-2xl"
            >
              <div className="mb-4 flex items-center gap-2">
                <Eye className="h-5 w-5 text-cyan-400" />
                <h3 className="text-lg font-semibold">Contrast Checker</h3>
              </div>
              <ContrastChecker />
            </motion.div>
          </TabsContent>

          <TabsContent value="favorites" className="mt-0" forceMount>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-4 flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-400" />
                <h3 className="text-lg font-semibold">Your Favorites</h3>
                {user && (
                  <FavoriteLoader onLoad={loadFavoriteHexes} />
                )}
              </div>
              <Favorites />
            </motion.div>
          </TabsContent>

          <TabsContent value="history" className="mt-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="mx-auto max-w-2xl"
            >
              <div className="mb-4 flex items-center gap-2">
                <History className="h-5 w-5 text-amber-400" />
                <h3 className="text-lg font-semibold">Recent History</h3>
              </div>
              <ColorHistory />
            </motion.div>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <footer className="mt-16 border-t border-white/10 pt-6 text-center">
          <p className="text-xs text-zinc-600">
            Built with Next.js, Tailwind CSS, Supabase & Framer Motion
          </p>
        </footer>
      </main>

      <SonnerToaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: 'group toast bg-zinc-900 text-white border-white/10 shadow-xl',
            description: 'text-zinc-400',
          },
        }}
      />
    </div>
  );
}

function FavoriteLoader({ onLoad }: { onLoad: () => void }) {
  const loaded = useRef(false);
  if (!loaded.current) {
    loaded.current = true;
    queueMicrotask(onLoad);
  }
  return null;
}

function BackgroundDecor() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <motion.div
        animate={{
          x: [0, 100, 0],
          y: [0, 50, 0],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl"
      />
      <motion.div
        animate={{
          x: [0, -80, 0],
          y: [0, 60, 0],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
        className="absolute -right-40 top-20 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl"
      />
      <motion.div
        animate={{
          x: [0, 60, 0],
          y: [0, -40, 0],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        className="absolute bottom-0 left-1/2 h-96 w-96 rounded-full bg-amber-500/5 blur-3xl"
      />
    </div>
  );
}


