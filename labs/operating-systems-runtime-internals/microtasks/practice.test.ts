// The quality gate runs the same contracts against the reference model.
import { order } from './queues';
import { contracts } from './contracts';
contracts(order);
