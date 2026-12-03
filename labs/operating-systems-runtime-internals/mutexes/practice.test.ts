// The quality gate runs the same contracts against the reference model.
import { run } from './mutex';
import { contracts } from './contracts';
contracts(run);
