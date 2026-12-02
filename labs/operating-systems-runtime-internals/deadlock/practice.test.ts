// The quality gate runs the same contracts against the reference model.
import { findCycle } from './waitfor';
import { contracts } from './contracts';
contracts(findCycle);
