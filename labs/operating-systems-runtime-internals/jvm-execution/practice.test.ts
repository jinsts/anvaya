// The quality gate runs the same contracts against the reference model.
import { warmUp } from './tiers';
import { contracts } from './contracts';
contracts(warmUp);
