import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hexToHsl,
  getContrast,
  clamp,
  type RGB,
  type HSL,
} from '@/lib/colors';

export type DominantColor = {
  hex: string;
  rgb: RGB;
  hsl: HSL;
  population: number;
  populationPercent: number;
};

export type CompatibilityScore = {
  total: number;
  grade: 'A' | 'B' | 'C' | 'D';
  harmony: number;
  contrast: number;
  temperature: number;
  saturation: number;
  recommendation: string;
  relationship: string;
};

export type ImageAnalysis = {
  colors: DominantColor[];
  avgTemperature: 'warm' | 'cool' | 'neutral';
  avgSaturation: number;
  avgLightness: number;
  width: number;
  height: number;
  sampleCount: number;
};

const MAX_SAMPLES = 2000;
const DOWNSCALE_SIZE = 100;

export async function loadImageData(file: File): Promise<ImageData> {
  const bitmap = await createImageBitmap(file, {
    resizeWidth: DOWNSCALE_SIZE,
    resizeHeight: DOWNSCALE_SIZE,
    resizeQuality: 'high',
  });

  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D context not available');

  ctx.drawImage(bitmap, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  bitmap.close();
  return imageData;
}

function extractPixels(imageData: ImageData): RGB[] {
  const { data, width, height } = imageData;
  const pixels: RGB[] = [];
  const step = Math.max(1, Math.floor((width * height) / MAX_SAMPLES));

  for (let i = 0; i < data.length; i += 4 * step) {
    if (data[i + 3] < 125) continue;
    pixels.push({ r: data[i], g: data[i + 1], b: data[i + 2] });
  }

  return pixels;
}

function squaredDistance(a: RGB, b: RGB): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return dr * dr + dg * dg + db * db;
}

function nearestCentroid(pixel: RGB, centroids: RGB[]): number {
  let minDist = Infinity;
  let nearest = 0;
  for (let i = 0; i < centroids.length; i++) {
    const dist = squaredDistance(pixel, centroids[i]);
    if (dist < minDist) {
      minDist = dist;
      nearest = i;
    }
  }
  return nearest;
}

function kmeans(pixels: RGB[], k: number, maxIterations = 15): { centroid: RGB; indices: number[] }[] {
  const clusters: { centroid: RGB; indices: number[] }[] = [];

  for (let i = 0; i < k; i++) {
    const idx = Math.floor((i / k) * pixels.length);
    clusters.push({ centroid: { ...pixels[idx] }, indices: [] });
  }

  for (let iter = 0; iter < maxIterations; iter++) {
    for (const c of clusters) c.indices = [];

    for (let p = 0; p < pixels.length; p++) {
      const nearest = nearestCentroid(pixels[p], clusters.map((c) => c.centroid));
      clusters[nearest].indices.push(p);
    }

    let moved = false;
    for (const c of clusters) {
      if (c.indices.length === 0) continue;
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      for (const idx of c.indices) {
        sumR += pixels[idx].r;
        sumG += pixels[idx].g;
        sumB += pixels[idx].b;
      }
      const newR = Math.round(sumR / c.indices.length);
      const newG = Math.round(sumG / c.indices.length);
      const newB = Math.round(sumB / c.indices.length);
      if (squaredDistance(c.centroid, { r: newR, g: newG, b: newB }) > 4) {
        moved = true;
      }
      c.centroid = { r: newR, g: newG, b: newB };
    }

    if (!moved) break;
  }

  return clusters;
}

export function analyzeImageData(imageData: ImageData, k = 5): ImageAnalysis {
  const pixels = extractPixels(imageData);
  const clusters = kmeans(pixels, k);

  const totalPixels = pixels.length;
  const colors: DominantColor[] = clusters
    .map((c) => {
      const population = c.indices.length;
      const hex = rgbToHex(c.centroid);
      return {
        hex,
        rgb: c.centroid,
        hsl: rgbToHsl(c.centroid),
        population,
        populationPercent: (population / totalPixels) * 100,
      };
    })
    .sort((a, b) => b.population - a.population);

  let warmCount = 0;
  let coolCount = 0;
  let satSum = 0;
  let lightSum = 0;

  for (const c of colors) {
    if (c.hsl.h < 180) warmCount++;
    else coolCount++;
    satSum += c.hsl.s * (c.population / totalPixels);
    lightSum += c.hsl.l * (c.population / totalPixels);
  }

  const avgTemperature =
    warmCount > coolCount * 1.3
      ? 'warm'
      : coolCount > warmCount * 1.3
        ? 'cool'
        : 'neutral';

  return {
    colors,
    avgTemperature,
    avgSaturation: Math.round(satSum),
    avgLightness: Math.round(lightSum),
    width: imageData.width,
    height: imageData.height,
    sampleCount: pixels.length,
  };
}

