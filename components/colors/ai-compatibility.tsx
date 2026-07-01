'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, ImageIcon, Sparkles, Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import {
  loadImageData,
  analyzeImageData,
  scoreCompatibility,
  type ImageAnalysis,
  type CompatibilityScore,
  type DominantColor,
} from '@/lib/color-analysis';
import { hslToHex, getColorInfo, type HSL } from '@/lib/colors';
import { useCopyColor } from '@/hooks/use-copy-color';
import { Copy, Check } from 'lucide-react';
import { Slider } from '@/components/ui/slider';

type AICompatibilityProps = {
  onColorSelect?: (hex: string) => void;
};

export function AICompatibility({ onColorSelect }: AICompatibilityProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ImageAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [targetHsl, setTargetHsl] = useState<HSL>({ h: 200, s: 70, l: 50 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { copied, copy } = useCopyColor();

  const targetHex = hslToHex(targetHsl);
  const targetInfo = getColorInfo(targetHex);
  const score = analysis ? scoreCompatibility(targetHex, analysis) : null;

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPG, WebP)');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB');
      return;
    }

    setError(null);
    setLoading(true);
    setAnalysis(null);

    try {
      const url = URL.createObjectURL(file);
      setImageUrl(url);

      const imageData = await loadImageData(file);
      const result = analyzeImageData(imageData, 5);
      setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze image');
      setImageUrl(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Target color picker */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <h4 className="text-sm font-semibold text-zinc-300">Your Color</h4>
        </div>
        <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
          <div className="flex flex-col items-center gap-2">
            <div
              className="h-20 w-20 rounded-xl border border-white/20 shadow-lg"
              style={{ backgroundColor: targetHex }}
            />
            <span className="font-mono text-xs text-zinc-400">{targetHex}</span>
          </div>
          <div className="space-y-3">
            <HueSlider
              label="Hue"
              value={targetHsl.h}
              onChange={(h) => setTargetHsl((p) => ({ ...p, h }))}
            />
            <SliderRow
              label="Saturation"
              value={targetHsl.s}
              onChange={(s) => setTargetHsl((p) => ({ ...p, s }))}
              gradient={`linear-gradient(to right, hsl(${targetHsl.h}, 0%, ${targetHsl.l}%), hsl(${targetHsl.h}, 100%, ${targetHsl.l}%))`}
            />
            <SliderRow
              label="Lightness"
              value={targetHsl.l}
              onChange={(l) => setTargetHsl((p) => ({ ...p, l }))}
              gradient={`linear-gradient(to right, hsl(${targetHsl.h}, ${targetHsl.s}%, 0%), hsl(${targetHsl.h}, ${targetHsl.s}%, 50%), hsl(${targetHsl.h}, ${targetHsl.s}%, 100%))`}
            />
          </div>
        </div>
      </div>

      {/* Upload zone */}
      {!imageUrl && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-zinc-700 bg-zinc-900/30 py-16 transition-all hover:border-cyan-500/50 hover:bg-zinc-900/50"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-800">
            <Upload className="h-8 w-8 text-zinc-500" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-zinc-300">Drop an image here or click to upload</p>
            <p className="mt-1 text-xs text-zinc-500">PNG, JPG, WebP up to 10MB</p>
          </div>
        </motion.div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
      />

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image preview + loading */}
      {imageUrl && (
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-2xl border border-white/10">
            <img src={imageUrl} alt="Uploaded" className="w-full object-contain max-h-80 bg-zinc-900" />
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
                  <p className="text-sm text-zinc-300">Analyzing image colors...</p>
                </div>
              </div>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute right-3 top-3 rounded-lg border border-white/20 bg-black/50 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
              title="Upload different image"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      <AnimatePresence>
        {analysis && score && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="space-y-5"
          >
            {/* Score gauge */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-6">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-8">
                <ScoreRing score={score.total} grade={score.grade} />
                <div className="flex-1 space-y-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-white">Compatibility Score</span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                          score.grade === 'A'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : score.grade === 'B'
                              ? 'bg-cyan-500/20 text-cyan-400'
                              : score.grade === 'C'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        Grade {score.grade}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-zinc-400">{score.recommendation}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge label="Relationship" value={score.relationship} />
                    <Badge
                      label="Image Tone"
                      value={analysis.avgTemperature}
                    />
                    <Badge label="Avg Saturation" value={`${analysis.avgSaturation}%`} />
                  </div>
                </div>
              </div>

              {/* Sub-scores */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <SubScore label="Harmony" value={score.harmony} />
                <SubScore label="Contrast" value={score.contrast} />
                <SubScore label="Temperature" value={score.temperature} />
                <SubScore label="Saturation" value={score.saturation} />
              </div>
            </div>

            {/* Dominant colors from image */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-5">
              <div className="mb-3 flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-emerald-400" />
                <h4 className="text-sm font-semibold text-zinc-300">
                  Image Dominant Colors
                </h4>
                <span className="text-xs text-zinc-500">
                  {analysis.sampleCount.toLocaleString()} samples
                </span>
              </div>
              <div className="grid grid-cols-5 gap-3">
                {analysis.colors.map((color, i) => (
                  <DominantSwatch
                    key={i}
                    color={color}
                    index={i}
                    copied={copied}
                    onCopy={copy}
                    onSelect={onColorSelect}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ScoreRing({ score, grade }: { score: number; grade: string }) {
  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (score / 100) * circumference;
  const color =
    grade === 'A' ? '#10b981' : grade === 'B' ? '#06b6d4' : grade === 'C' ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative h-32 w-32 shrink-0">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
        <motion.circle
          cx="60"
          cy="60"
          r="52"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-3xl font-bold tabular-nums"
          style={{ color }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: 'spring' }}
        >
          {score}
        </motion.span>
        <span className="text-[10px] uppercase tracking-wider text-zinc-500">/ 100</span>
      </div>
    </div>
  );
}

function SubScore({ label, value }: { label: string; value: number }) {
  const color = value >= 75 ? '#10b981' : value >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <div className="rounded-xl border border-white/10 bg-zinc-800/30 p-3">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs text-zinc-500">{label}</span>
        <span className="text-xs font-mono font-medium tabular-nums" style={{ color }}>
          {value}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-zinc-700">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

function DominantSwatch({
  color,
  index,
  copied,
  onCopy,
  onSelect,
}: {
  color: DominantColor;
  index: number;
  copied: string | null;
  onCopy: (text: string, label?: string) => void;
  onSelect?: (hex: string) => void;
}) {
  const info = getColorInfo(color.hex);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.08 }}
      className="group relative overflow-hidden rounded-xl border border-white/10"
      style={{ backgroundColor: color.hex }}
    >
      <div className="flex h-20 flex-col items-center justify-center p-2">
        <span className="text-[10px] font-semibold uppercase" style={{ color: info.textColor }}>
          {color.hex}
        </span>
        <span className="mt-0.5 text-[9px]" style={{ color: info.textColor, opacity: 0.7 }}>
          {color.populationPercent.toFixed(0)}%
        </span>
      </div>
      <div
        className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 py-1.5 opacity-0 transition-opacity group-hover:opacity-100"
        style={{ backgroundColor: info.textColor === '#0A0A0B' ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.15)' }}
      >
        <button
          onClick={() => onCopy(color.hex, color.hex)}
          className="rounded p-1"
          style={{ color: info.textColor }}
        >
          {copied === color.hex ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
        </button>
        {onSelect && (
          <button
            onClick={() => onSelect(color.hex)}
            className="rounded p-1"
            style={{ color: info.textColor }}
            title="Use as target"
          >
            <Sparkles className="h-3 w-3" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

function Badge({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-800/50 px-2.5 py-1">
      <span className="text-xs text-zinc-500">{label}</span>
      <span className="text-xs font-medium capitalize text-zinc-200">{value}</span>
    </div>
  );
}

function HueSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-xs font-medium text-zinc-400">{label}</span>
      <div className="relative flex-1">
        <div className="pointer-events-none absolute inset-y-1/2 h-2 w-full -translate-y-1/2 rounded-full" style={{ background: 'linear-gradient(to right, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))' }} />
        <Slider value={[value]} max={360} step={1} onValueChange={([v]) => onChange(v)} className="relative z-10" />
      </div>
      <span className="w-10 shrink-0 text-right text-xs font-mono tabular-nums text-zinc-300">{value}</span>
    </div>
  );
}

function SliderRow({ label, value, onChange, gradient }: { label: string; value: number; onChange: (v: number) => void; gradient: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-xs font-medium text-zinc-400">{label}</span>
      <div className="relative flex-1">
        <div className="pointer-events-none absolute inset-y-1/2 h-2 w-full -translate-y-1/2 rounded-full" style={{ background: gradient }} />
        <Slider value={[value]} max={100} step={1} onValueChange={([v]) => onChange(v)} className="relative z-10" />
      </div>
      <span className="w-10 shrink-0 text-right text-xs font-mono tabular-nums text-zinc-300">{value}%</span>
    </div>
  );
}
