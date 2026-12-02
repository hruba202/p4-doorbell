# Changelog

## 0.3.4

- Resolve the VoIP card URL in the admin panel using the public `lovelace/resources` WebSocket command.
- Remove backend access to Lovelace internals; preserve the exact registered module URL.
- Reuse loaded cards and coalesce concurrent loads; report missing or ambiguous resources and load failures.
- Add eight frontend loader regression tests to CI. See RELEASE-0.3.4.md for validation and rollout.

## 0.3.3

- Marketplace publication package, documentation, proposed MIT license and original brand icons.
- English setup/options/reconfigure translations; Czech translations retained.
- GitHub HACS, hassfest and regression-test workflow using Python 3.14.
- Correct the outdated action description about the physical bell button.
- All runtime Python and panel JavaScript remain byte-identical to 0.3.2.

## 0.3.2

- Fix corrupted Czech integration name caused by a packaging encoding error.

## 0.3.1

- Allow independent camera and media-player entities.
- Add reconfiguration of these two entities, preserving the existing entry.

## 0.3.0 (D8)

- Visitor-button workflow and optional confirmation before message recording.
