// The quality gate runs the same contracts against the reference model.
import { run } from './queue';
import { contracts } from './contracts';
contracts(run);
