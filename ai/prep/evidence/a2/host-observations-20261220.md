# Host observations for ADR-0025

Observed at 2026-12-20T06:28Z (UTC) on the owner's workstation with read-only commands. This repository is public, so the
file holds only what a test or an argument of the ADR needs. The values are true for this moment only.

| Observation | Command | Value | Needed for |
|---|---|---|---|
| Virtualization | `test -c /dev/kvm`, `command -v qemu-system-x86_64` | available | Option C can be built |
| Groups with high rights that the owner is in | `id -nG`, only `sudo docker libvirt kvm` | all four | T2: the agent account must be in none of them |

Used by: fact F13 of ADR-0025.
