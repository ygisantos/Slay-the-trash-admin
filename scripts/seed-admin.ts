import { config as loadEnv } from 'dotenv';

import {
  createAdminAccount,
  getAdminAccount,
  normalizeAdminUsername,
  resetAdminPassword,
} from '../server/admin/accounts';
import { generateAdminPassword } from '../server/admin/password';

loadEnv({ path: ['.env.local', '.env'], quiet: true });

function usage(): never {
  console.error(
    'Usage: npm run admin:seed -- <username> [password] [--reset]',
  );
  process.exit(1);
}

async function main() {
  const rawArgs = process.argv.slice(2);
  const reset = rawArgs.includes('--reset');
  const args = rawArgs.filter((argument) => argument !== '--reset');

  if (args.length < 1) {
    usage();
  }

  const username = normalizeAdminUsername(args[0]);
  const password = args[1] || generateAdminPassword(20);
  const existing = await getAdminAccount(username);

  if (existing && !reset) {
    throw new Error(
      `Admin "${username}" already exists. Add --reset to replace its password.`,
    );
  }

  if (existing) {
    await resetAdminPassword(username, password);
    console.log(`Password reset for admin "${username}".`);
  } else {
    await createAdminAccount({ username, password });
    console.log(`Created admin "${username}".`);
  }

  if (!args[1]) {
    console.log(`Temporary password: ${password}`);
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : 'Admin seeding failed.',
  );
  process.exit(1);
});
