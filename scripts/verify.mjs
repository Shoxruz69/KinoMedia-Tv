import { execSync } from 'child_process';

const steps = [
  { name: 'TypeScript Typecheck', command: 'npm.cmd run typecheck' },
  { name: 'ESLint Code Quality', command: 'npm.cmd run lint' },
  { name: 'Server Integration Tests', command: 'npm.cmd run test:server' },
  { name: 'App Unit & Component Tests', command: 'npm.cmd run test' },
  { name: 'Expo Doctor Compatibility Audit', command: 'npx.cmd expo-doctor' },
  { name: 'Expo Dependency Version Check', command: 'npx.cmd expo install --check' },
  { name: 'Expo Android Production Bundle Export', command: 'npx.cmd expo export --platform android --no-bytecode' },
  { name: 'Expo iOS Production Bundle Export', command: 'npx.cmd expo export --platform ios --no-bytecode' },
];

console.log('====================================================');
console.log('   🚀 RUNNING KADR COMPREHENSIVE VERIFICATION PASS');
console.log('====================================================\n');

let failed = false;

for (let i = 0; i < steps.length; i++) {
  const step = steps[i];
  console.log(`[${i + 1}/${steps.length}] Running: ${step.name}...`);
  const startTime = Date.now();

  try {
    execSync(step.command, { stdio: 'inherit', env: { ...process.env, CI: 'true' } });
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`✅ [${step.name}] PASSED (${elapsed}s)\n`);
  } catch (err) {
    console.error(`\n❌ [${step.name}] FAILED!`);
    failed = true;
    break;
  }
}

if (failed) {
  console.error('\n🚨 Verification failed. Fix the errors above and re-run npm run verify.');
  process.exit(1);
} else {
  console.log('\n====================================================');
  console.log('   🎉 ALL QUALITY GATES PASSED (100/100)!');
  console.log('====================================================');
  process.exit(0);
}

