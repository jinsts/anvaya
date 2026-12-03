// The quality gate runs the same contracts against the reference model.
import { run, type Op } from './heap';
import { contracts } from './contracts';
contracts((ops: Op[], limit: number) => {
  const { addresses, live, held } = run(ops, limit);
  return { addresses, live, held };
});