export function scoreCompatibility(
  targetHex: string,
  analysis: ImageAnalysis
): CompatibilityScore {
  const targetHsl = hexToHsl(targetHex);
  const dominant = analysis.colors[0];
  const dominantHsl = dominant.hsl;

  let hueDiff = Math.abs(targetHsl.h - dominantHsl.h);
  if (hueDiff > 180) hueDiff = 360 - hueDiff;

  let harmonyScore: number;
  let relationship: string;

  if (hueDiff < 15) {
    harmonyScore = 88 + (15 - hueDiff) * 0.8;
    relationship = 'Monochromatic';
  } else if (hueDiff < 45) {
    harmonyScore = 82 + (45 - hueDiff) * 0.4;
    relationship = 'Analogous';
  } else if (hueDiff > 165) {
    harmonyScore = 80 + (hueDiff - 165) * 0.4;
    relationship = 'Complementary';
  } else if (hueDiff > 105 && hueDiff < 135) {
    harmonyScore = 75 + (Math.abs(hueDiff - 120) < 10 ? 8 : 0);
    relationship = 'Triadic';
  } else if (hueDiff > 75 && hueDiff < 105) {
    harmonyScore = 70;
    relationship = 'Square/Tetradic';
  } else {
    harmonyScore = 55 - (hueDiff - 45) * 0.2;
    relationship = 'Discordant';
  }
  harmonyScore = clamp(harmonyScore, 0, 100);

  const contrastResult = getContrast(targetHex, dominant.hex);
  const contrastScore = clamp((contrastResult.ratio / 7) * 100, 0, 100);

  const targetTemp = targetHsl.h < 180 ? 'warm' : 'cool';
  const imageTemp = analysis.avgTemperature;
  let temperatureScore: number;
  if (targetTemp === imageTemp) {
    temperatureScore = 85;
  } else if (imageTemp === 'neutral') {
    temperatureScore = 72;
  } else {
    temperatureScore = 58;
  }

  const satDiff = Math.abs(targetHsl.s - analysis.avgSaturation);
  const saturationScore = clamp(100 - satDiff * 0.8, 0, 100);

  const total = Math.round(
    harmonyScore * 0.4 +
      contrastScore * 0.25 +
      temperatureScore * 0.2 +
      saturationScore * 0.15
  );

  let grade: CompatibilityScore['grade'];
  if (total >= 80) grade = 'A';
  else if (total >= 65) grade = 'B';
  else if (total >= 50) grade = 'C';
  else grade = 'D';

  const recommendation = buildRecommendation(
    grade,
    relationship,
    targetTemp,
    imageTemp,
    contrastResult.ratio,
    hueDiff
  );

  return {
    total,
    grade,
    harmony: Math.round(harmonyScore),
    contrast: Math.round(contrastScore),
    temperature: Math.round(temperatureScore),
    saturation: Math.round(saturationScore),
    recommendation,
    relationship,
  };
}

function buildRecommendation(
  grade: string,
  relationship: string,
  targetTemp: string,
  imageTemp: string,
  contrastRatio: number,
  hueDiff: number
): string {
  const tempMatch = targetTemp === imageTemp ? 'matches the image temperature' : `contrasts with the ${imageTemp} image tone`;

  if (grade === 'A') {
    return `Excellent match. The color is ${relationship.toLowerCase()} to the image's dominant color and ${tempMatch}. Strong palette potential.`;
  }
  if (grade === 'B') {
    return `Good compatibility. ${relationship} relationship works well. ${contrastRatio < 3 ? 'Consider adjusting lightness for better contrast.' : 'Contrast is adequate for most uses.'}`;
  }
  if (grade === 'C') {
    return `Moderate fit. The ${hueDiff < 45 ? 'hues are close but may blend' : 'hues clash slightly'}. ${targetTemp !== imageTemp ? `Temperature mismatch (${targetTemp} vs ${imageTemp}).` : ''} Try shifting hue by ${hueDiff < 45 ? '+' : '-'}30° for better harmony.`;
  }
  return `Low compatibility. The color ${relationship.toLowerCase()} with the image. Consider using a color closer to the image's dominant ${imageTemp} palette, or use it as a small accent only.`;
}

export function rgbToHexSafe(r: number, g: number, b: number): string {
  return rgbToHex({ r, g, b });
}
