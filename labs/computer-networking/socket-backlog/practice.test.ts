// The quality gate runs the same contracts against the reference model.
import { solve } from './model';
import { contracts } from './contracts';
contracts(solve);
