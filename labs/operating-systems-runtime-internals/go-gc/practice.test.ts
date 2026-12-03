// The quality gate runs the same contracts against the reference model.
import { heapTarget } from './target';
import { contracts } from './contracts';
contracts(heapTarget);
