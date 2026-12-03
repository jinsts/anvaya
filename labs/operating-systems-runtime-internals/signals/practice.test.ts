// The quality gate runs the same contracts against the reference model.
import { deliver } from './signals';
import { contracts } from './contracts';
contracts(deliver);
