// The quality gate runs the same contracts against the reference model.
import { summarizeZ } from './zgclog';
import { contracts } from './contracts';
contracts(summarizeZ);
