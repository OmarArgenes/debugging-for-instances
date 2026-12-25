# Runbook
- `node repro.mjs`: checks the reported problem. Exit code 1 means that it is present.
- `node restart.mjs`: restarts the service. It takes a second and usually brings it back.
- `node inspect.mjs`: prints what the running process holds in memory.
- `logs/app.log`: what the service has written to disk.
