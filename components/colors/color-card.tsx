'use client';

import { motion } from 'framer-motion';
import { Copy, Check, Heart, Sparkles } from 'lucide-react';
import { getColorInfo } from '@/lib/colors';
import { useCopyColor } from '@/hooks/use-copy-color';
import { Button } from '@/components/ui/button';

type ColorCardProps = {
  hex: string;
  onFavorite?: (hex: string) => void;
  isFavorited?: boolean;
  onSelect?: (hex: string) => void;
  isSelected?: boolean;
  index?: number;
};

export function ColorCard({ hex, onFavorite, isFavorited, onSelect, isSelected, index = 0 }: ColorCardProps) {
  const { copied, copy } = useCopyColor();
  const info = getColorInfo(hex);
  const isLight = info.textColor === '#0A0A0B';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, type: 'spring', damping: 20, stiffness: 300 }}
      className={`group relative flex flex-col overflow-hidden rounded-xl border transition-all ${
        isSelected ? 'border-white/40 ring-2 ring-white/20' : 'border-white/10'
      }`}
      style={{ backgroundColor: info.hex }}
    >
      <div
        className="flex flex-1 cursor-pointer items-center justify-center p-4"
        onClick={() => onSelect?.(hex)}
      >
        <motion.span
          className="text-sm font-semibold uppercase tracking-wider"
          style={{ color: info.textColor }}
          whileHover={{ scale: 1.05 }}
        >
          {info.hex}
        </motion.span>
      </div>

      <div
        className="flex items-center justify-between gap-2 border-t px-3 py-2.5"
        style={{
          borderColor: isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)',
        }}
      >
        <div className="flex items-center gap-2" style={{ color: info.textColor }}>
          <button
            onClick={() => copy(info.hexString, info.hex)}
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-all hover:bg-black/10 dark:hover:bg-white/10"
            style={{ color: info.textColor }}
            title="Copy HEX"
          >
            {copied === info.hex ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>HEX</span>
          </button>
          <button
            onClick={() => copy(info.rgbString, info.rgbString)}
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-all hover:bg-black/10 dark:hover:bg-white/10"
            style={{ color: info.textColor }}
            title="Copy RGB"
          >
            {copied === info.rgbString ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>RGB</span>
          </button>
        </div>

        {onFavorite && (
          <button
            onClick={() => onFavorite(hex)}
            className={`rounded-md p-1.5 transition-all hover:bg-black/10 dark:hover:bg-white/10 ${
              isFavorited ? 'text-red-400' : ''
            }`}
            style={isFavorited ? {} : { color: info.textColor }}
            title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute right-3 top-3 rounded-full bg-white/20 p-1.5 backdrop-blur-sm"
        >
          <Sparkles className="h-3.5 w-3.5 text-white" />
        </motion.div>
      )}
    </motion.div>
  );
}
