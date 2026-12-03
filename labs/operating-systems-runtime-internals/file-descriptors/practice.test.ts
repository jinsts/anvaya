// The quality gate runs the same contracts against the reference model.
import { run } from './fds';
import { contracts } from './contracts';
contracts(run);
