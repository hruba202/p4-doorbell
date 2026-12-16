# P4 Doorbell

A front-door panel for Home Assistant: camera in the centre, actions on the left, phone on the right, and shared visitor messages in a second tab.

Created by hruba202 with assistance from OpenAI ChatGPT / Codex. Calls use [VoIP Stack](https://github.com/n-IA-hane/esphome-intercom), installed separately. Recording uses the project P4 firmware and [Voice Inbox](https://github.com/hruba202/voice-inbox).

## Update 0.3.5

See [release notes](RELEASE_NOTES.md) and [validation status](VALIDATION.md). Supports new native ring groups and SIP account cards alongside the legacy group interface. Existing configuration and recordings are preserved. HA Core 2026.11.1 or later is required. The panel remains administrator-only and supports one doorbell with 1–3 receiving browser accounts.

## Installation and update

Add this repository to Marketplace/HACS as an Integration. Back up HA, download the update and restart HA. Reload browser pages. Do not remove the integration or recreate accounts. Install Voice Inbox 0.4.3 for shared messages; camera/player remain separately selectable HA entities.

Choose the physical ESPHome caller, its call-state sensor, exact VoIP caller name, camera/player and receiving accounts. Configure the local-media reply and optionally the recorder entities. After a VoIP account migration, use Reconfigure to reselect existing receiver accounts.

For new VoIP, verify the existing native ring group named `P4-dvere-XXXXXXXX` shown by the panel. Its members must be exactly the selected receiver accounts, with Ring all, enabled and no fallback. Disable Auto answer on receivers. Create the group only if it does not exist. The panel validates native membership without replacing other groups. Native subentry format and private frontend hooks are version-sensitive: reviewed against dev `77cfcb52834b5d4b530ee69be742163e208e5528`, not all future versions.

Calls require an active connected client and microphone permission. A quick reply first accepts the exact call through that client, then hangs up that confirmed call and plays the existing local media at the door. If confirmation fails, it does not play the reply. Firmware and VoIP upgrades are separate; missing ESPHome call-control actions require firmware work.

The UI is Czech. This is a community integration, not an official Home Assistant product. Closed or sleeping browsers are not reliable receivers. No hardware flashing or household data migration is performed by this repository.
