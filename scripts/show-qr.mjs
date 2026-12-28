import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    const list = nets[name];
    if (!list) continue;
    for (const net of list) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

const lanIp = getLanIp();
const expoUrl = `exp://${lanIp}:8081`;
const metroHttpUrl = `http://${lanIp}:8081`;
const apiPort = process.env.PORT || 4001;
const apiHttpUrl = `http://${lanIp}:${apiPort}/api/v1`;

console.log('\n======================================================');
console.log('       🎬 KADR MOBILE — EXPO GO ULASH KODI');
console.log('======================================================\n');
console.log(`📱 Expo Go URL   : ${expoUrl}`);
console.log(`🌐 Metro Bundler : ${metroHttpUrl}`);
console.log(`⚡ Mock Server   : ${apiHttpUrl}\n`);

try {
  const qrUtilPath = path.resolve('node_modules/expo/node_modules/@expo/cli/build/src/utils/qr.js');
  const { printQRCode } = require(qrUtilPath);
  console.log('Telefoningizdagi Expo Go ilovasida skanerlang:\n');
  printQRCode(expoUrl).print();
} catch (e) {
  console.log(`QR kodni chizishda xatolik: ${e.message}`);
}

console.log('Yoki Expo Go ichida "Enter URL manually" qilib quyidagini yozing:');
console.log(`👉  ${expoUrl}\n`);

