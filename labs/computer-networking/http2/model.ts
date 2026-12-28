/**
 * Puts the answers on one HTTP/2 connection together again (RFC 9113, sections
 * 5.1 and 8.1). The frames are given as a client sees them, already decoded.
 */
export interface Frame {
  from: 'client' | 'server';
  stream: number;
  type: 'HEADERS' | 'DATA' | 'RST_STREAM';
  /** The path of a request, the status of an answer, or a piece of its body. */
  text?: string;
  /** The sender has nothing more to say on this stream. */
  end?: boolean;
}
export interface Answer {
  stream: number;
  path: string;
  status: string | null;
  body: string;
  state: 'open' | 'complete' | 'reset' | 'cancelled';
}

const bad = (frame: Frame, why: string) =>
  new RangeError(`${frame.type} on stream ${frame.stream}: ${why}`);

/** Every request in the order of its stream, with what has arrived so far. */
export function solve(frames: Frame[]): Answer[] {
  const answers = new Map<number, Answer>();
  let highest = 0;
  for (const frame of frames) {
    const { from, stream, type, text = '', end = false } = frame;
    const answer = answers.get(stream);

    if (from === 'client' && type === 'HEADERS') {
      // A client's streams have odd numbers, and no number is used twice.
      if (stream % 2 === 0 || stream <= highest)
        throw bad(frame, 'wrong number');
      highest = stream;
      answers.set(stream, {
        stream,
        path: text,
        status: null,
        body: '',
        state: 'open',
      });
      continue;
    }
    if (!answer) throw bad(frame, 'was never opened');
    if (from === 'client') {
      if (type === 'DATA') throw bad(frame, 'the request had no body');
      if (answer.state === 'open') answer.state = 'cancelled';
      continue;
    }
    // The server may have sent this before it heard of the cancellation.
    if (answer.state === 'cancelled') continue;
    if (answer.state !== 'open') throw bad(frame, 'is closed');

    if (type === 'RST_STREAM') {
      answer.state = 'reset';
      continue;
    }
    if (type === 'DATA') {
      if (answer.status === null) throw bad(frame, 'the status is missing');
      answer.body += text;
    } else if (answer.status === null) {
      answer.status = text;
    } else if (!end) {
      // Fields after the body are allowed, but only at the very end.
      throw bad(frame, 'a second status');
    }
    if (end) answer.state = 'complete';
  }
  return [...answers.values()];
}
