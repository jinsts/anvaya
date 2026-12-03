// The quality gate runs the same contracts against the reference model.
import { monitor } from './delay';
import { contracts } from './contracts';
contracts(monitor);
