A modern, high-performance Color Generator web application designed for designers and developers. Create beautiful palettes, test accessibility, and manage your color history with ease.

Features:
Random Color Generator: Generate unique color palettes with a single click.

Interactive Color Picker: Precision color selection using advanced HSL/RGB sliders.

Accessibility Checker: Built-in Contrast Checker to ensure your text and background combinations meet WCAG accessibility standards.

Smart History & Favorites: Log in to save your favorite palettes and track your generation history.

AI Integration: Upload an image, and our AI will analyze it to suggest colors that perfectly complement your image's theme.

One-Click Copy: Instant clipboard access for HEX, RGB, and HSL codes.

Tech Stack:
Frontend: Next.js (App Router), Tailwind CSS, Framer Motion

Database & Auth: Supabase (PostgreSQL, Row Level Security)

Backend: Supabase Edge Functions (for AI analysis)



Deployment: Vercel

Prerequisites
Node.js (v18+)

A Supabase project



Bash:
npm install

Code snippet
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key

Bash:
npm run dev

How it works:
Color Logic: Uses JavaScript color math to generate harmonious palettes.

Contrast Checking: Compares relative luminance of two colors to calculate contrast ratios.

AI Validation: When an image is uploaded, the Supabase Edge Function sends the image to OpenAI's Vision API to extract dominant colors and compare them against the current selection.

Contributing:
Contributions are welcome! Please feel free to submit a Pull Request or open an Issue if you find a bug.

Built with passion by Aung Zay