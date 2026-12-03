// The quality gate runs the same contracts against the reference model.
import { loop } from './readiness';
import { contracts } from './contracts';
contracts(loop);
