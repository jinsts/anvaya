// Run with `pnpm lab operating-systems-runtime-internals/stuck-processes`. Fails until starter.ts is implemented.
import { solve } from './starter';
import { contracts } from './contracts';
contracts(solve);
