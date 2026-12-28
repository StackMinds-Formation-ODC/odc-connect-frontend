import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { E2E_API_ORIGIN } from './env';

const COMPOSE = ['compose', '-f', join(__dirname, '..', 'docker-compose.yml')];

/** Repart d'une base vide à chaque exécution, puis attend que l'API réponde. */
export default async function globalSetup(): Promise<() => void> {
  const docker = (...args: string[]) =>
    execFileSync('docker', [...COMPOSE, ...args], { stdio: 'inherit' });
  docker('down', '--remove-orphans');
  docker('up', '-d', '--build', '--quiet-pull');

  const deadline = Date.now() + 240_000;
  for (;;) {
    const up = await fetch(`${E2E_API_ORIGIN}/actuator/health`).then(
      (response) => response.ok,
      () => false,
    );
    if (up) break;
    if (Date.now() > deadline) {
      docker('logs', '--tail', '80', 'app');
      throw new Error("L'API de test n'a pas démarré");
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  // E2E_KEEP=1 laisse l'environnement en place pour l'inspecter.
  return () => {
    if (!process.env['E2E_KEEP']) docker('down', '--remove-orphans');
  };
}
