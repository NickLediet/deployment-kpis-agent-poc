#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Command } from 'commander';
import { greet } from './lib/greet';
import { registerDeploymentsCmd } from './deployments/deployments.cmd';

const __dirname = dirname(fileURLToPath(import.meta.url));

const commands = [
  registerDeploymentsCmd,
]

function readPackageVersion(): string {
  const path = join(__dirname, '..', 'package.json');
  const raw = readFileSync(path, 'utf8');
  const pkg = JSON.parse(raw) as { version?: string };
  return pkg.version ?? '0.0.0';
}

function createProgram(): Command {
  const program = new Command();

  program
    .name('deployment-kpis')
    .description('Deployment KPIs agent CLI')
    .version(readPackageVersion());

  commands.forEach((registerCommand) => {
    registerCommand(program);
  });

  program
    .command('hello')
    .description('Print a greeting')
    .argument('[name]', 'who to greet', 'world')
    .action((name: string) => {
      console.log(greet(name));
    });

  return program;
}

const program = createProgram();
await program.parseAsync(process.argv);
