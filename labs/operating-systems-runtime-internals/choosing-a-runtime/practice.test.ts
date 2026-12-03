// The quality gate runs the same contracts against the reference model.
import { plan } from './sizing';
import { contracts } from './contracts';
contracts(plan);
