import { execFileSync } from 'node:child_process';
import { describe as group, expect, it } from 'vitest';
import { EXAMPLE, view, viewExample, type World } from './view';
import recording from './ns.json';

const dir = 'labs/operating-systems-runtime-internals/namespaces';

it('prints the lesson example', () => {
  expect(viewExample()).toBe(
    'shell sees init=1 shell=2 entrypoint=3 worker=4; hostname build-01; interfaces lo eth0 docker0\nworker sees entrypoint=1 worker=2; hostname web; interfaces lo eth0',
  );
});

group('the model', () => {
  it('gives the container entrypoint PID 1 inside and another PID outside', () => {
    expect(view(EXAMPLE, 'worker').processes[0]).toEqual({
      name: 'entrypoint',
      pid: 1,
    });
    expect(
      view(EXAMPLE, 'shell').processes.find((p) => p.name === 'entrypoint')!
        .pid,
    ).toBe(3);
  });
  it('answers card 01’s prediction', () => {
    const w: World = {
      pidNamespaces: { host: null, a: 'host', b: 'host' },
      hostnames: { host: 'h' },
      networks: { host: ['lo'] },
      processes: [
        { name: 'init', pid: 'host', uts: 'host', net: 'host' },
        { name: 'a1', pid: 'a', uts: 'host', net: 'host' },
        { name: 'b1', pid: 'b', uts: 'host', net: 'host' },
        { name: 'a2', pid: 'a', uts: 'host', net: 'host' },
      ],
    };
    expect(view(w, 'a2').processes).toEqual([
      { name: 'a1', pid: 1 },
      { name: 'a2', pid: 2 },
    ]);
    expect(view(w, 'init').processes.map((p) => p.pid)).toEqual([1, 2, 3, 4]);
  });
});

group('the ns.c recording', () => {
  // The lesson says: inside, the first process was PID 1 with parent 0, root
  // in its user namespace, saw hostname "box", one process in its /proc and
  // only the loopback interface; outside, the hostname had not changed and
  // /proc listed more than one process.
  const seen = (side: string, what: string) =>
    recording.seen!.find((s) => s.side === side && s.what === what)!.value;
  it('saw what the model says a new namespace sees', () => {
    expect(recording.available).toBe(true);
    expect(seen('inside', 'pid')).toBe('1');
    expect(seen('inside', 'parent pid')).toBe('0');
    expect(seen('inside', 'uid')).toBe('0');
    expect(seen('inside', 'hostname')).toBe('box');
    expect(seen('inside', 'processes in /proc')).toBe('1');
    expect(seen('inside', 'network interfaces')).toBe('lo');
    expect(seen('outside', 'hostname unchanged')).toBe('yes');
    expect(seen('outside', 'more than one process in /proc')).toBe('yes');
    expect(recording.environment).toContain('not the owner');
  });
});

it('the owner-run Docker script refuses without docker', () => {
  let status = 0;
  let stderr = '';
  try {
    execFileSync('/bin/bash', [`${dir}/docker-view.sh`], {
      env: { PATH: '/nonexistent' },
      encoding: 'utf8',
      stdio: 'pipe',
    });
  } catch (error) {
    const e = error as { status: number; stderr: string };
    status = e.status;
    stderr = e.stderr;
  }
  expect(status).toBe(2);
  expect(stderr).toContain('docker is not installed');
});
