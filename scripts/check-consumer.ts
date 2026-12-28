import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

// The oldest TypeScript version we support. Its "node" module resolution ignores
// "exports" in package.json, so this also checks "main" and "types".
const OLDEST_TYPESCRIPT = 'typescript@4.9.5';

const CHECK_RESULT =
  "if (inspect({ status: 429 }).block?.outcome !== 'rate-limited') process.exit(1);";

const TYPESCRIPT_CODE = `
import { inspect, type InspectResult } from 'whatblocked';

const headers = new Map([['server', 'cloudflare']]);
const result: InspectResult = inspect({ status: 403, headers });
export const level: 1 | 2 | 3 | 4 | null | undefined = result.block?.level;

// @ts-expect-error The status has to be a number.
inspect({ status: '403' });
`;

const TYPESCRIPT_CONFIG = {
  compilerOptions: {
    module: 'commonjs',
    moduleResolution: 'node',
    target: 'es2020',
    // Without "dom", so there is no global Headers type.
    lib: ['es2020'],
    strict: true,
    noEmit: true,
  },
  files: ['consumer.ts'],
};

// The release workflow passes the file that it will publish.
const existingPackage = process.argv[2];
const project = await mkdtemp(join(tmpdir(), 'whatblocked-'));

function packProject(): string {
  const fileName = execFileSync(
    'npm',
    ['pack', '--silent', '--pack-destination', project],
    { encoding: 'utf8' },
  ).trim();
  return join(project, fileName);
}

function runInProject(command: string, ...args: string[]): void {
  execFileSync(command, args, { cwd: project, stdio: 'inherit' });
}

try {
  const packageFile = existingPackage
    ? resolve(existingPackage)
    : packProject();

  await writeFile(join(project, 'package.json'), '{ "private": true }');
  await writeFile(join(project, 'consumer.ts'), TYPESCRIPT_CODE);
  await writeFile(
    join(project, 'tsconfig.json'),
    JSON.stringify(TYPESCRIPT_CONFIG),
  );
  runInProject(
    'npm',
    'install',
    '--ignore-scripts',
    '--no-audit',
    '--no-fund',
    packageFile,
    OLDEST_TYPESCRIPT,
  );

  runInProject(
    'node',
    '--input-type=module',
    '--eval',
    `import { inspect } from 'whatblocked'; ${CHECK_RESULT}`,
  );
  runInProject(
    'node',
    '--input-type=commonjs',
    '--eval',
    `const { inspect } = require('whatblocked'); ${CHECK_RESULT}`,
  );
  runInProject('node', 'node_modules/typescript/bin/tsc');

  console.log(`Works with import, require() and ${OLDEST_TYPESCRIPT}.`);
} finally {
  await rm(project, { recursive: true });
}
