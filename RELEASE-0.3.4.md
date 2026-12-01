# P4 Doorbell 0.3.4 — 2026-11-30

Oprava připomínky [HACS PR #13748](https://github.com/hacs/default/pull/13748#pullrequestreview-6045616705).
Backend již nečte interní strukturu `hass.data["lovelace"]`. Panel správce vyhledá
VoIP kartu veřejným WebSocket příkazem `lovelace/resources`.

- Importuje přesnou registrovanou URL včetně query; nepřidává vlastní verzi ani cache-buster.
- Již registrovanou kartu používá znovu bez importu. Souběžná načítání v panelu sdílejí jeden požadavek.
- Chybějící karta, nejednoznačné registrace, chyba oprávnění/spojení a chyba modulu mají konkrétní hlášení.
- Verze integrace i URL panelu jsou 0.3.4, aby prohlížeč načetl opravený panel.
- Nastavení, firmware, logika hovoru, vzkazy a existující dashboardy se nemění.

## Ověření

42 Python regresních testů prošlo 28. 11. 2026. Po uvolnění disku 30. 11. prošlo
8 nových Node testů načítání karty a kontrola syntaxe JavaScriptu.
Python/JSON/YAML se kontrolují také při balení. Nový JS test je zapojen do CI.
Testy používají náhrady HA/prohlížeče; živé hovory ani běh nové verze v HA tím potvrzené nejsou.
GitHub CI, HACS a hassfest této verze zatím nebyly spuštěné.

## Co nahrát a ověřit

1. Pro GitHub použij obsah `p4-doorbell-0.3.4-repository.zip`. Nepouštěj starý
   `release.py` ani `package_release.py`, které připravují 0.3.3.
2. Nech projít CI v repozitáři (Python, Node, HACS a hassfest).
3. Pro ruční test zálohuj `custom_components/p4_doorbell`. Instalační ZIP obsahuje
   stejnou cestu pro rozbalení do `/config`; potom restartuj HA a obnov prohlížeč.
4. Vyzkoušej panel zvonku v nové kartě bez předchozího otevření Intercomu a poté
   po otevření Intercomu. Ověř načtení VoIP karty, hovor a zavěšení.
   Kamera nadále používá původní `loadCardHelpers`; její chování tento patch nemění.
5. Po úspěšných kontrolách vydej `v0.3.4`, aktualizuj odkazy v PR a požádej o novou recenzi.

Návrat: obnov předchozí složku integrace 0.3.3 a restartuj HA. Data ani konfiguraci nemaž.
Tento úkol nic nenahrál do HA a nic nepublikoval na GitHub.

## Návrh odpovědi po zveřejnění a úspěšném CI (zatím neodesláno)

Thanks for the review! The backend no longer accesses Lovelace internals.
The admin panel now resolves the VoIP Stack card URL using the public
`lovelace/resources` WebSocket command and imports the exact registered URL,
including its version query. An already registered card is reused.
Regression tests cover loading, concurrency, missing/ambiguous resources,
failures and retries. This is included in v0.3.4. Please take another look.
