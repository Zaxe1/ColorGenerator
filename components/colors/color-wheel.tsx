'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Heart, Plus } from 'lucide-react';
import {
  hslToHex,
  hexToHsl,
  hexToRgb,
  getColorInfo,
  getHarmonyColors,
  HARMONY_RULES,
  polarToAngle,
  polarToSaturation,
  getColorExports,
  type HarmonyType,
  type ColorExport,
} from '@/lib/colors';
import { useCopyColor } from '@/hooks/use-copy-color';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type ColorWheelProps = {
  onFavorite: (hex: string) => void;
  favorites: string[];
};

const WHEEL_SIZE = 280;
const WHEEL_RADIUS = WHEEL_SIZE / 2;
const INDICATOR_RADIUS = 8;

export function ColorWheel({ onFavorite, favorites }: ColorWheelProps) {
  const wheelRef = useRef<HTMLCanvasElement>(null);
  const [hue, setHue] = useState(200);
  const [saturation, setSaturation] = useState(75);
  const [lightness, setLightness] = useState(50);
  const [harmony, setHarmony] = useState<HarmonyType>('complementary');
  const [dragging, setDragging] = useState(false);
  const { copied, copy } = useCopyColor();

  const currentHex = hslToHex({ h: hue, s: saturation, l: lightness });
  const info = getColorInfo(currentHex);
  const exports = getColorExports(currentHex);

  const harmonyColors = getHarmonyColors(currentHex, harmony);

  const drawWheel = useCallback(() => {
    const canvas = wheelRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = WHEEL_SIZE;
    const radius = WHEEL_RADIUS;
    const cx = radius;
    const cy = radius;

    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const idx = (y * size + x) * 4;

        if (dist <= radius) {
          let angle = Math.atan2(dy, dx) * (180 / Math.PI);
          if (angle < 0) angle += 360;
          const sat = Math.min((dist / radius) * 100, 100);

          const { r, g, b } = hexToRgb(
            hslToHex({ h: angle, s: sat, l: 50 })
          );

          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;

          if (dist > radius - 2) {
            data[idx + 3] = 255 - (dist - (radius - 2)) * 120;
          }
        } else {
          data[idx + 3] = 0;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }, []);

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  const getPointerPos = (e: React.PointerEvent | PointerEvent) => {
    const canvas = wheelRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const updateFromPointer = (e: React.PointerEvent | PointerEvent) => {
    const { x, y } = getPointerPos(e);
    const angle = polarToAngle(x, y, WHEEL_RADIUS, WHEEL_RADIUS);
    const sat = polarToSaturation(x, y, WHEEL_RADIUS, WHEEL_RADIUS, WHEEL_RADIUS);
    setHue(Math.round(angle));
    setSaturation(Math.round(sat));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromPointer(e);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    updateFromPointer(e);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
  };

  const indicatorAngle = (hue * Math.PI) / 180;
  const indicatorDist = (saturation / 100) * WHEEL_RADIUS;
  const indicatorX = WHEEL_RADIUS + indicatorDist * Math.cos(indicatorAngle);
  const indicatorY = WHEEL_RADIUS + indicatorDist * Math.sin(indicatorAngle);

  const harmonyAngles = HARMONY_RULES.find((r) => r.type === harmony)?.angles ?? [0];

  return (
    <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
      {/* Wheel + lightness slider */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative" style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}>
          <canvas
            ref={wheelRef}
            width={WHEEL_SIZE}
            height={WHEEL_SIZE}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="cursor-crosshair rounded-full touch-none"
            style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}
          />

          {/* Harmony indicator lines */}
          <svg
            className="pointer-events-none absolute inset-0"
            width={WHEEL_SIZE}
            height={WHEEL_SIZE}
          >
            {harmony !== 'monochromatic' &&
              harmonyAngles.map((offset, i) => {
                if (offset === 0) return null;
                const a = ((hue + offset) * Math.PI) / 180;
                const x2 = WHEEL_RADIUS + indicatorDist * Math.cos(a);
                const y2 = WHEEL_RADIUS + indicatorDist * Math.sin(a);
                return (
                  <line
                    key={i}
                    x1={indicatorX}
                    y1={indicatorY}
                    x2={x2}
                    y2={y2}
                    stroke="rgba(255,255,255,0.5)"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                );
              })}
          </svg>

          {/* Main indicator */}
          <motion.div
            className="pointer-events-none absolute z-10 rounded-full border-2 border-white shadow-lg"
            style={{
              width: INDICATOR_RADIUS * 2,
              height: INDICATOR_RADIUS * 2,
              backgroundColor: currentHex,
              borderColor: info.textColor,
              left: indicatorX - INDICATOR_RADIUS,
              top: indicatorY - INDICATOR_RADIUS,
            }}
            animate={{ scale: dragging ? 1.3 : 1 }}
            transition={{ type: 'spring', damping: 20, stiffness: 400 }}
          />

          {/* Harmony dots */}
          {harmony !== 'monochromatic' &&
            harmonyAngles.map((offset, i) => {
              if (offset === 0) return null;
              const a = ((hue + offset) * Math.PI) / 180;
              const hx = WHEEL_RADIUS + indicatorDist * Math.cos(a);
              const hy = WHEEL_RADIUS + indicatorDist * Math.sin(a);
              return (
                <motion.div
                  key={`dot-${i}`}
                  className="pointer-events-none absolute z-10 h-3 w-3 rounded-full border-2 border-white/80 shadow-md"
                  style={{
                    backgroundColor: harmonyColors[i],
                    left: hx - 6,
                    top: hy - 6,
                  }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                />
              );
            })}
        </div>

        {/* Lightness slider */}
        <div className="w-full max-w-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Lightness</span>
            <span className="text-xs font-mono tabular-nums text-zinc-300">{lightness}%</span>
          </div>
          <div className="relative">
            <div
              className="pointer-events-none absolute inset-y-1/2 h-2 w-full -translate-y-1/2 rounded-full"
              style={{
                background: `linear-gradient(to right, hsl(${hue}, ${saturation}%, 5%), hsl(${hue}, ${saturation}%, 50%), hsl(${hue}, ${saturation}%, 95%))`,
              }}
            />
            <Slider
              value={[lightness]}
              max={100}
              step={1}
              onValueChange={([v]) => setLightness(v)}
              className="relative z-10"
            />
          </div>
        </div>
      </div>

      {/* Right panel: harmony + values + export */}
      <div className="space-y-5">
        {/* Harmony selector */}
        <div>
          <h4 className="mb-2 text-sm font-semibold text-zinc-300">Color Harmony</h4>
          <Tabs value={harmony} onValueChange={(v) => setHarmony(v as HarmonyType)}>
            <TabsList className="flex flex-wrap h-auto gap-1 bg-zinc-800/50 p-1">
              {HARMONY_RULES.map((rule) => (
                <TabsTrigger
                  key={rule.type}
                  value={rule.type}
                  className="text-xs data-[state=active]:bg-zinc-700 data-[state=active]:text-white"
                >
                  {rule.label.split(' ')[0]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <p className="mt-2 text-xs text-zinc-500">
            {HARMONY_RULES.find((r) => r.type === harmony)?.description}
          </p>
        </div>

        {/* Harmony palette */}
        <div>
          <h4 className="mb-2 text-sm font-semibold text-zinc-300">Harmony Palette</h4>
          <div className="grid grid-cols-5 gap-2">
            {harmonyColors.map((hex, i) => {
              const ci = getColorInfo(hex);
              const isFav = favorites.includes(hex.toUpperCase());
              return (
                <motion.div
                  key={`${hex}-${i}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="group relative overflow-hidden rounded-lg border border-white/10"
                  style={{ backgroundColor: hex }}
                >
                  <div className="flex h-16 items-center justify-center">
                    <span className="text-[10px] font-semibold uppercase" style={{ color: ci.textColor }}>
                      {hex}
                    </span>
                  </div>
                  <button
                    onClick={() => onFavorite(hex)}
                    className={`absolute right-1 top-1 rounded p-1 transition-opacity ${
                      isFav ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                    style={{ color: isFav ? '#f87171' : ci.textColor }}
                  >
                    <Heart className={`h-3 w-3 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Color values + export */}
        <div className="rounded-xl border border-white/10 bg-zinc-900/50 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div
              className="h-12 w-12 shrink-0 rounded-lg border border-white/20"
              style={{ backgroundColor: currentHex }}
            />
            <div>
              <div className="text-sm font-semibold text-white">{info.hexString}</div>
              <div className="text-xs text-zinc-500">Selected color</div>
            </div>
          </div>

          <div className="space-y-2">
            <ExportRow label="HEX" value={exports.hex} copied={copied === exports.hex} onCopy={() => copy(exports.hex, exports.hex)} />
            <ExportRow label="RGB" value={exports.rgb} copied={copied === exports.rgb} onCopy={() => copy(exports.rgb, exports.rgb)} />
            <ExportRow label="HSL" value={exports.hsl} copied={copied === exports.hsl} onCopy={() => copy(exports.hsl, exports.hsl)} />
            <ExportRow label="CMYK" value={exports.cmyk} copied={copied === exports.cmyk} onCopy={() => copy(exports.cmyk, exports.cmyk)} />
            <ExportRow label="Photoshop" value={exports.photoshop} copied={copied === exports.photoshop} onCopy={() => copy(exports.photoshop, exports.photoshop)} />
            <ExportRow label="Figma" value={exports.figma} copied={copied === exports.figma} onCopy={() => copy(exports.figma, exports.figma)} />
          </div>

          <div className="mt-3 rounded-lg border border-white/10 bg-zinc-800/50 p-3">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400">CSS Variables</span>
              <button
                onClick={() => copy(exports.css, exports.css)}
                className="text-zinc-500 transition-colors hover:text-zinc-300"
              >
                {copied === exports.css ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap text-xs text-zinc-300">
              <code>{exports.css}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

function ExportRow({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-zinc-800/30 px-3 py-2">
      <div className="flex items-center gap-2 overflow-hidden">
        <span className="shrink-0 text-xs font-semibold text-zinc-500">{label}</span>
        <span className="truncate font-mono text-xs text-zinc-200">{value}</span>
      </div>
      <button
        onClick={onCopy}
        className="shrink-0 rounded p-1 text-zinc-500 transition-colors hover:text-zinc-300"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}
