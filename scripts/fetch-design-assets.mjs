import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const outDir = path.join(rootDir, 'assets', 'art');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const targets = [
  {
    role: 'background-cosmic',
    filename: 'background-cosmic.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDm0qk6r9SdLHSXA35NG-jL9jkfmubCncvWHedvipk_5V7wC1PD1KcDd6hbikGNrDDAlFHSL18Ju2remx0y3iiMMYqojdNjzTaN-D41HoRCjnkNv_gVbCtHrLAyQyVvCScN1-aYeBxmkCub_x6Ff4uIHIA1WNAEgZmHlgFW_kyaDQAV6ZM8joZkq3vgVRn9FbkzENuGETgOszx2GXpyLdJDtcvpJG0FWY5CB5InKuPk',
    alt: 'Deep Interstellar / Gargantua Cosmic Background',
  },
  {
    role: 'genre-action',
    filename: 'genre-action.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAqIm8VJW7L05lA54BEfLC0Ftandykz1OtE0BUYtaAMO0f6K8uc9KLguSJnbX2i1O3xpmVn1VEcWmAuvnIcSHZZGeJZoNXfG1gRHpye4-7nxyBpgBrg4gsVrYjNJFKv4Lv35IhMphm1a05cSbx2PKAJtMlQ7SF4mp4LvcNzMIv_gIcX4vzORU11njHPVnxd8S6idstv4lKAuZkWSrYbKEgO8qqKAwYU23L_1LelMW7D',
    alt: 'Jangari & Sarguzasht desert warriors',
  },
  {
    role: 'genre-scifi',
    filename: 'genre-scifi.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDm0qk6r9SdLHSXA35NG-jL9jkfmubCncvWHedvipk_5V7wC1PD1KcDd6hbikGNrDDAlFHSL18Ju2remx0y3iiMMYqojdNjzTaN-D41HoRCjnkNv_gVbCtHrLAyQyVvCScN1-aYeBxmkCub_x6Ff4uIHIA1WNAEgZmHlgFW_kyaDQAV6ZM8joZkq3vgVRn9FbkzENuGETgOszx2GXpyLdJDtcvpJG0FWY5CB5InKuPk',
    alt: 'Ilmiy-fantastik deep space cosmic panorama',
  },
  {
    role: 'genre-thriller',
    filename: 'genre-thriller.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAW-DUiBqQdXFD3plD7uXZNG4ytlsalkDD1snmxZ_BIFnheijjebtD98SC3oZ5XclpUpEjGtyw61OkDkdcXKRZJB3ypTTrD7j7wymDVbLbJ-6339hO6Hidow3EX5oK6JJs6TE6FLctr5uc6vEQISFwlJNQ29t_LCIr_q6BgcHc7vdAPafznKi36s5qCOPqvRCG5UYGPrcHeMTPgJy75NDx-xWDDpxeZbkFEPhIDclcR',
    alt: 'Triller & Detektiv neon-lit rainy city',
  },
  {
    role: 'genre-animation',
    filename: 'genre-animation.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuATXT8LD2FYo2BAAsuhLlPqjBQJt7-xafkRpA8hn_zickReS659K_Yd9NxN4YnUZ1p2moCRiOAYPNYzpVxStsIYR9HkEV3YShVBESrZ_wzQB6LoGsEhChT0bs4oJvBJw4KaTwEZMftkr5gSklzuxGgHWeFktwg_HtNnmkFN7f5CLLXd5he2effVgtEKa0BXFnFLQNcNE2uZdgK-aD8jZO1Zj-Fshmql25RLJs1YWbZR',
    alt: 'Animatsiya & Oila fantasy valley',
  },
  {
    role: 'genre-history',
    filename: 'genre-history.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC2TydfRxiNr5mTw9WqZc9rj8ld85Do5ybPJ0ukvePNHsxm2dCINM0R-FQuZAcnQ4u1vmZLMmWfmHTdG3cKCI2LRhziw3HTPw9wePBdEzxpQnMQLSULshLp9H-RlooLu94Umed-uC1R8iwUue33PKv-m3Oubz6XdEffRUwIP2BaUPKWJworKIB2KNEwWH3KqLh8JqMTyJDEXWLthwZQ0WrhIDx53I3qRklEVeYjzTue',
    alt: 'Tarixiy & Drama Roman colosseum',
  },
  {
    role: 'genre-horror',
    filename: 'genre-horror.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDJqKjpjyjW-xmaFiQpnLIIFSuwmsDFHUA1QT595OoZdkcV6gWrRY7UQmzZnB37ioxZH1I9OP8rMUL_maOl2W_6jzmoqQ4FpNkF8i6fI2fHGbcqb1BjL-BzNQbFaSZneaSGUdFvOntF8QGyhIIL82KP2wy6-85SAYHX7Vs5F1L45u37tRY9cWc4td77mO1HrYiVTjyuYsvpYhCrI-uCtTMa-WuwOhjqdz1ihbXRug3z',
    alt: 'Qo\'rqinch & Mistika dark gothic silhouette',
  },
  {
    role: 'poster-gladiator2',
    filename: 'poster-gladiator2.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAtvrJuWRxe7NjXfy6z3xv48AyUuNm8nGkIRh6nH9dI8aZ5_zRPr491UvB6gqUjNb6UzGwOTPnj8bEO90nZ93_aNPKykWC_KMsnwNDeFl5am1cOewu5vOgNk1NevWR3iE6-Ggqgt-FrPrQAbrm0Hbu8jJMDDSies9__cMPYeW3dMkPiRva36x28Gjr-eqRV4FQkGXS_S2CvqFrePBYhDV_mwC99tdFRmMIVNZivV-ZM',
    alt: 'Gladiator II poster',
  },
  {
    role: 'poster-dune2',
    filename: 'poster-dune2.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAdiX2zazJxFH2GcHZTtOWAY4IzHhNIdPlA2kiEbgp--TRdd_Dw7lXOu-SN0dENQFLlmDwhnqd3U2AsOXKLDOUqcH4F_LJaArUJF7apsenjfUY1-KO2_JP81uvl_BIZ8SJ4WiDgPrXbSfHsVCDtbyfEc5JBFX6b-cHc-VrNVvLT0TaTe-TYSybfANCV_xFJDNbJMZYCEllQj8FGqw542VnKDwKiy8bVZSGJP1XVvHT4',
    alt: 'Dune: 2-Qism poster',
  },
  {
    role: 'poster-bladerunner2049',
    filename: 'poster-bladerunner2049.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDE4DeL1q9E9FHGmkOCpnTNiPhoMWPVaTrIrEQ6Dk_T1JyCHMCzfa7CPq5igOBrst1UVbfZd3JTQDh3r9PYfHPZAavjG4KCW37f_tgMGv43tMr6_fIg2U_QCuspU7MMxWAtSm03szTxH4quzc1zSI6wnbgjppSQwQ0oDceQ9Vxi4XxyABf7tDjQ7pVakR8GExer6fOCGPXYQouCXY2vwgMynsQbEkxKqqv74_dEcE8P',
    alt: 'Blade Runner 2049 poster',
  },
];

const manifest = {};

for (const target of targets) {
  const filePath = path.join(outDir, target.filename);
  manifest[target.role] = {
    file: target.filename,
    role: target.role,
    alt: target.alt,
    remoteUrl: target.url,
  };

  if (!fs.existsSync(filePath)) {
    try {
      console.log(`Downloading ${target.role} -> ${target.filename}...`);
      const res = await fetch(target.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buffer = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(filePath, buffer);
      console.log(`  Saved ${buffer.length} bytes.`);
    } catch (e) {
      console.warn(`  Failed: ${e.message}`);
    }
  } else {
    console.log(`Already exists: ${target.filename}`);
  }
}

fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

// Generate TypeScript index for importing assets statically
const tsLines = [
  '// Generated by scripts/fetch-design-assets.mjs',
  'export const localArt = {',
  ...targets.map(
    t => `  '${t.role}': require('./${t.filename}'),`
  ),
  '} as const;',
  '',
  'export type LocalArtKey = keyof typeof localArt;',
  '',
];

fs.writeFileSync(path.join(outDir, 'index.ts'), tsLines.join('\n'));
console.log('Successfully generated assets/art/index.ts!');
