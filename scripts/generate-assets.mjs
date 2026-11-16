import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const assetsDir = path.resolve('assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Official Kadr Split Glass-Sphere SVG geometry
const sphereDefs = `
  <defs>
    <linearGradient id="topGrad" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#BAE6FD" />
      <stop offset="45%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#0284C7" />
    </linearGradient>
    <linearGradient id="botGrad" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#FDE047" />
      <stop offset="55%" stop-color="#F59E0B" />
      <stop offset="100%" stop-color="#D97706" />
    </linearGradient>
    <clipPath id="topClip"><polygon points="0,0 100,0 100,45 0,53" /></clipPath>
    <clipPath id="botClip"><polygon points="0,55 100,47 100,100 0,100" /></clipPath>
  </defs>
`;

const sphereBody = `
  <circle cx="50" cy="50" r="44" fill="url(#topGrad)" clip-path="url(#topClip)" />
  <circle cx="50" cy="50" r="44" fill="url(#botGrad)" clip-path="url(#botClip)" />
  <ellipse cx="44" cy="24" rx="16" ry="7.5" transform="rotate(-12 44 24)" fill="#FFFFFF" fill-opacity="0.85" />
  <path d="M 14 44 A 38 38 0 0 1 78 22" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-opacity="0.75" fill="none" />
  <ellipse cx="58" cy="74" rx="18" ry="9" transform="rotate(-10 58 74)" fill="#FEF08A" fill-opacity="0.45" />
  <path d="M 22 76 A 38 38 0 0 0 86 54" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-opacity="0.4" fill="none" />
  <line x1="4" y1="54" x2="96" y2="46" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" />
`;

// 1024x1024 App Icon SVG (Dark obsidian background + rounded glass app tile + sphere)
const iconSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${sphereDefs}
  <!-- Base dark cinema canvas -->
  <rect width="1024" height="1024" fill="#080C12" />

  <!-- Ambient background glow behind emblem -->
  <circle cx="512" cy="460" r="340" fill="#38BDF8" opacity="0.18" />
  <circle cx="512" cy="560" r="300" fill="#F59E0B" opacity="0.14" />

  <!-- Dark Obsidian App Tile with glass border -->
  <rect x="140" y="140" width="744" height="744" rx="200" fill="#0B1018" stroke="rgba(255, 255, 255, 0.12)" stroke-width="5" />

  <!-- Centered Sphere -->
  <g transform="translate(232, 232) scale(5.6)">
    ${sphereBody}
  </g>
</svg>
`;

// Adaptive Icon Foreground (Transparent background, padded ~66% scale)
const adaptiveForegroundSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${sphereDefs}
  <!-- Dark Obsidian App Tile with glass border -->
  <rect x="192" y="192" width="640" height="640" rx="172" fill="#0B1018" stroke="rgba(255, 255, 255, 0.12)" stroke-width="4" />
  <!-- Centered Sphere -->
  <g transform="translate(272, 272) scale(4.8)">
    ${sphereBody}
  </g>
</svg>
`;

// Adaptive Monochrome
const adaptiveMonochromeSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="topClipMono"><polygon points="0,0 100,0 100,45 0,53" /></clipPath>
    <clipPath id="botClipMono"><polygon points="0,55 100,47 100,100 0,100" /></clipPath>
  </defs>
  <rect x="192" y="192" width="640" height="640" rx="172" fill="#0B1018" stroke="rgba(255, 255, 255, 0.2)" stroke-width="4" />
  <g transform="translate(272, 272) scale(4.8)">
    <circle cx="50" cy="50" r="44" fill="#FFFFFF" clip-path="url(#topClipMono)" />
    <circle cx="50" cy="50" r="44" fill="#FFFFFF" opacity="0.75" clip-path="url(#botClipMono)" />
    <line x1="4" y1="54" x2="96" y2="46" stroke="#0B1018" stroke-width="3" stroke-linecap="round" />
  </g>
</svg>
`;

// Splash Image (1242x2688) with centered Stitch Logo and Wordmark on #080C12
const splashSvg = `
<svg width="1242" height="2688" viewBox="0 0 1242 2688" xmlns="http://www.w3.org/2000/svg">
  ${sphereDefs}
  <rect width="1242" height="2688" fill="#080C12" />
  <!-- Ambient background glow orbs -->
  <circle cx="480" cy="1160" r="420" fill="#38BDF8" opacity="0.15" />
  <circle cx="760" cy="1360" r="400" fill="#F59E0B" opacity="0.12" />

  <!-- Dark Obsidian App Tile -->
  <rect x="421" y="980" width="400" height="400" rx="108" fill="#0B1018" stroke="rgba(255, 255, 255, 0.12)" stroke-width="3" />

  <!-- Centered Glass Sphere -->
  <g transform="translate(476, 1035) scale(2.9)">
    ${sphereBody}
  </g>

  <!-- Kadr • Wordmark Row -->
  <text x="596" y="1490" font-family="system-ui, -apple-system, sans-serif" font-size="64" font-weight="800" fill="#FFFFFF" letter-spacing="1" text-anchor="middle">Kadr</text>
  <circle cx="678" y="1476" r="9" fill="#26D7F8" />

  <!-- KINO BIR ZUMDA Tagline -->
  <text x="621" y="1540" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="#26D7F8" letter-spacing="6" text-anchor="middle">KINO BIR ZUMDA</text>
</svg>
`;

async function generate() {
  console.log('Generating Kadr official brand assets...');

  // 1. icon.png (1024x1024)
  await sharp(Buffer.from(iconSvg))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'icon.png'));
  console.log('Generated assets/icon.png');

  // 2. adaptive-icon.png (Android foreground)
  await sharp(Buffer.from(adaptiveForegroundSvg))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'adaptive-icon.png'));
  console.log('Generated assets/adaptive-icon.png');

  // 3. adaptive-icon-monochrome.png
  await sharp(Buffer.from(adaptiveMonochromeSvg))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'adaptive-icon-monochrome.png'));
  console.log('Generated assets/adaptive-icon-monochrome.png');

  // 4. splash.png
  await sharp(Buffer.from(splashSvg))
    .resize(1242, 2688)
    .png()
    .toFile(path.join(assetsDir, 'splash.png'));
  console.log('Generated assets/splash.png');

  // 5. favicon.png (48x48)
  await sharp(Buffer.from(iconSvg))
    .resize(48, 48)
    .png()
    .toFile(path.join(assetsDir, 'favicon.png'));
  console.log('Generated assets/favicon.png');

  console.log('All official brand assets successfully generated.');
}

generate().catch(err => {
  console.error('Error generating assets:', err);
  process.exit(1);
});
