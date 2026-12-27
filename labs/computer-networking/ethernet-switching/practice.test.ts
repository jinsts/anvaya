import { solve } from './model';
import { contracts } from './contracts';
contracts((ports, frames, ageing) => solve(ports, frames, ageing));
