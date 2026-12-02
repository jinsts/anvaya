// The quality gate runs the same contracts against the reference model.
import { simulate } from './faults';
import { contracts } from './contracts';
contracts(simulate);
