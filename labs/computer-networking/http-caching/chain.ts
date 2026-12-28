// A browser's cache behind a CDN's cache. The browser counts from the moment when
// the origin made the answer, because the CDN says in Age how old it is.
import { lifetime, type Response } from './model';

export interface Copy {
  version: number;
  since: number;
}
export type Where = 'cdn' | 'origin' | 'browser';
/** `published` are the times of new content. The first is 1. */
export class Chain {
  cdn: Copy | undefined;
  browsers = new Map<string, Copy>();
  version = 1;
  readonly response: Response;
  constructor(response: Response) {
    this.response = response;
  }

  publish(): void {
    this.version++;
  }
  purge(): void {
    this.cdn = undefined;
  }
  /** Whether a cache may use its copy without asking. */
  fresh(copy: Copy | undefined, shared: boolean, now: number): boolean {
    const time = lifetime(this.response, shared);
    return copy !== undefined && time !== undefined && now - copy.since < time;
  }
  /** Who answers, and with what. */
  visit(name: string, now: number): { from: Where; version: number } {
    const own = this.browsers.get(name);
    if (this.fresh(own, false, now))
      return { from: 'browser', version: own!.version };
    const cached = this.fresh(this.cdn, true, now);
    if (!cached) this.cdn = { version: this.version, since: now };
    const copy = { ...this.cdn! };
    this.browsers.set(name, copy);
    return { from: cached ? 'cdn' : 'origin', version: copy.version };
  }
}
