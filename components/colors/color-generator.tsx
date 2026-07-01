'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shuffle, Lock, Unlock, Plus, Trash2 } from 'lucide-react';
import { ColorCard } from '@/components/colors/color-card';
import { ColorSliders } from '@/components/colors/color-sliders';
import {
  generateHarmonPalette,
  generateAnalogous,
  generateComplementary,
  generateTriadic,
  generateMonochromatic,
  randomPalette,
  getColorInfo,
  hexToRgb,
  rgbToHex,
  hexToHsl,
  hslToHex,
  type ColorInfo,
} from '@/lib/colors';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type GeneratorMode = 'random' | 'harmonious' | 'analogous' | 'complementary' | 'triadic' | 'monochromatic';
type SliderMode = 'rgb' | 'hsl';

type ColorGeneratorProps = {
  onFavorite: (hex: string) => void;
  favorites: string[];
  onColorGenerated: (hex: string) => void;
};

export function ColorGenerator({ onFavorite, favorites, onColorGenerated }: ColorGeneratorProps) {
  const [palette, setPalette] = useState<string[]>(() => randomPalette(5));
  const [locked, setLocked] = useState<boolean[]>([false, false, false, false, false]);
  const [mode, setMode] = useState<GeneratorMode>('harmonious');
  const [selected, setSelected] = useState(0);
  const [sliderMode, setSliderMode] = useState<SliderMode>('rgb');

  const generate = useCallback(() => {
    setPalette((prev) => {
      let newColors: string[];
      const base = prev[selected];
      switch (mode) {
        case 'random':
          newColors = randomPalette(5);
          break;
        case 'harmonious':
          newColors = generateHarmonPalette(base);
          break;
        case 'analogous':
          newColors = generateAnalogous(base);
          break;
        case 'complementary':
          newColors = generateComplementary(base);
          break;
        case 'triadic':
          newColors = generateTriadic(base);
          break;
        case 'monochromatic':
          newColors = generateMonochromatic(base);
          break;
        default:
          newColors = randomPalette(5);
      }
      const result = prev.map((c, i) => (locked[i] ? c : newColors[i] ?? c));
      result.forEach((c) => onColorGenerated(c));
      return result;
    });
  }, [mode, locked, selected, onColorGenerated]);

  const toggleLock = (index: number) => {
    setLocked((prev) => prev.map((l, i) => (i === index ? !l : l)));
  };

  const updateColor = (index: number, hex: string) => {
    setPalette((prev) => prev.map((c, i) => (i === index ? hex : c)));
  };

  const addColor = () => {
    if (palette.length >= 8) return;
    setPalette((prev) => [...prev, randomPalette(1)[0]]);
    setLocked((prev) => [...prev, false]);
  };

  const removeColor = (index: number) => {
    if (palette.length <= 2) return;
    setPalette((prev) => prev.filter((_, i) => i !== index));
    setLocked((prev) => prev.filter((_, i) => i !== index));
    if (selected >= palette.length - 1) setSelected(palette.length - 2);
  };

  const selectedHex = palette[selected] ?? palette[0];
  const selectedInfo: ColorInfo = getColorInfo(selectedHex);

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={mode} onValueChange={(v) => setMode(v as GeneratorMode)}>
          <TabsList className="flex flex-wrap h-auto gap-1 bg-zinc-800/50 p-1">
            <TabsTrigger value="harmonious" className="data-[state=active]:bg-zinc-700 data-[state=active]:text-white">Harmonious</TabsTrigger>
            <TabsTrigger value="analogous" className="data-[state=active]:bg-zinc-700 data-[state=active]:text-white">Analogous</TabsTrigger>
            <TabsTrigger value="complementary" className="data-[state=active]:bg-zinc-700 data-[state=active]:text-white">Complement</TabsTrigger>
            <TabsTrigger value="triadic" className="data-[state=active]:bg-zinc-700 data-[state=active]:text-white">Triadic</TabsTrigger>
            <TabsTrigger value="monochromatic" className="data-[state=active]:bg-zinc-700 data-[state=active]:text-white">Mono</TabsTrigger>
            <TabsTrigger value="random" className="data-[state=active]:bg-zinc-700 data-[state=active]:text-white">Random</TabsTrigger>
          </TabsList>
        </Tabs>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            onClick={generate}
            className="bg-gradient-to-r from-cyan-500 to-emerald-500 text-white hover:from-cyan-400 hover:to-emerald-400"
          >
            <Shuffle className="h-4 w-4" />
            Generate
          </Button>
        </motion.div>
      </div>

      {/* Palette grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {palette.map((hex, i) => {
          const info = getColorInfo(hex);
          return (
            <div key={i} className="relative">
              <ColorCard
                hex={hex}
                index={i}
                isSelected={selected === i}
                onSelect={(h) => setSelected(i)}
                onFavorite={onFavorite}
                isFavorited={favorites.includes(hex.toUpperCase())}
              />
              <div className="mt-1.5 flex items-center justify-between px-1">
                <button
                  onClick={() => toggleLock(i)}
                  className={`rounded-md p-1 text-xs transition-colors ${
                    locked[i] ? 'text-cyan-400' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                  title={locked[i] ? 'Unlock' : 'Lock color'}
                >
                  {locked[i] ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                </button>
                {palette.length > 2 && (
                  <button
                    onClick={() => removeColor(i)}
                    className="rounded-md p-1 text-xs text-zinc-500 transition-colors hover:text-red-400"
                    title="Remove"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {palette.length < 8 && (
          <button
            onClick={addColor}
            className="flex min-h-[100px] items-center justify-center rounded-xl border-2 border-dashed border-zinc-700 text-zinc-500 transition-all hover:border-zinc-600 hover:text-zinc-400"
          >
            <Plus className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Selected color editor with sliders */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-300">Adjust Selected Color</h3>
          <Tabs value={sliderMode} onValueChange={(v) => setSliderMode(v as SliderMode)}>
            <TabsList className="h-8 bg-zinc-800">
              <TabsTrigger value="rgb" className="h-6 text-xs data-[state=active]:bg-zinc-700 data-[state=active]:text-white">RGB</TabsTrigger>
              <TabsTrigger value="hsl" className="h-6 text-xs data-[state=active]:bg-zinc-700 data-[state=active]:text-white">HSL</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={sliderMode}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            <ColorSliders
              hex={selectedHex}
              mode={sliderMode}
              onChange={(hex) => updateColor(selected, hex)}
            />
          </motion.div>
        </AnimatePresence>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          <InfoChip label="HEX" value={selectedInfo.hexString} />
          <InfoChip label="RGB" value={selectedInfo.rgbString} />
          <InfoChip label="HSL" value={selectedInfo.hslString} />
        </div>
      </div>
    </div>
  );
}

function InfoChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-zinc-800/50 px-3 py-1.5">
      <span className="text-xs font-semibold text-zinc-500">{label}</span>
      <span className="text-xs font-medium text-zinc-200">{value}</span>
    </div>
  );
}
