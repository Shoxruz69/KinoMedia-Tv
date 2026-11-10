import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const assetsDir = path.resolve('assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Stitch Glass-Sphere Logo SVG geometry
const stitchSphereInner = `
  <defs>
    <linearGradient id="topCyan" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7dd3fc" />
      <stop offset="50%" stop-color="#38bdf8" />
      <stop offset="100%" stop-color="#0284c7" />
    </linearGradient>
    <linearGradient id="botAmber" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde047" />
      <stop offset="45%" stop-color="#f59e0b" />
      <stop offset="100%" stop-color="#d97706" />
    </linearGradient>
    <linearGradient id="splitLight" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />
      <stop offset="50%" stop-color="#ffffff" stop-opacity="1" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.8" />
    </linearGradient>
    <clipPath id="cutTop"><polygon points="-10,-10 110,-10 110,48 -10,54" /></clipPath>
    <clipPath id="cutBot"><polygon points="-10,54 110,48 110,110 -10,110" /></clipPath>
  </defs>
  <circle cx="50" cy="51" r="44" fill="#000000" opacity="0.35" />
  <g clip-path="url(#cutTop)">
    <circle cx="50" cy="50" r="44" fill="url(#topCyan)" />
    <g transform="rotate(-10 44 24)"><ellipse cx="44" cy="24" rx="22" ry="12" fill="#ffffff" opacity="0.45" /></g>
  </g>
  <g clip-path="url(#cutBot)">
    <circle cx="50" cy="50" r="44" fill="url(#botAmber)" />
    <ellipse cx="52" cy="74" rx="20" ry="8" fill="#ffffff" opacity="0.25" />
  </g>
  <line x1="6" y1="54" x2="94" y2="48" stroke="url(#splitLight)" stroke-width="2.6" stroke-linecap="round" />
  <circle cx="50" cy="50" r="43.5" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.6" />
`;

// 1024x1024 Full Bleed App Icon SVG
const iconSvg = `
<svg width="1024" height="1024" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect width="100" height="100" fill="#0A0E1A" />
  <!-- Ambient glows -->
  <circle cx="30" cy="30" r="40" fill="#06B6D4" opacity="0.25" filter="blur(10px)" />
  <circle cx="70" cy="70" r="40" fill="#FFB95F" opacity="0.20" filter="blur(10px)" />
  <g transform="translate(10, 10) scale(0.8)">
    ${stitchSphereInner}
  </g>
</svg>
`;

// Adaptive Icon Foreground (Transparent background, padded 72% scale)
const adaptiveForegroundSvg = `
<svg width="1024" height="1024" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(14, 14) scale(0.72)">
    ${stitchSphereInner}
  </g>
</svg>
`;

// Adaptive Monochrome
const adaptiveMonochromeSvg = `
<svg width="1024" height="1024" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="cutTopMono"><polygon points="-10,-10 110,-10 110,48 -10,54" /></clipPath>
    <clipPath id="cutBotMono"><polygon points="-10,54 110,48 110,110 -10,110" /></clipPath>
  </defs>
  <g transform="translate(14, 14) scale(0.72)">
    <g clip-path="url(#cutTopMono)"><circle cx="50" cy="50" r="44" fill="#FFFFFF" /></g>
    <g clip-path="url(#cutBotMono)"><circle cx="50" cy="50" r="44" fill="#FFFFFF" opacity="0.75" /></g>
    <line x1="6" y1="54" x2="94" y2="48" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" />
    <circle cx="50" cy="50" r="43.5" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.6" />
  </g>
</svg>
`;

// Splash Image (1242x2688) with centered Stitch Logo and Wordmark on #0A0E1A
const splashSvg = `
<svg width="1242" height="2688" viewBox="0 0 1242 2688" xmlns="http://www.w3.org/2000/svg">
  <rect width="1242" height="2688" fill="#0A0E1A" />
  <!-- Ambient background glow orbs -->
  <circle cx="300" cy="1100" r="450" fill="#06B6D4" opacity="0.16" />
  <circle cx="950" cy="1500" r="450" fill="#FFB95F" opacity="0.14" />
  <!-- Centered Stitch Glass Sphere -->
  <g transform="translate(501, 1150) scale(2.4)">
    ${stitchSphereInner}
  </g>
  <!-- KADR CINEMA AI Wordmark -->
  <text x="621" y="1460" font-family="sans-serif" font-size="52" font-weight="900" fill="#FFFFFF" letter-spacing="4" text-anchor="middle">KADR</text>
  <circle cx="705" cy="1446" r="8" fill="#38BDF8" />
  <text x="621" y="1505" font-family="sans-serif" font-size="24" font-weight="700" fill="#7DD3FC" letter-spacing="8" text-anchor="middle">CINEMA AI</text>
</svg>
`;

async function generate() {
  console.log('Generating Kadr Liquid Glass store & splash assets...');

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

  console.log('All store & splash assets successfully generated from Stitch glass sphere geometry.');
}

generate().catch(err => {
  console.error('Error generating assets:', err);
  process.exit(1);
});
