# P4 Doorbell 0.3.5

Nový panel zvonku zobrazuje kameru uprostřed, ovládání vlevo a telefonní kartu vpravo. Společné hlasové vzkazy návštěvníků jsou dostupné v druhé záložce stejného panelu.

- Nový vzhled s motivem Home Assistant; zachované ovládání a záznamník P4.
- Podpora nativních vyzváněcích skupin nového VoIP Stacku bez textové entity `_ring_group`.
- Volba již existujících přijímacích SIP účtů také při překonfigurování integrace.
- Rychlá odpověď přes skutečnou telefonní kartu; pokračování pouze pro potvrzený hovor a jeho generaci.
- Ochrana proti dvojstisku a změně přijímače během obsazeného či neznámého stavu.

Vyžaduje HA Core alespoň 2026.11.1. Před aktualizací zálohujte HA, poté aktualizujte integraci, restartujte HA a obnovte stránky. Pro seznam společných vzkazů aktualizujte také Voice Inbox na 0.4.3. Firmware P4 ani VoIP Stack nejsou součástí tohoto vydání a neaktualizují se automaticky.

Při použití nového VoIP ověřte skupinu `P4-dvere-XXXXXXXX` zobrazenou panelem: pouze vybrané přijímací účty, Ring all, zapnutá, bez náhradního cíle. Přijímače mají mít Auto answer vypnuté. Existující skupinu zachovejte; nevytvářejte duplicitní účty. Přehrání rychlé odpovědi může vyžadovat povolení mikrofonu pro převzetí hovoru.

Lokálně ověřováno proti VoIP dev commitu `77cfcb52834b5d4b530ee69be742163e208e5528`. Provozní ověření skutečného SIP/RTP hovoru a aktuálního P4 firmwaru ještě zbývá. Panel zůstává určený pro správce HA.

---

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
