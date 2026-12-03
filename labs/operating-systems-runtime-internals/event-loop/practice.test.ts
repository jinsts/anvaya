// The quality gate runs the same contracts against the reference model.
import { runLoop } from './phases';
import { contracts } from './contracts';
contracts(runLoop);
