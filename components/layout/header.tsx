'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Palette, LogIn, LogOut, User } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-context';
import { AuthModal } from '@/components/auth/auth-modal';
import { Button } from '@/components/ui/button';

export function Header() {
  const { user, signOut, loading } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        className="sticky top-0 z-40 border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 via-emerald-400 to-amber-400">
              <Palette className="h-5 w-5 text-zinc-900" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none text-white">Chroma</h1>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500">Color Studio</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {loading ? (
              <div className="h-8 w-20 animate-pulse rounded-lg bg-zinc-800" />
            ) : user ? (
              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 py-1.5 sm:flex">
                  <User className="h-3.5 w-3.5 text-zinc-400" />
                  <span className="text-sm text-zinc-300">{user.email}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => signOut()}
                  className="border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                onClick={() => setAuthOpen(true)}
                className="bg-gradient-to-r from-cyan-500 to-emerald-500 text-white hover:from-cyan-400 hover:to-emerald-400"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Button>
            )}
          </div>
        </div>
      </motion.header>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
