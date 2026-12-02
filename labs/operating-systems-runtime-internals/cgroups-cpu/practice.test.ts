// The quality gate runs the same contracts against the reference model.
import { throttle } from './quota';
import { contracts } from './contracts';
contracts(throttle);
