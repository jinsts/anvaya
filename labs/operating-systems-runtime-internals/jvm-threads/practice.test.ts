// The quality gate runs the same contracts against the reference model.
import { schedule } from './carriers';
import { contracts } from './contracts';
contracts(schedule);
