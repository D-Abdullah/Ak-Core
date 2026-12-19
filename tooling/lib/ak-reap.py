#!/usr/bin/env python3
"""ak-reap.py <seconds> <command...> — run a command with a hard time limit and leave no descendant behind.

Used by tooling/validators/check-agent-setup.sh (crun) instead of scanning other processes' environments (Codex review
2026-12-18 F-10). The helper makes itself a child subreaper (prctl PR_SET_CHILD_SUBREAPER), so every orphaned descendant
of the command, including one that starts a new session, is re-parented to it rather than to init. When the command
exits, the time limit passes, or the helper receives SIGTERM/SIGINT, it kills every descendant it can find by walking
the parent links in /proc/<pid>/stat (no environment is read), reaps them, and exits.
Exit status: the command's status; 124 on time-out; 143 when stopped by SIGTERM; 126/127 when the command cannot run.
Linux only. Residual risk: a descendant that escapes before the helper starts, or another process's ptrace, is out of
reach; the caller still kills the helper's process group.
"""
import ctypes
import os
import signal
import sys
import time

PR_SET_CHILD_SUBREAPER = 36


def ppid_map(deadline):
    """One pass over /proc: {pid: ppid}. Stops early (partial map) when the deadline passes (Codex re-review F-12)."""
    found = {}
    for i, name in enumerate(os.listdir('/proc')):
        if i % 256 == 0 and time.monotonic() > deadline:
            break
        if not name.isdigit():
            continue
        try:
            with open('/proc/%s/stat' % name, 'rb') as f:
                data = f.read()
        except OSError:
            continue
        # Field 4 (ppid) follows the command name in parentheses, which may itself contain spaces or parentheses.
        rest = data[data.rfind(b')') + 2:].split()
        if len(rest) > 1:
            try:
                found[int(name)] = int(rest[1])
            except ValueError:
                continue
    return found


def kill_tree(me):
    # Bounded: at most 50 rounds and 5 seconds; each round scans /proc once and walks the tree in memory.
    deadline = time.monotonic() + 5
    for _ in range(50):
        parent = ppid_map(deadline)
        kids = {}
        for pid, ppid in parent.items():
            kids.setdefault(ppid, []).append(pid)
        victims, frontier = set(), [me]
        while frontier:
            nxt = []
            for p in frontier:
                for c in kids.get(p, ()):
                    if c != me and c not in victims:
                        victims.add(c)
                        nxt.append(c)
            frontier = nxt
        if not victims:
            break
        for pid in victims:
            try:
                os.kill(pid, signal.SIGKILL)
            except OSError:
                pass
        reap_all()
        if time.monotonic() > deadline:
            break
        time.sleep(0.02)
    reap_all()


def reap_all():
    while True:
        try:
            pid, _ = os.waitpid(-1, os.WNOHANG)
        except ChildProcessError:
            return
        if pid == 0:
            return


def main():
    if len(sys.argv) < 3:
        sys.stderr.write('usage: ak-reap.py <seconds> <command...>\n')
        return 2
    try:
        limit = float(sys.argv[1])
    except ValueError:
        sys.stderr.write('ak-reap.py: invalid time limit\n')
        return 2
    libc = ctypes.CDLL(None, use_errno=True)
    if libc.prctl(PR_SET_CHILD_SUBREAPER, 1, 0, 0, 0) != 0:
        sys.stderr.write('ak-reap.py: cannot become a child subreaper\n')
        return 126
    me = os.getpid()
    stop = {'sig': 0}

    def on_signal(signum, _frame):
        stop['sig'] = signum

    signal.signal(signal.SIGTERM, on_signal)
    signal.signal(signal.SIGINT, on_signal)
    child = os.fork()
    if child == 0:
        signal.signal(signal.SIGTERM, signal.SIG_DFL)
        signal.signal(signal.SIGINT, signal.SIG_DFL)
        try:
            os.execvp(sys.argv[2], sys.argv[2:])
        except FileNotFoundError:
            os._exit(127)
        except OSError:
            os._exit(126)
    end = time.monotonic() + limit
    status = None
    while status is None:
        if stop['sig']:
            kill_tree(me)
            return 128 + stop['sig']
        if time.monotonic() >= end:
            kill_tree(me)
            return 124
        try:
            pid, st = os.waitpid(child, os.WNOHANG)
        except ChildProcessError:
            status = 1
            break
        if pid == child:
            status = os.waitstatus_to_exitcode(st)
            status = status if status >= 0 else 128 - status
            break
        time.sleep(0.05)
    kill_tree(me)
    return status


if __name__ == '__main__':
    sys.exit(main())
