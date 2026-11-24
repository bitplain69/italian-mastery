import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const args = process.argv.slice(2).filter(value => value !== '--strictPort').map(value => value === '--host' ? '--hostname' : value);
const mode = process.env.ITALIAN_MASTERY_PREVIEW === 'production' ? ['start'] : ['dev', '--webpack'];
const server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), ...mode, ...args], {stdio:'inherit'});
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.kill(signal));
server.once('exit', code => { process.exitCode = code ?? 0; });
