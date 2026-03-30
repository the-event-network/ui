import { execSync } from 'child_process';
import { readFileSync } from 'fs';

const env = readFileSync('.env.production', 'utf8');
const lines = env.split('\n').filter((l: string) => l.trim() && !l.startsWith('#'));

for (const line of lines) {
  const eqIndex = line.indexOf('=');
  if (eqIndex === -1) continue;
  const name = line.slice(0, eqIndex).trim();
  const value = line.slice(eqIndex + 1).trim();

  execSync(
    `eas env:create --name ${name} --value "${value}" --environment production --visibility plaintext --non-interactive --force`,
    { stdio: 'inherit' }
  );
}
