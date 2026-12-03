// The quality gate runs the same contracts against the reference model.
import { serve } from './serve';
import { contracts } from './contracts';
contracts(serve);
