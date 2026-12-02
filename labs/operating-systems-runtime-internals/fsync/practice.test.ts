// The quality gate runs the same contracts against the reference model.
import { afterCrash } from './durability';
import { contracts } from './contracts';
contracts(afterCrash);
