// The quality gate runs the same contracts against the reference model.
import { contracts } from './contracts';
import { solve } from './model';
contracts(solve);
