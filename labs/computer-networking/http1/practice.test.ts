// The quality gate runs the same contracts against the reference model.
import { contracts } from './contracts';
import { parse } from './model';
contracts(parse);
