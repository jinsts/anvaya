// The quality gate runs the same contracts against the reference model.
import { scheduleGs } from './gmp';
import { contracts } from './contracts';
contracts(scheduleGs);
