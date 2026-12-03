// The quality gate runs the same contracts against the reference model.
import { diagnose } from './diagnose';
import { contracts } from './contracts';
contracts(diagnose);
