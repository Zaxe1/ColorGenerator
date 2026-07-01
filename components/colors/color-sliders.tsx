'use client';

import { Slider } from '@/components/ui/slider';
import { hexToRgb, rgbToHex, hexToHsl, hslToHex, type RGB, type HSL } from '@/lib/colors';

type ColorSlidersProps = {
  hex: string;
  mode: 'rgb' | 'hsl';
  onChange: (hex: string) => void;
};

export function ColorSliders({ hex, mode, onChange }: ColorSlidersProps) {
  if (mode === 'rgb') {
    const rgb = hexToRgb(hex);
    return (
      <div className="space-y-4">
        <ChannelSlider
          label="Red"
          value={rgb.r}
          max={255}
          onChange={(v) => onChange(rgbToHex({ ...rgb, r: v }))}
          trackGradient={`linear-gradient(to right, rgb(0, ${rgb.g}, ${rgb.b}), rgb(255, ${rgb.g}, ${rgb.b}))`}
        />
        <ChannelSlider
          label="Green"
          value={rgb.g}
          max={255}
          onChange={(v) => onChange(rgbToHex({ ...rgb, g: v }))}
          trackGradient={`linear-gradient(to right, rgb(${rgb.r}, 0, ${rgb.b}), rgb(${rgb.r}, 255, ${rgb.b}))`}
        />
        <ChannelSlider
          label="Blue"
          value={rgb.b}
          max={255}
          onChange={(v) => onChange(rgbToHex({ ...rgb, b: v }))}
          trackGradient={`linear-gradient(to right, rgb(${rgb.r}, ${rgb.g}, 0), rgb(${rgb.r}, ${rgb.g}, 255))`}
        />
      </div>
    );
  }

  const hsl = hexToHsl(hex);
  return (
    <div className="space-y-4">
      <ChannelSlider
        label="Hue"
        value={hsl.h}
        max={360}
        onChange={(v) => onChange(hslToHex({ ...hsl, h: v }))}
        trackGradient="linear-gradient(to right, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))"
      />
      <ChannelSlider
        label="Saturation"
        value={hsl.s}
        max={100}
        onChange={(v) => onChange(hslToHex({ ...hsl, s: v }))}
        trackGradient={`linear-gradient(to right, hsl(${hsl.h}, 0%, ${hsl.l}%), hsl(${hsl.h}, 100%, ${hsl.l}%))`}
      />
      <ChannelSlider
        label="Lightness"
        value={hsl.l}
        max={100}
        onChange={(v) => onChange(hslToHex({ ...hsl, l: v }))}
        trackGradient={`linear-gradient(to right, hsl(${hsl.h}, ${hsl.s}%, 0%), hsl(${hsl.h}, ${hsl.s}%, 50%), hsl(${hsl.h}, ${hsl.s}%, 100%))`}
      />
    </div>
  );
}

function ChannelSlider({
  label,
  value,
  max,
  onChange,
  trackGradient,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (v: number) => void;
  trackGradient: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="w-20 shrink-0 text-sm font-medium text-zinc-400">{label}</span>
      <div className="relative flex-1">
        <div
          className="pointer-events-none absolute inset-y-1/2 h-2 w-full -translate-y-1/2 rounded-full"
          style={{ background: trackGradient }}
        />
        <Slider
          value={[value]}
          max={max}
          step={1}
          onValueChange={(vals) => onChange(vals[0])}
          className="relative z-10"
        />
      </div>
      <span className="w-14 shrink-0 text-right text-sm font-mono tabular-nums text-zinc-300">
        {value}
      </span>
    </div>
  );
}
