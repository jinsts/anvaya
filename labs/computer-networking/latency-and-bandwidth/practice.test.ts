import { solve, type Request } from './model';
import { contracts } from './contracts';
// The contract passes setup steps as plain strings, so that it can check
// that unknown ones are refused.
contracts((rtt, bandwidth, request) =>
  solve(rtt, bandwidth, request as Request),
);
