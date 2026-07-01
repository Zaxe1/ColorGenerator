'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Copy, Check, Loader2 } from 'lucide-react';
import { supabase, type ColorHistoryEntry } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/auth-context';
import { useCopyColor } from '@/hooks/use-copy-color';
import { getColorInfo } from '@/lib/colors';

const ACTION_LABELS: Record<string, string> = {
  generated: 'Generated',
  copied: 'Copied',
  picked: 'Picked',
};

export function ColorHistory() {
  const { user } = useAuth();
  const [history, setHistory] = useState<ColorHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const { copied, copy } = useCopyColor();

  const loadHistory = useCallback(async () => {
    if (!user) {
      setHistory([]);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('color_history')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30);

    if (!error && data) {
      setHistory(data as ColorHistoryEntry[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('color_history_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'color_history', filter: `user_id=eq.${user.id}` },
        () => loadHistory()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, loadHistory]);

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
        <History className="h-8 w-8 text-zinc-600" />
        <p className="text-sm text-zinc-500">Sign in to track your color history</p>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
        <History className="h-8 w-8 text-zinc-600" />
        <p className="text-sm text-zinc-500">No history yet. Generate some colors to see them here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <AnimatePresence initial={false}>
        {history.map((entry, i) => {
          const info = getColorInfo(entry.color_hex);
          const time = new Date(entry.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          return (
            <motion.div
              key={entry.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: Math.min(i * 0.02, 0.3) }}
              className="group flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/50 p-2.5 transition-colors hover:border-white/20"
            >
              <div
                className="h-10 w-10 shrink-0 rounded-lg border border-white/10"
                style={{ backgroundColor: info.hex }}
              />
              <div className="flex flex-1 items-center justify-between">
                <div>
                  <span className="font-mono text-sm font-medium text-zinc-200">{info.hex}</span>
                  <span className="ml-2 text-xs text-zinc-500">{ACTION_LABELS[entry.action] ?? entry.action}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-600">{time}</span>
                  <button
                    onClick={() => copy(info.hexString, info.hex)}
                    className="rounded-md p-1.5 text-zinc-500 transition-all hover:bg-white/5 hover:text-zinc-300"
                  >
                    {copied === info.hex ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
