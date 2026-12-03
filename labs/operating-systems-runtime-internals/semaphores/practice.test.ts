// The quality gate runs the same contracts against the reference model.
import { semaphore } from './semaphore';
import { contracts } from './contracts';
contracts(semaphore);
