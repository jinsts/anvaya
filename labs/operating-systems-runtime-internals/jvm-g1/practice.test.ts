// The quality gate runs the same contracts against the reference model.
import { summarize } from './g1log';
import { contracts } from './contracts';
contracts(summarize);
