'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, RefreshCw, ArrowDownUp } from 'lucide-react';
import { getContrast, isValidHex, normalizeHex, getColorInfo, type ContrastResult } from '@/lib/colors';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const PRESETS = [
  { fg: '#FFFFFF', bg: '#0A0A0B', label: 'White on Black' },
  { fg: '#000000', bg: '#FFFFFF', label: 'Black on White' },
  { fg: '#FAFAFA', bg: '#3B82F6', label: 'Light on Blue' },
  { fg: '#1E293B', bg: '#F1F5F9', label: 'Dark on Light' },
  { fg: '#FBBF24', bg: '#1E1B4B', label: 'Amber on Indigo' },
];

export function ContrastChecker() {
  const [fg, setFg] = useState('#FFFFFF');
  const [bg, setBg] = useState('#3B82F6');

  const fgValid = isValidHex(fg);
  const bgValid = isValidHex(bg);

  const result: ContrastResult | null = useMemo(() => {
    if (!fgValid || !bgValid) return null;
    return getContrast(normalizeHex(fg), normalizeHex(bg));
  }, [fg, bg, fgValid, bgValid]);

  const swap = () => {
    setFg(bg);
    setBg(fg);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <ColorInputField label="Foreground (Text)" value={fg} onChange={setFg} valid={fgValid} />
        <ColorInputField label="Background" value={bg} onChange={setBg} valid={bgValid} />
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => { setFg(p.fg); setBg(p.bg); }}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-400 transition-all hover:border-white/20 hover:text-zinc-200"
            >
              {p.label}
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={swap} className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700">
          <ArrowDownUp className="h-3.5 w-3.5" />
          Swap
        </Button>
      </div>

      {/* Preview */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${fg}-${bg}`}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-white/10 p-8"
          style={{ backgroundColor: bgValid ? normalizeHex(bg) : '#1a1a1a' }}
        >
          <div className="space-y-3">
            <h3 className="text-2xl font-bold sm:text-3xl" style={{ color: fgValid ? normalizeHex(fg) : '#fff' }}>
              The quick brown fox jumps
            </h3>
            <p className="text-sm sm:text-base" style={{ color: fgValid ? normalizeHex(fg) : '#fff' }}>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <span className="rounded px-2 py-1 text-xs font-medium" style={{ color: fgValid ? normalizeHex(fg) : '#fff', border: `1px solid ${fgValid ? normalizeHex(fg) : '#fff'}` }}>
                Button
              </span>
              <span className="text-xs underline" style={{ color: fgValid ? normalizeHex(fg) : '#fff' }}>
                Link text
              </span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Results */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-zinc-900/50 py-6">
            <span className="text-4xl font-bold tabular-nums text-white sm:text-5xl">
              {result.ratioFormatted}
            </span>
            <div className="text-left">
              <div className="text-sm font-medium text-zinc-400">Contrast Ratio</div>
              <div className="text-xs text-zinc-500">WCAG 2.1</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ComplianceCard label="AA" sub="Normal (4.5)" pass={result.AA_normal} />
            <ComplianceCard label="AA" sub="Large (3.0)" pass={result.AA_large} />
            <ComplianceCard label="AAA" sub="Normal (7.0)" pass={result.AAA_normal} />
            <ComplianceCard label="AAA" sub="Large (4.5)" pass={result.AAA_large} />
          </div>
        </motion.div>
      )}
    </div>
  );
}

function ColorInputField({
  label,
  value,
  onChange,
  valid,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  valid: boolean;
}) {
  const displayColor = valid ? normalizeHex(value) : '#000000';
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-zinc-400">{label}</label>
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-800/50 p-2">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-white/10">
          <div className="absolute inset-0" style={{ backgroundColor: displayColor }} />
          <input
            type="color"
            value={displayColor}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </div>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#000000"
          className={`border-zinc-700 bg-zinc-900 font-mono uppercase text-white ${
            !valid ? 'border-red-500/50' : ''
          }`}
        />
      </div>
      {!valid && <p className="text-xs text-red-400">Invalid HEX format</p>}
    </div>
  );
}

function ComplianceCard({ label, sub, pass }: { label: string; sub: string; pass: boolean }) {
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`flex flex-col items-center gap-1 rounded-xl border p-4 text-center transition-colors ${
        pass
          ? 'border-emerald-500/30 bg-emerald-500/10'
          : 'border-red-500/30 bg-red-500/10'
      }`}
    >
      <div className={`flex items-center gap-1.5 ${pass ? 'text-emerald-400' : 'text-red-400'}`}>
        {pass ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
        <span className="text-lg font-bold">{label}</span>
      </div>
      <span className="text-xs text-zinc-500">{sub}</span>
    </motion.div>
  );
}
