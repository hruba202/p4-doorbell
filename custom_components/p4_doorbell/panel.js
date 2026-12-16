class P4DoorbellPanel extends HTMLElement {
  set hass(value) {
    this._hass = value;
    if (this.phoneCard) this.phoneCard.hass = value;
    if (this.cameraCard) this.cameraCard.hass = value;
    if (this.menu) this.menu.hass = value;
    this.initialize();
  }
  connectedCallback() { this.initialize(); }
  disconnectedCallback() { clearTimeout(this.timer); this.timer=null; this.mailGeneration=(this.mailGeneration||0)+1; this.stopMessageAudio(); }
  initialize() {
    if (!this.isConnected || !this._hass) return;
    if (this.shadowRoot) { if (!this.timer) this.refresh(); return; }
    this.attachShadow({mode:"open"});
    this.shadowRoot.innerHTML = `<style>
:host{display:block;color:var(--primary-text-color,#eaf2fa);font-family:var(--paper-font-body1_-_font-family,Arial,sans-serif);background:var(--primary-background-color,#101922);min-height:100vh}
*{box-sizing:border-box}[hidden]{display:none!important}
header{display:flex;align-items:center;gap:12px;padding:18px 24px;border-bottom:1px solid var(--divider-color,#304251);background:var(--card-background-color,#17242f)}
.brand{display:grid;gap:5px}.brand small{font-size:12px;letter-spacing:.06em}h1{font-size:24px;margin:0}h2{font-size:20px;margin-top:0}
main{max-width:1180px;margin:auto;padding:24px 20px}.topline{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:22px}
.eyebrow{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--secondary-text-color,#a9bdcc)}
.tabs{display:flex;gap:8px;padding:6px;border-radius:18px;background:var(--card-background-color,#17242f);border:1px solid var(--divider-color,#304251)}
button{font:inherit;border:1px solid transparent;border-radius:12px;padding:12px 18px;min-height:46px;background:var(--primary-color,#007ea8);color:var(--text-primary-color,#fff);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px}
button:disabled{opacity:.5;cursor:default}button:focus-visible,select:focus-visible,a:focus-visible{outline:3px solid #ffbf47;outline-offset:3px}
[role=tab]{background:transparent;color:inherit}[role=tab][aria-selected=true]{background:var(--primary-color,#007ea8);color:var(--text-primary-color,#fff)}
.grid{display:grid;grid-template-columns:1.35fr 1fr;gap:20px}.card{background:var(--card-background-color,#17242f);border:1px solid var(--divider-color,#304251);border-radius:20px;padding:24px;margin-bottom:20px}
.camera-card{padding:0;overflow:hidden}.camera-heading{padding:22px 24px 0}#camera{min-height:220px;background:#101820}.camera-meta{padding:8px 24px 18px}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.muted,small{color:var(--secondary-text-color,#a9bdcc)}p{line-height:1.55}.secondary{background:transparent;border-color:var(--divider-color,#526a7c);color:inherit}
select{font:inherit;width:100%;padding:13px;border:1px solid var(--divider-color,#526a7c);border-radius:12px;background:var(--card-background-color,#17242f);color:inherit;min-height:46px}
#status{font-weight:600}#error{color:var(--error-color,#ed7373);white-space:pre-wrap}#issues{white-space:pre-wrap}#mailNotice{white-space:pre-wrap}#source{max-width:360px}
details summary{cursor:pointer;min-height:44px;padding:12px 0}audio{display:block;width:100%;margin-top:14px}.message{border-top:1px solid var(--divider-color,#304251);padding:18px 0}.message h3{margin:0 0 7px;font-size:17px}.badge{display:inline-block;font-size:12px;border-radius:20px;padding:4px 10px;background:var(--secondary-background-color,#23394a)}
.empty{padding:32px 12px;text-align:center}.hint{max-width:75ch}a{color:var(--primary-color,#00b7e5)}
@media(max-width:760px){.grid{grid-template-columns:1fr}main{padding:16px 12px}header{padding:14px 12px}.card{padding:18px}.camera-card{padding:0}.tabs{width:100%}.tabs button{flex:1}h1{font-size:21px}}

main{max-width:1600px;padding:24px 28px}.door-layout{display:grid;grid-template-columns:240px minmax(0,1fr) 300px;gap:20px;align-items:start}.door-layout>*{min-width:0}.actions,.phone-column{padding:24px 20px}.actions h2,.phone-column h2{margin-top:10px}.actions button{width:100%;margin:0 0 12px;min-height:60px;text-align:left;justify-content:flex-start;line-height:1.4;padding:14px}.actions button span{font-size:23px}.actions p,.phone-column p{font-size:14px}.action-note,.call-note{padding:18px 0 8px;font-size:13px;border-top:1px solid var(--divider-color)}.status-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#79cba6;margin-right:8px}.camera-heading{display:flex;justify-content:space-between;align-items:center;padding:22px 24px}.camera-heading h2{margin:8px 0 0}.camera-heading .badge{white-space:nowrap}#camera{aspect-ratio:16/10;display:grid;align-items:stretch}#camera>div{height:100%!important}.camera-meta{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:16px 24px}.camera-meta p{margin:0}.recording-summary{padding:20px 24px}.recording-summary p{margin-bottom:8px}.phone-column{min-height:500px}.actions details{margin-top:22px;border-top:1px solid var(--divider-color)}
@media(max-width:1100px){main{padding:18px 14px}.door-layout{grid-template-columns:190px minmax(0,1fr) 250px;gap:12px}.actions,.phone-column{padding:18px 14px}.camera-heading{padding:20px 16px}.camera-heading .badge{display:none}}
@media(max-width:850px){.door-layout{grid-template-columns:1fr 1fr}.center-column{grid-column:1/-1;grid-row:1}.actions,.phone-column{grid-row:2}.phone-column{min-height:0}}
@media(max-width:520px){.door-layout{display:flex;flex-direction:column}.center-column{order:0;width:100%}.phone-column{order:1;width:100%}.actions{order:2;width:100%}}

/* Desktop: shared height for controls, camera card and call card. */
@media(min-width:851px){
 .door-layout{align-items:stretch}
 .center-column{display:contents}
 .door-layout>.actions{grid-column:1;grid-row:1;margin-bottom:0}
 .center-column>.camera-card{grid-column:2;grid-row:1;margin-bottom:0;display:flex;flex-direction:column;min-width:0}
 .door-layout>.phone-column{grid-column:3;grid-row:1;margin-bottom:0}
 .center-column>.recording-summary{grid-column:2;grid-row:2;margin-bottom:20px}
 .camera-card #camera{aspect-ratio:auto;min-height:220px;flex:1;position:relative;overflow:hidden}
 .camera-card #camera>div{position:absolute;inset:0;height:100%!important;width:100%}
 .camera-card #camera img,.camera-card #camera video{width:100%;height:100%;object-fit:contain}
 .camera-card .camera-heading,.camera-card .camera-meta{flex-shrink:0}
}

/* Decorative branding stays behind every interactive surface. */
main{position:relative;isolation:isolate;overflow:hidden}
.ha-watermark{position:absolute;z-index:-1;pointer-events:none;user-select:none;top:8px;left:48%;transform:translateX(-50%);width:min(1000px,90%);height:880px;object-fit:contain;opacity:.16}
.powered-by{display:flex;align-items:center;justify-content:flex-end;gap:12px;padding:8px 0 16px;color:#a9bfce;font-size:12px;letter-spacing:.03em}
@media(min-width:851px){.powered-by{position:absolute;right:28px;bottom:40px}}
.powered-by img{width:160px;height:40px;object-fit:contain}
@media(max-width:850px){.ha-watermark{top:80px;width:95%;height:650px}.powered-by{padding:8px 0 16px}}

/* Voice messages use the same surfaces, spacing and branding as the door view. */
main:has(#doorView[hidden]) .powered-by{position:static;margin-top:24px}
main:has(#doorView[hidden]) .ha-watermark{opacity:.08;top:80px}
.mail-layout{display:grid;grid-template-columns:240px minmax(0,1fr);gap:20px;align-items:start}
.mail-settings h2{margin-top:10px}.mail-settings .row{margin-top:14px}.mail-settings button{width:100%}
.mail-content{padding:24px}.mail-content>h2{margin-top:10px}
#messages{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.message{padding:22px;border:1px solid var(--divider-color);border-radius:16px;background:var(--primary-background-color);min-width:0}
.message .badge{margin:4px 0 20px}.message .row{align-items:stretch}.message button{font-size:14px;flex:1;min-width:130px}
.message[data-unread=true]{border-top:3px solid var(--primary-color)}
#mailNotice{padding:14px 0;color:var(--secondary-text-color);line-height:1.6}
@media(max-width:1100px){#messages{grid-template-columns:1fr}}
@media(max-width:760px){.mail-layout{grid-template-columns:1fr}.mail-settings{margin-bottom:0}.mail-content{padding:18px}}
</style>
<header><ha-menu-button></ha-menu-button><ha-icon icon="mdi:doorbell-video"></ha-icon><div class="brand"><h1>Dveřní zvonek</h1><small>Propojeno s Home Assistant</small></div></header>
<main>
<img class="ha-watermark" src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQwIiBoZWlnaHQ9IjI0MCIgdmlld0JveD0iMCAwIDI0MCAyNDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik0yNDAgMjI0Ljc2MkMyNDAgMjMzLjAxMiAyMzMuMjUgMjM5Ljc2MiAyMjUgMjM5Ljc2MkgxNUM2Ljc1IDIzOS43NjIgMCAyMzMuMDEyIDAgMjI0Ljc2MlYxMzQuNzYyQzAgMTI2LjUxMiA0Ljc3IDExNC45OTMgMTAuNjEgMTA5LjE1M0wxMDkuMzkgMTAuMzcyNUMxMTUuMjIgNC41NDI1IDEyNC43NyA0LjU0MjUgMTMwLjYgMTAuMzcyNUwyMjkuMzkgMTA5LjE2MkMyMzUuMjIgMTE0Ljk5MiAyNDAgMTI2LjUyMiAyNDAgMTM0Ljc3MlYyMjQuNzcyVjIyNC43NjJaIiBmaWxsPSIjRjJGNEY5Ii8+CjxwYXRoIGQ9Ik0yMjkuMzkgMTA5LjE1M0wxMzAuNjEgMTAuMzcyNUMxMjQuNzggNC41NDI1IDExNS4yMyA0LjU0MjUgMTA5LjQgMTAuMzcyNUwxMC42MSAxMDkuMTUzQzQuNzggMTE0Ljk4MyAwIDEyNi41MTIgMCAxMzQuNzYyVjIyNC43NjJDMCAyMzMuMDEyIDYuNzUgMjM5Ljc2MiAxNSAyMzkuNzYySDEwNy4yN0w2Ni42NCAxOTkuMTMyQzY0LjU1IDE5OS44NTIgNjIuMzIgMjAwLjI2MiA2MCAyMDAuMjYyQzQ4LjcgMjAwLjI2MiAzOS41IDE5MS4wNjIgMzkuNSAxNzkuNzYyQzM5LjUgMTY4LjQ2MiA0OC43IDE1OS4yNjIgNjAgMTU5LjI2MkM3MS4zIDE1OS4yNjIgODAuNSAxNjguNDYyIDgwLjUgMTc5Ljc2MkM4MC41IDE4Mi4wOTIgODAuMDkgMTg0LjMyMiA3OS4zNyAxODYuNDEyTDExMSAyMTguMDQyVjEwMi4xNjJDMTA0LjIgOTguODIyNSA5OS41IDkxLjg0MjUgOTkuNSA4My43NzI1Qzk5LjUgNzIuNDcyNSAxMDguNyA2My4yNzI1IDEyMCA2My4yNzI1QzEzMS4zIDYzLjI3MjUgMTQwLjUgNzIuNDcyNSAxNDAuNSA4My43NzI1QzE0MC41IDkxLjg0MjUgMTM1LjggOTguODIyNSAxMjkgMTAyLjE2MlYxODMuNDMyTDE2MC40NiAxNTEuOTcyQzE1OS44NCAxNTAuMDEyIDE1OS41IDE0Ny45MzIgMTU5LjUgMTQ1Ljc3MkMxNTkuNSAxMzQuNDcyIDE2OC43IDEyNS4yNzIgMTgwIDEyNS4yNzJDMTkxLjMgMTI1LjI3MiAyMDAuNSAxMzQuNDcyIDIwMC41IDE0NS43NzJDMjAwLjUgMTU3LjA3MiAxOTEuMyAxNjYuMjcyIDE4MCAxNjYuMjcyQzE3Ny41IDE2Ni4yNzIgMTc1LjEyIDE2NS44MDIgMTcyLjkxIDE2NC45ODJMMTI5IDIwOC44OTJWMjM5Ljc3MkgyMjVDMjMzLjI1IDIzOS43NzIgMjQwIDIzMy4wMjIgMjQwIDIyNC43NzJWMTM0Ljc3MkMyNDAgMTI2LjUyMiAyMzUuMjMgMTE1LjAwMiAyMjkuMzkgMTA5LjE2MlYxMDkuMTUzWiIgZmlsbD0iIzE4QkNGMiIvPgo8L3N2Zz4K" alt="" aria-hidden="true">
<div class="topline"><div><div class="eyebrow">Vstup do domu</div><p>Obraz, spojení a vzkazy na jednom místě.</p></div>
<nav class="tabs" role="tablist" aria-label="Pohled zvonku"><button id="tabDoor" role="tab" aria-selected="true" aria-controls="doorView"><ha-icon icon="mdi:doorbell-video"></ha-icon>Zvonek</button><button id="tabMail" role="tab" aria-selected="false" tabindex="-1" aria-controls="mailView"><ha-icon icon="mdi:voicemail"></ha-icon>Vzkazy</button></nav></div>
<p id="error" role="alert"></p>
<div id="doorView" role="tabpanel" aria-labelledby="tabDoor">
<div class="door-layout">
<aside class="card actions"><div class="eyebrow">Rychlé akce</div><h2>Ovládání</h2>
<button id="reply" disabled><span>◖))</span> Přehrát odpověď u dveří</button>
<button id="message" disabled><span>♬</span> Výzva k zanechání vzkazu</button>
<button id="cancel_message" class="secondary" disabled>Zrušit sekvenci vzkazu</button>
<div class="action-note"><span class="status-dot"></span> Záznamník připraven</div>
<p class="muted">Návštěvník může po výzvě zanechat zprávu tlačítkem na zvonku.</p>
<details><summary>Ruční zkouška</summary><button id="visitor_press" class="secondary">Stisk tlačítka zvonku</button><button id="enroll" class="secondary">Zapojit panely</button><button id="ring" disabled>Zazvonit z P4</button><p id="issues"></p></details>
</aside>
<div class="center-column"><section class="card camera-card"><div class="camera-heading"><div><div class="eyebrow">Hlavní vchod</div><h2>U dveří</h2></div><span class="badge">Náhled kamery</span></div><div id="camera"></div><div class="camera-meta"><p id="status" role="status">Načítám…</p><small id="door"></small></div></section>
<section class="card recording-summary"><div class="eyebrow">Hlasové vzkazy</div><p id="mailbox_status"></p><small>Uložené zprávy najdeš nahoře v pohledu Vzkazy.</small></section></div>
<section class="card phone-column"><div class="eyebrow">Interkom</div><h2>Volání</h2><label for="phone">Tento displej přijímá jako</label><p><select id="phone"></select></p><div id="call"></div><div class="call-note"><span class="status-dot"></span> Připraveno ke spojení</div><p class="muted">Příchozí hovor přijmi na telefonní kartě.</p></section>
</div></div>
<div id="mailView" role="tabpanel" aria-labelledby="tabMail" hidden>
<div class="mail-layout">
<aside class="card mail-settings"><div class="eyebrow">Záznamník</div><h2>Hlasové vzkazy</h2><p class="muted">Zprávy, které u dveří zanechala návštěva.</p><label for="source">Zdroj nahrávek zvonku</label><div class="row"><select id="source"><option value="">Vyber zdroj zvonku…</option></select><button id="refreshMail" class="secondary"><ha-icon icon="mdi:refresh"></ha-icon>Obnovit vzkazy</button></div><p class="muted">Vyber zdroj svého zvonku. Osobní rodinné schránky se zde nezobrazují.</p></aside>
<section class="card mail-content"><div class="eyebrow">Uložené zprávy</div><h2>Vzkazy od dveří</h2><p id="mailNotice" role="status" aria-live="polite"></p><div id="messages"></div><p class="muted">Přehrávání spustíš ručně. Po poslechu můžeš zprávu označit jako poslechnutou.</p></section>
</div>
</div>
<footer class="powered-by"><span>Powered by</span><img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTcwNSIgaGVpZ2h0PSIyNDEiIHZpZXdCb3g9IjAgMCAxNzA1IDI0MSIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTI0MCAyMjQuODEzQzI0MCAyMzMuMDYzIDIzMy4yNSAyMzkuODEzIDIyNSAyMzkuODEzSDE1QzYuNzUgMjM5LjgxMyAwIDIzMy4wNjMgMCAyMjQuODEzVjEzNC44MTNDMCAxMjYuNTYzIDQuNzcgMTE1LjA0MyAxMC42MSAxMDkuMjAzTDEwOS4zOSAxMC40MjNDMTE1LjIyIDQuNTkzMDQgMTI0Ljc3IDQuNTkzMDQgMTMwLjYgMTAuNDIzTDIyOS4zOSAxMDkuMjEzQzIzNS4yMiAxMTUuMDQzIDI0MCAxMjYuNTczIDI0MCAxMzQuODIzVjIyNC44MjNWMjI0LjgxM1oiIGZpbGw9IiNGMkY0RjkiLz4KPHBhdGggZD0iTTIyOS4zOSAxMDkuMjAzTDEzMC42MSAxMC40MjNDMTI0Ljc4IDQuNTkzMDQgMTE1LjIzIDQuNTkzMDQgMTA5LjQgMTAuNDIzTDEwLjYxIDEwOS4yMDNDNC43OCAxMTUuMDMzIDAgMTI2LjU2MyAwIDEzNC44MTNWMjI0LjgxM0MwIDIzMy4wNjMgNi43NSAyMzkuODEzIDE1IDIzOS44MTNIMTA3LjI3TDY2LjY0IDE5OS4xODNDNjQuNTUgMTk5LjkwMyA2Mi4zMiAyMDAuMzEzIDYwIDIwMC4zMTNDNDguNyAyMDAuMzEzIDM5LjUgMTkxLjExMyAzOS41IDE3OS44MTNDMzkuNSAxNjguNTEzIDQ4LjcgMTU5LjMxMyA2MCAxNTkuMzEzQzcxLjMgMTU5LjMxMyA4MC41IDE2OC41MTMgODAuNSAxNzkuODEzQzgwLjUgMTgyLjE0MyA4MC4wOSAxODQuMzczIDc5LjM3IDE4Ni40NjNMMTExIDIxOC4wOTNWMTAyLjIxM0MxMDQuMiA5OC44NzMgOTkuNSA5MS44OTMgOTkuNSA4My44MjNDOTkuNSA3Mi41MjMgMTA4LjcgNjMuMzIzIDEyMCA2My4zMjNDMTMxLjMgNjMuMzIzIDE0MC41IDcyLjUyMyAxNDAuNSA4My44MjNDMTQwLjUgOTEuODkzIDEzNS44IDk4Ljg3MyAxMjkgMTAyLjIxM1YxODMuNDgzTDE2MC40NiAxNTIuMDIzQzE1OS44NCAxNTAuMDYzIDE1OS41IDE0Ny45ODMgMTU5LjUgMTQ1LjgyM0MxNTkuNSAxMzQuNTIzIDE2OC43IDEyNS4zMjMgMTgwIDEyNS4zMjNDMTkxLjMgMTI1LjMyMyAyMDAuNSAxMzQuNTIzIDIwMC41IDE0NS44MjNDMjAwLjUgMTU3LjEyMyAxOTEuMyAxNjYuMzIzIDE4MCAxNjYuMzIzQzE3Ny41IDE2Ni4zMjMgMTc1LjEyIDE2NS44NTMgMTcyLjkxIDE2NS4wMzNMMTI5IDIwOC45NDNWMjM5LjgyM0gyMjVDMjMzLjI1IDIzOS44MjMgMjQwIDIzMy4wNzMgMjQwIDIyNC44MjNWMTM0LjgyM0MyNDAgMTI2LjU3MyAyMzUuMjMgMTE1LjA1MyAyMjkuMzkgMTA5LjIxM1YxMDkuMjAzWiIgZmlsbD0iIzE4QkNGMiIvPgo8cGF0aCBkPSJNMzIwLjA0IDQ2LjYwNjRIMzQ0LjhWMTA3LjYwNkw0MDkuMTYgMTA3LjgwNlY0Ni42MDY0SDQzNC4xNlYxOTIuNjA2SDQwOS4xNlYxMjkuODI2TDM0NC44IDEyOS42MjZWMTkyLjYyNkgzMjBMMzIwLjA0IDQ2LjYwNjRaIiBmaWxsPSIjRjJGNEY5Ii8+CjxwYXRoIGQ9Ik01MDYuOCA5MS4yMzY0QzUyMS45IDkxLjIzNjQgNTM0LjIwMyA5Ni4wODY0IDU0My43MSAxMDUuNzg2QzU1My4yMTcgMTE1LjQ4NiA1NTcuOTcgMTI3Ljk1NiA1NTcuOTcgMTQzLjE5NkM1NTcuOTcgMTU4LjM2MyA1NTMuMjE3IDE3MC43OTYgNTQzLjcxIDE4MC40OTZDNTM0LjIwMyAxOTAuMTk2IDUyMS45IDE5NS4wNDYgNTA2LjggMTk1LjA0NkM0OTEuNTYgMTk1LjA0NiA0NzkuMTkgMTkwLjE5NiA0NjkuNjkgMTgwLjQ5NkM0NjAuMTkgMTcwLjc5NiA0NTUuNDM3IDE1OC4zNjMgNDU1LjQzIDE0My4xOTZDNDU1LjQzIDEyNy44NjMgNDYwLjE4MyAxMTUuMzggNDY5LjY5IDEwNS43NDZDNDc5LjE5NyA5Ni4xMTMgNDkxLjU2NyA5MS4yNzY0IDUwNi44IDkxLjIzNjRaTTUwNi44IDE3My43NTZDNTE0Ljg3MyAxNzMuNzU2IDUyMS40MzMgMTcwLjkxIDUyNi40OCAxNjUuMjE2QzUzMS41MjcgMTU5LjUyMyA1MzQuMDQ3IDE1Mi4xMTYgNTM0LjA0IDE0Mi45OTZDNTM0LjA0IDEzMy44OSA1MzEuNTIgMTI2LjUxNiA1MjYuNDggMTIwLjg3NkM1MjEuNDQgMTE1LjIzNiA1MTQuODggMTEyLjQyMyA1MDYuOCAxMTIuNDM2QzQ5OC41MzMgMTEyLjQzNiA0OTEuODY3IDExNS4yNSA0ODYuOCAxMjAuODc2QzQ4MS43MzMgMTI2LjUwMyA0NzkuMTkzIDEzMy44NzYgNDc5LjE4IDE0Mi45OTZDNDc5LjE4IDE1Mi4xMTYgNDgxLjcyIDE1OS41MjMgNDg2LjggMTY1LjIxNkM0OTEuODggMTcwLjkxIDQ5OC41NDcgMTczLjc1NiA1MDYuOCAxNzMuNzU2WiIgZmlsbD0iI0YyRjRGOSIvPgo8cGF0aCBkPSJNNzI2LjY4IDEyOS44MjZWMTkyLjYxNkg3MDMuNjhWMTMzLjQyNkM3MDMuNjggMTI2LjYgNzAxLjkyMyAxMjEuMjY2IDY5OC40MSAxMTcuNDI2QzY5NC44OTcgMTEzLjU4NiA2OTAuMTEgMTExLjY2MyA2ODQuMDUgMTExLjY1NkM2NzcuNjEgMTExLjY1NiA2NzIuNDY3IDExMy43NTYgNjY4LjYyIDExNy45NTZDNjY0Ljc3MyAxMjIuMTU2IDY2Mi44NTMgMTI4LjAzMyA2NjIuODYgMTM1LjU4NlYxOTIuNTg2SDYzOS42N1YxMzMuNDI2QzYzOS42NyAxMjYuNiA2MzcuOTYgMTIxLjI2NiA2MzQuNTQgMTE3LjQyNkM2MzEuMTIgMTEzLjU4NiA2MjYuMzgzIDExMS42NjMgNjIwLjMzIDExMS42NTZDNjEzLjg5IDExMS42NTYgNjA4LjcxNyAxMTMuNzU2IDYwNC44MSAxMTcuOTU2QzYwMC45MDMgMTIyLjE1NiA1OTguOTUgMTI4LjAzMyA1OTguOTUgMTM1LjU4NlYxOTIuNTg2SDU3NS4zMlY5My45NzYzSDU5Ny4zMkw1OTguMSAxMDMuNDQ2QzYwMy44MzMgOTUuMDQ2NCA2MTMuMTY3IDkwLjg0NjQgNjI2LjEgOTAuODQ2NEM2MzMuNjUzIDkwLjg0NjQgNjQwLjE5NyA5Mi40MDk3IDY0NS43MyA5NS41MzY0QzY1MS4yNTcgOTguNjU4NSA2NTUuNjYyIDEwMy40NDEgNjU4LjMyIDEwOS4yMDZDNjYwLjcwOCAxMDMuNTA1IDY2NC45MzEgOTguNzY0NiA2NzAuMzIgOTUuNzM2NEM2NzUuODggOTIuNDc2NCA2ODIuNTAzIDkwLjg0NjQgNjkwLjE5IDkwLjg0NjRDNzAxLjM5IDkwLjg0NjQgNzEwLjI3NyA5NC4yOTY0IDcxNi44NSAxMDEuMTk2QzcyMy40MjMgMTA4LjA5NiA3MjYuNyAxMTcuNjQgNzI2LjY4IDEyOS44MjZaIiBmaWxsPSIjRjJGNEY5Ii8+CjxwYXRoIGQ9Ik04NDEuMjggMTUxLjk4Nkg3NjUuN0M3NjYuNDggMTU5LjQwNiA3NjkuMjggMTY1LjA3MyA3NzQuMSAxNjguOTg2Qzc3OC45MiAxNzIuOSA3ODUuMDQgMTc0Ljg0NiA3OTIuNDYgMTc0LjgyNkM4MDQuNSAxNzQuODI2IDgxMi45MyAxNjkuODI2IDgxNy43NSAxNTkuODI2TDgzNy40OCAxNjcuNjM2QzgzMy45MzcgMTc2LjA5MyA4MjcuNzk5IDE4My4yMDYgODE5Ljk1IDE4Ny45NDZDODExLjk1IDE5Mi44NCA4MDIuNzg3IDE5NS4yODMgNzkyLjQ2IDE5NS4yNzZDNzc3Ljg3MyAxOTUuMjc2IDc2Ni4wNCAxOTAuNTA2IDc1Ni45NiAxODAuOTY2Qzc0Ny44OCAxNzEuNDI2IDc0My4zMzcgMTU4LjkxIDc0My4zMyAxNDMuNDE2Qzc0My4zMyAxMjcuOTIzIDc0Ny45MDcgMTE1LjMyNiA3NTcuMDYgMTA1LjYyNkM3NjYuMjEzIDk1LjkyNjQgNzc4LjE3MyA5MS4wNzY0IDc5Mi45NCA5MS4wNzY0QzgwNy40NiA5MS4wNzY0IDgxOS4xNDcgOTUuODU5NyA4MjggMTA1LjQyNkM4MzYuODUzIDExNC45OTMgODQxLjI4IDEyNy41OTMgODQxLjI4IDE0My4yMjZWMTUxLjk4NlpNNzY2LjA5IDEzNS4zNzZIODE3LjI2QzgxNi44IDEyNy4zNzYgODE0LjM3NyAxMjEuMjczIDgwOS45OSAxMTcuMDY2QzgwNS42MDMgMTEyLjg2IDc5OS42OTMgMTEwLjc4IDc5Mi4yNiAxMTAuODI2Qzc4NC45MjcgMTEwLjgyNiA3NzguOTI3IDExMi45NTYgNzc0LjI2IDExNy4yMTZDNzY5LjU5MyAxMjEuNDc2IDc2Ni44NyAxMjcuNTMgNzY2LjA5IDEzNS4zNzZaIiBmaWxsPSIjRjJGNEY5Ii8+CjxwYXRoIGQ9Ik05OTMuNTMgMTU4LjYyNkg5MzcuOTdMOTI1Ljk3IDE5Mi42MjZIOTAwLjM4TDk1My4xMSA0Ni42MjY0SDk3OC43TDEwMzEuNTMgMTkyLjYyNkgxMDA1LjM2TDk5My41MyAxNTguNjI2Wk05ODYuMzEgMTM3LjYyNkw5NjUuOSA3OS4yMjYzTDk0NS4yOSAxMzcuNjI2SDk4Ni4zMVoiIGZpbGw9IiNGMkY0RjkiLz4KPHBhdGggZD0iTTEwNzcuODYgMTc2LjE5NkMxMDgyLjc0IDE3Ni4xOTYgMTA4Ni42IDE3NS4yMzYgMTA4OS40MyAxNzMuMzE2QzEwOTAuODIgMTcyLjM4NSAxMDkxLjk0IDE3MS4xMDggMTA5Mi42OSAxNjkuNjFDMTA5My40MyAxNjguMTEzIDEwOTMuNzggMTY2LjQ0NiAxMDkzLjY4IDE2NC43NzZDMTA5My42OCAxNTkuNTEgMTA5MC4xMyAxNTUuOTkzIDEwODMuMDQgMTU0LjIyNkwxMDY5LjQ2IDE1MC42MTZDMTA1MC43OSAxNDUuNTM2IDEwNDEuNDYgMTM1LjkzMyAxMDQxLjQ2IDEyMS44MDZDMTA0MS40NiAxMTIuNzYgMTA0NC43NSAxMDUuMzcgMTA1MS4zMiA5OS42MzYzQzEwNTcuODkgOTMuOTAzIDEwNjYuNzUgOTEuMDM5NyAxMDc3Ljg4IDkxLjA0NjRDMTA4Ny44NCA5MS4wNDY0IDEwOTYuMTcgOTMuMzIzIDExMDIuODggOTcuODc2NEMxMTA2LjEyIDk5Ljk4NCAxMTA4Ljg5IDEwMi43MzcgMTExMS4wMSAxMDUuOTYzQzExMTMuMTQgMTA5LjE5IDExMTQuNTcgMTEyLjgyIDExMTUuMjMgMTE2LjYyNkwxMDk0LjA0IDEyMS42MjZDMTA5My44NiAxMTkuOTQ0IDEwOTMuMzMgMTE4LjMxNyAxMDkyLjQ4IDExNi44NTRDMTA5MS42MyAxMTUuMzkxIDEwOTAuNDggMTE0LjEyNCAxMDg5LjExIDExMy4xMzZDMTA4Ni4wNCAxMTAuOTggMTA4Mi4zNiAxMDkuODgxIDEwNzguNjEgMTEwLjAwNkMxMDc0LjM4IDExMC4wMDYgMTA3MC45NiAxMTEuMDY2IDEwNjguMzYgMTEzLjE4NkMxMDY3LjExIDExNC4xNTkgMTA2Ni4xIDExNS40MTIgMTA2NS40MiAxMTYuODQ1QzEwNjQuNzQgMTE4LjI3OCAxMDY0LjQxIDExOS44NTEgMTA2NC40NSAxMjEuNDM2QzEwNjQuNDIgMTIyLjcxOSAxMDY0LjY3IDEyMy45OTQgMTA2NS4xNyAxMjUuMTczQzEwNjUuNjggMTI2LjM1MyAxMDY2LjQzIDEyNy40MTEgMTA2Ny4zOCAxMjguMjc2QzEwNjkuMzQgMTMwLjA5NiAxMDcyLjM3IDEzMS41NiAxMDc2LjQ2IDEzMi42NjZMMTA4OS44NCAxMzUuOTg2QzEwOTguNzYgMTM4LjQgMTEwNS41NiAxNDIuMDQ2IDExMTAuMjUgMTQ2LjkyNkMxMTEyLjU2IDE0OS4zMjIgMTExNC4zNiAxNTIuMTUyIDExMTUuNTcgMTU1LjI1M0MxMTE2Ljc3IDE1OC4zNTMgMTExNy4zNCAxNjEuNjYyIDExMTcuMjUgMTY0Ljk4NkMxMTE3LjI1IDE3NC4yNCAxMTEzLjc3IDE4MS41OTYgMTEwNi44IDE4Ny4wNTZDMTA5OS44MyAxOTIuNTE2IDEwOTAuMjMgMTk1LjI1MyAxMDc3Ljk5IDE5NS4yNjZDMTA2Ni42NiAxOTUuMjY2IDEwNTcuNTcgMTkyLjc3NiAxMDUwLjc0IDE4Ny43OTZDMTA0Ny40NCAxODUuNDU1IDEwNDQuNjUgMTgyLjQ1NCAxMDQyLjU3IDE3OC45ODJDMTA0MC40OCAxNzUuNTEgMTAzOS4xNCAxNzEuNjQzIDEwMzguNjMgMTY3LjYyNkwxMDYwLjIxIDE2My44MTZDMTA2MC4zNCAxNjUuNjMzIDEwNjAuODggMTY3LjM5OCAxMDYxLjc4IDE2OC45NzhDMTA2Mi42OSAxNzAuNTU5IDEwNjMuOTQgMTcxLjkxNSAxMDY1LjQ0IDE3Mi45NDZDMTA2OC42IDE3NS4xMTYgMTA3Mi43MiAxNzYuMTk2IDEwNzcuODYgMTc2LjE5NloiIGZpbGw9IiNGMkY0RjkiLz4KPHBhdGggZD0iTTExNjcuNDYgMTc2LjE5NkMxMTcyLjM1IDE3Ni4xOTYgMTE3Ni4yIDE3NS4xOTYgMTE3OS4wNCAxNzMuMzE2QzExODAuNDMgMTcyLjM4MyAxMTgxLjU1IDE3MS4xMDQgMTE4Mi4yOSAxNjkuNjA3QzExODMuMDMgMTY4LjExIDExODMuMzcgMTY2LjQ0NSAxMTgzLjI4IDE2NC43NzZDMTE4My4yOCAxNTkuNTEgMTE3OS43MyAxNTUuOTkzIDExNzIuNjQgMTU0LjIyNkwxMTU5LjA3IDE1MC42MTZDMTE0MC40IDE0NS41MzYgMTEzMS4wNyAxMzUuOTMzIDExMzEuMDcgMTIxLjgwNkMxMTMxLjA3IDExMi43NiAxMTM0LjM2IDEwNS4zNyAxMTQwLjkzIDk5LjYzNjNDMTE0Ny41IDkzLjkwMyAxMTU2LjM2IDkxLjAzOTcgMTE2Ny40OSA5MS4wNDY0QzExNzcuNDUgOTEuMDQ2NCAxMTg1Ljc4IDkzLjMyMyAxMTkyLjQ5IDk3Ljg3NjRDMTE5NS43MyA5OS45ODUzIDExOTguNSAxMDIuNzM5IDEyMDAuNjIgMTA1Ljk2NEMxMjAyLjc1IDEwOS4xOSAxMjA0LjE5IDExMi44MiAxMjA0Ljg1IDExNi42MjZMMTE4My42NSAxMjEuNjI2QzExODMuNDcgMTE5Ljk0NCAxMTgyLjk0IDExOC4zMTcgMTE4Mi4wOSAxMTYuODU0QzExODEuMjQgMTE1LjM5MSAxMTgwLjA5IDExNC4xMjQgMTE3OC43MiAxMTMuMTM2QzExNzUuNjUgMTEwLjk4IDExNzEuOTcgMTA5Ljg4MSAxMTY4LjIyIDExMC4wMDZDMTE2My45OSAxMTAuMDA2IDExNjAuNTcgMTExLjA2NiAxMTU3Ljk3IDExMy4xODZDMTE1Ni43MiAxMTQuMTYgMTE1NS43MSAxMTUuNDE0IDExNTUuMDMgMTE2Ljg0NkMxMTU0LjM2IDExOC4yNzkgMTE1NC4wMiAxMTkuODUxIDExNTQuMDYgMTIxLjQzNkMxMTU0LjAzIDEyMi43MTkgMTE1NC4yOCAxMjMuOTk0IDExNTQuNzkgMTI1LjE3M0MxMTU1LjI5IDEyNi4zNTMgMTE1Ni4wNCAxMjcuNDExIDExNTYuOTkgMTI4LjI3NkMxMTU4Ljk5IDEzMC4wOTYgMTE2MS45OSAxMzEuNTU2IDExNjYuMDggMTMyLjY2NkwxMTc5LjQ2IDEzNS45ODZDMTE4OC4zNyAxMzguNCAxMTk1LjE3IDE0Mi4wNDYgMTE5OS44NyAxNDYuOTI2QzEyMDIuMTcgMTQ5LjMyMyAxMjAzLjk4IDE1Mi4xNTQgMTIwNS4xOCAxNTUuMjU0QzEyMDYuMzggMTU4LjM1NCAxMjA2Ljk2IDE2MS42NjIgMTIwNi44NyAxNjQuOTg2QzEyMDYuODcgMTc0LjI0IDEyMDMuMzkgMTgxLjU5NiAxMTk2LjQyIDE4Ny4wNTZDMTE4OS40NSAxOTIuNTE2IDExNzkuODUgMTk1LjI1MyAxMTY3LjYxIDE5NS4yNjZDMTE1Ni4yOCAxOTUuMjY2IDExNDcuMTkgMTkyLjc3NiAxMTQwLjM2IDE4Ny43OTZDMTEzNy4wNiAxODUuNDU1IDExMzQuMjcgMTgyLjQ1NCAxMTMyLjE5IDE3OC45ODJDMTEzMC4xIDE3NS41MSAxMTI4Ljc2IDE3MS42NDMgMTEyOC4yNSAxNjcuNjI2TDExNDkuODQgMTYzLjgxNkMxMTQ5Ljk3IDE2NS42MzMgMTE1MC41IDE2Ny4zOTcgMTE1MS40MSAxNjguOTc4QzExNTIuMzEgMTcwLjU1OCAxMTUzLjU2IDE3MS45MTUgMTE1NS4wNiAxNzIuOTQ2QzExNTguMiAxNzUuMTE2IDExNjIuMzIgMTc2LjE5NiAxMTY3LjQ2IDE3Ni4xOTZaIiBmaWxsPSIjRjJGNEY5Ii8+CjxwYXRoIGQ9Ik0xMjIxLjkxIDU5LjgyNjRDMTIyMS44OCA1Ny44NTIgMTIyMi4yNCA1NS44OTA3IDEyMjIuOTcgNTQuMDU4OUMxMjIzLjcxIDUyLjIyNzEgMTIyNC44MSA1MC41NjIyIDEyMjYuMiA0OS4xNjMxQzEyMjcuNiA0Ny43NjQgMTIyOS4yNiA0Ni42NTkxIDEyMzEuMDkgNDUuOTE0MkMxMjMyLjkyIDQ1LjE2OTIgMTIzNC44OCA0NC43OTkzIDEyMzYuODUgNDQuODI2NEMxMjM4LjgxIDQ0Ljc5NjIgMTI0MC43NSA0NS4xNzA2IDEyNDIuNTYgNDUuOTI2QzEyNDQuMzYgNDYuNjgxMyAxMjQ2IDQ3LjgwMTUgMTI0Ny4zNSA0OS4yMTY0QzEyNTAuMTQgNTIuMDI2NCAxMjUxLjcxIDU1LjgyNiAxMjUxLjcxIDU5Ljc4NjRDMTI1MS43MSA2My43NDY3IDEyNTAuMTQgNjcuNTQ2MyAxMjQ3LjM1IDcwLjM1NjRDMTI0NiA3MS43ODY0IDEyNDQuMzggNzIuOTIwNyAxMjQyLjU3IDczLjY4NjhDMTI0MC43NiA3NC40NTMgMTIzOC44MSA3NC44MzQzIDEyMzYuODUgNzQuODA2NEMxMjM0Ljg4IDc0LjgzMjEgMTIzMi45MyA3NC40NSAxMjMxLjExIDczLjY4NDJDMTIyOS4yOSA3Mi45MTg0IDEyMjcuNjYgNzEuNzg1NCAxMjI2LjMgNzAuMzU2NEMxMjI0LjkgNjguOTg4MiAxMjIzLjc4IDY3LjM0OTkgMTIyMy4wMyA2NS41NDAyQzEyMjIuMjcgNjMuNzMwNiAxMjIxLjg5IDYxLjc4NjkgMTIyMS45MSA1OS44MjY0Wk0xMjQ4LjY3IDk0LjAwNjRWMTkyLjYzNkgxMjI1LjAzVjkzLjk3NjRMMTI0OC42NyA5NC4wMDY0WiIgZmlsbD0iI0YyRjRGOSIvPgo8cGF0aCBkPSJNMTMwNS44NSAxNzYuMTk2QzEzMTAuNzMgMTc2LjE5NiAxMzE0LjU5IDE3NS4yMzYgMTMxNy40MiAxNzMuMzE2QzEzMTguODEgMTcyLjM4NCAxMzE5LjkzIDE3MS4xMDYgMTMyMC42OCAxNjkuNjA5QzEzMjEuNDIgMTY4LjExMiAxMzIxLjc2IDE2Ni40NDYgMTMyMS42NyAxNjQuNzc2QzEzMjEuNjcgMTU5LjUxIDEzMTguMTIgMTU1Ljk5MyAxMzExLjAyIDE1NC4yMjZMMTI5Ny40NSAxNTAuNjE2QzEyNzguNzggMTQ1LjUzNiAxMjY5LjQ1IDEzNS45MzMgMTI2OS40NSAxMjEuODA2QzEyNjkuNDUgMTEyLjc2IDEyNzIuNzQgMTA1LjM3IDEyNzkuMzEgOTkuNjM2M0MxMjg1Ljg4IDkzLjkwMyAxMjk0Ljc0IDkxLjAzOTcgMTMwNS44OCA5MS4wNDY0QzEzMTUuODQgOTEuMDQ2NCAxMzI0LjE3IDkzLjMyMyAxMzMwLjg4IDk3Ljg3NjRDMTMzNC4xMSA5OS45ODcyIDEzMzYuODggMTAyLjc0MSAxMzM5LjAxIDEwNS45NjdDMTM0MS4xMyAxMDkuMTkzIDEzNDIuNTcgMTEyLjgyMSAxMzQzLjIzIDExNi42MjZMMTMyMi4wNCAxMjEuNjI2QzEzMjEuODYgMTE5Ljk0NCAxMzIxLjMzIDExOC4zMTcgMTMyMC40OCAxMTYuODU0QzEzMTkuNjMgMTE1LjM5MSAxMzE4LjQ4IDExNC4xMjQgMTMxNy4xMSAxMTMuMTM2QzEzMTQuMDQgMTEwLjk4MiAxMzEwLjM2IDEwOS44ODQgMTMwNi42MSAxMTAuMDA2QzEzMDIuMzggMTEwLjAwNiAxMjk4Ljk2IDExMS4wNjYgMTI5Ni4zNSAxMTMuMTg2QzEyOTUuMSAxMTQuMTYxIDEyOTQuMSAxMTUuNDE1IDEyOTMuNDIgMTE2Ljg0OEMxMjkyLjc0IDExOC4yODEgMTI5Mi40MSAxMTkuODUyIDEyOTIuNDUgMTIxLjQzNkMxMjkyLjQyIDEyMi43MTkgMTI5Mi42NyAxMjMuOTk0IDEyOTMuMTcgMTI1LjE3M0MxMjkzLjY4IDEyNi4zNTMgMTI5NC40MyAxMjcuNDExIDEyOTUuMzggMTI4LjI3NkMxMjk3LjMzIDEzMC4wOTYgMTMwMC4zNiAxMzEuNTYgMTMwNC40NiAxMzIuNjY2TDEzMTcuODQgMTM1Ljk4NkMxMzI2Ljc2IDEzOC40IDEzMzMuNTYgMTQyLjA0NiAxMzM4LjI1IDE0Ni45MjZDMTM0MC41NiAxNDkuMzIyIDEzNDIuMzYgMTUyLjE1MiAxMzQzLjU3IDE1NS4yNTNDMTM0NC43NyAxNTguMzUzIDEzNDUuMzQgMTYxLjY2MiAxMzQ1LjI1IDE2NC45ODZDMTM0NS4yNSAxNzQuMjQgMTM0MS43NyAxODEuNTk2IDEzMzQuOCAxODcuMDU2QzEzMjcuODMgMTkyLjUxNiAxMzE4LjIzIDE5NS4yNTMgMTMwNS45OSAxOTUuMjY2QzEyOTQuNjYgMTk1LjI2NiAxMjg1LjU4IDE5Mi43NzYgMTI3OC43NSAxODcuNzk2QzEyNzUuNDQgMTg1LjQ1OCAxMjcyLjY2IDE4Mi40NTggMTI3MC41NyAxNzguOTg1QzEyNjguNDkgMTc1LjUxMyAxMjY3LjE1IDE3MS42NDUgMTI2Ni42NCAxNjcuNjI2TDEyODguMjIgMTYzLjgxNkMxMjg4LjM1IDE2NS42MzMgMTI4OC44OCAxNjcuMzk3IDEyODkuNzkgMTY4Ljk3OEMxMjkwLjY5IDE3MC41NTggMTI5MS45NCAxNzEuOTE1IDEyOTMuNDQgMTcyLjk0NkMxMjk2LjU4IDE3NS4xMTYgMTMwMC43IDE3Ni4xOTYgMTMwNS44NSAxNzYuMTk2WiIgZmlsbD0iI0YyRjRGOSIvPgo8cGF0aCBkPSJNMTQxNS44NiAxOTIuNjA2QzE0MTAuMjMgMTkzLjk2NCAxNDA0LjQ2IDE5NC43MTggMTM5OC42NyAxOTQuODU2QzEzODguNzEgMTk0Ljg1NiAxMzgwLjk1IDE5Mi4xMiAxMzc1LjM4IDE4Ni42NDZDMTM2OS44MSAxODEuMTczIDEzNjcuMDMgMTczLjAzNiAxMzY3LjAzIDE2Mi4yMzZWMTEzLjk5NkgxMzUxLjg5VjkzLjk5NjRIMTM2Ny4wM1Y2My4yMTY0SDEzOTAuNDdWOTMuOTc2M0gxNDEzLjIyVjExMy45NzZIMTM5MC40N1YxNTcuOTc2QzEzOTAuNDcgMTY4LjY0MyAxMzk0LjYgMTczLjk3NiAxNDAyLjg3IDE3My45NzZDMTQwNi4yOSAxNzMuODMzIDE0MDkuNjcgMTczLjE0IDE0MTIuODcgMTcxLjkyNkwxNDE1Ljg2IDE5Mi42MDZaIiBmaWxsPSIjRjJGNEY5Ii8+CjxwYXRoIGQ9Ik0xNDk1LjAxIDE5Mi42MDZDMTQ5NC4xNiAxODguOTE0IDE0OTMuNiAxODUuMTU4IDE0OTMuMzUgMTgxLjM3NkMxNDkwLjI4IDE4NS43OCAxNDg2LjA4IDE4OS4yNzMgMTQ4MS4xOSAxOTEuNDg2QzE0NzUuNDggMTk0LjA5IDE0NjkuMjYgMTk1LjM3NSAxNDYyLjk4IDE5NS4yNDZDMTQ1Mi4xNyAxOTUuMjQ2IDE0NDMuNSAxOTIuMzY2IDE0MzYuOTggMTg2LjYwNkMxNDMwLjQ2IDE4MC44NDYgMTQyNy4yMSAxNzMuMDUgMTQyNy4yMiAxNjMuMjE2QzE0MjcuMjIgMTUzLjU3NiAxNDMwLjQzIDE0Ni4wNCAxNDM2Ljg0IDE0MC42MDZDMTQ0My4yNSAxMzUuMTczIDE0NTIuMDIgMTMyLjQ1MyAxNDYzLjE1IDEzMi40NDZIMTQ5Mi44VjEyOC42NDZDMTQ5Mi44IDEyMi40NiAxNDkwLjk5IDExNy44MzYgMTQ4Ny4zOCAxMTQuNzc2QzE0ODMuNzcgMTExLjcxNiAxNDc4LjcxIDExMC4xODYgMTQ3Mi4yIDExMC4xODZDMTQ2MC42OCAxMTAuMTg2IDE0NTIuNDEgMTE1LjAwMyAxNDQ3LjM5IDEyNC42MzZMMTQzMC4yMSAxMTQuNTc2QzE0MzguNTQgOTguODg5NyAxNDUyLjk2IDkxLjA0NjQgMTQ3My40NyA5MS4wNDY0QzE0ODUuOSA5MS4wNDY0IDE0OTYuMDggOTQuMjM2MyAxNTA0LjAzIDEwMC42MTZDMTUxMS45OCAxMDYuOTk2IDE1MTUuOTggMTE3LjM4IDE1MTYuMDMgMTMxLjc2NlYxNzEuMDI2QzE1MTYuMDMgMTgyLjE1MyAxNTE2LjYxIDE4OS4zNDYgMTUxNy43OCAxOTIuNjA2SDE0OTUuMDFaTTE0OTMuMDEgMTQ4Ljc1NkgxNDY4LjY5QzE0NjMuMTYgMTQ4Ljc1NiAxNDU4Ljg3IDE1MC4wMjYgMTQ1NS44IDE1Mi41NjZDMTQ1NC4yOCAxNTMuODM3IDE0NTMuMDggMTU1LjQ0MSAxNDUyLjI4IDE1Ny4yNTRDMTQ1MS40OCAxNTkuMDY2IDE0NTEuMTIgMTYxLjAzOSAxNDUxLjIxIDE2My4wMTZDMTQ1MS4yMSAxNjcuNjM2IDE0NTIuNzcgMTcxLjE1MyAxNDU1LjkgMTczLjU2NkMxNDU5LjAzIDE3NS45NzYgMTQ2My40OCAxNzcuMTc2IDE0NjkuMjggMTc3LjE3NkMxNDc2LjI0IDE3Ny4xNzYgMTQ4MS45NCAxNzQuOTggMTQ4Ni4zNyAxNzAuNTg2QzE0OTAuOCAxNjYuMTkzIDE0OTMuMDIgMTU5LjY2NiAxNDkzLjAxIDE1MS4wMDZWMTQ4Ljc1NloiIGZpbGw9IiNGMkY0RjkiLz4KPHBhdGggZD0iTTE2MjkuNTMgMTMxLjc2NlYxOTIuNjA2SDE2MDZWMTM2LjgyNkMxNjA2IDEyNy40NDYgMTYwMy43OSAxMjEuMDMzIDE1OTkuMzYgMTE3LjU4NkMxNTk1LjE4IDExNC4xNTUgMTU4OS45MiAxMTIuMzIzIDE1ODQuNTEgMTEyLjQxNkMxNTgxLjM3IDExMi4zMjMgMTU3OC4yNCAxMTIuODUzIDE1NzUuMzEgMTEzLjk3NUMxNTcyLjM4IDExNS4wOTggMTU2OS42OSAxMTYuNzkxIDE1NjcuNDIgMTE4Ljk1NkMxNTYyLjg3IDEyMy4zMTYgMTU2MC42IDEyOS41MzMgMTU2MC41OSAxMzcuNjA2VjE5Mi42MDZIMTUzNi45NlY5My45NzYzSDE1NTkuMTJMMTU1OS45IDEwNC42MTZDMTU2Mi45NiAxMDAuMjM2IDE1NjcuMTkgOTYuODAzIDE1NzIuMTEgOTQuNzA2NEMxNTc3LjYgOTIuMjM0NCAxNTgzLjU3IDkwLjk4NTYgMTU4OS41OSA5MS4wNDY0QzE2MDIuMzUgOTEuMDQ2NCAxNjEyLjIgOTQuNTc2MyAxNjE5LjEzIDEwMS42MzZDMTYyNi4wNiAxMDguNjk2IDE2MjkuNTMgMTE4Ljc0IDE2MjkuNTMgMTMxLjc2NloiIGZpbGw9IiNGMkY0RjkiLz4KPHBhdGggZD0iTTE3MDQuOTggMTkyLjYwNkMxNjk5LjM1IDE5My45NTIgMTY5My41OSAxOTQuNjk2IDE2ODcuOCAxOTQuODI2QzE2NzcuODQgMTk0LjgyNiAxNjcwLjA4IDE5Mi4wOSAxNjY0LjUxIDE4Ni42MTZDMTY1OC45NCAxODEuMTQzIDE2NTYuMTYgMTczLjAwNiAxNjU2LjE2IDE2Mi4yMDZWMTEzLjk5NkgxNjQxLjAyVjkzLjk5NjRIMTY1Ni4xNlY2My4yMTY0SDE2NzkuNTlWOTMuOTc2M0gxNzAyLjM1VjExMy45NzZIMTY3OS41OVYxNTcuOTc2QzE2NzkuNTkgMTY4LjY0MyAxNjgzLjczIDE3My45NzYgMTY5MiAxNzMuOTc2QzE2OTUuNDIgMTczLjgzMyAxNjk4LjggMTczLjE0IDE3MDIgMTcxLjkyNkwxNzA0Ljk4IDE5Mi42MDZaIiBmaWxsPSIjRjJGNEY5Ii8+Cjwvc3ZnPgo=" alt="Home Assistant"></footer>
</main>
`;
    this.el = Object.fromEntries([...this.shadowRoot.querySelectorAll("[id]")].map(e=>[e.id,e]));
    this.menu=this.shadowRoot.querySelector("ha-menu-button"); this.menu.hass=this._hass;
    this.el.phone.onchange=()=>{ try{localStorage.setItem("p4-doorbell-phone",this.el.phone.value);}catch{} this.mountPhone().catch(e=>this.error(e)); };
    this.el.enroll.onclick=()=>this.command("enroll");
    this.el.ring.onclick=()=>this.command("ring");
    this.el.message.onclick=()=>this.command("message");
    this.el.cancel_message.onclick=()=>this.command("cancel_message");
    this.el.visitor_press.onclick=()=>this.command("visitor_press");
    this.el.reply.onclick=()=>this.replyFromCard();
    this.view='door';
    this.el.tabDoor.onclick=()=>this.setView('door');
    this.el.tabMail.onclick=()=>this.setView('mail');
    for(const tab of [this.el.tabDoor,this.el.tabMail])tab.onkeydown=e=>{
      if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
        e.preventDefault();this.setView(e.key==='Home'?'door':e.key==='End'?'mail':this.view==='door'?'mail':'door',true);
      }
    };
    try {const saved=localStorage.getItem('p4-doorbell-message-source');
      if(saved && /^[a-z][a-z0-9_-]{0,31}$/.test(saved)){const o=document.createElement('option');o.value=saved;o.textContent=saved;this.el.source.append(o);this.el.source.value=saved;}
    }catch{}
    this.el.source.onchange=()=>{try{localStorage.setItem('p4-doorbell-message-source',this.el.source.value);}catch{}this.loadMessages();};
    this.el.refreshMail.onclick=()=>this.loadMessages();
    this.refresh();
  }
  setView(view, focus=false) {
    this.view=view==='mail'?'mail':'door';
    const mail=this.view==='mail';
    this.el.doorView.hidden=mail; this.el.mailView.hidden=!mail;
    for (const [tab,active] of [[this.el.tabDoor,!mail],[this.el.tabMail,mail]]) {
      tab.setAttribute('aria-selected',String(active)); tab.tabIndex=active?0:-1;
      if(active && focus)tab.focus();
    }
    if(mail)this.loadMessages(); else this.stopMessageAudio();
  }
  selectedDoorMessages(rows, source) {
    if(!/^[a-z][a-z0-9_-]{0,31}$/.test(source))return [];
    return rows.filter(m=>m && m.source===source && m.recipient==='shared' &&
      /^[0-9]{8}T[0-9]{6}_[0-9]{6}Z_[0-9a-f]{32}\.wav$/.test(m.file) &&
      typeof m.read==='boolean').sort((a,b)=>String(b.time).localeCompare(String(a.time)));
  }
  async inboxRequest(path, options) {
    const r=await this._hass.fetchWithAuth('/api/voice_inbox/browser/'+path,options);
    if(!r.ok)throw Error(r.status===404 ? 'Pro seznam vzkazů je potřeba Voice Inbox s podporou seznamu zpráv (rodinná verze 0.4.x). Původní přehrávač zůstává dostupný.' : `Hlasové vzkazy: požadavek selhal (${r.status}).`);
    return r;
  }
  stopMessageAudio() {
    this.audioGeneration=(this.audioGeneration||0)+1;
    if(this.messageAudio){this.messageAudio.pause();this.messageAudio.removeAttribute('src');this.messageAudio.load();this.messageAudio=null;}
    if(this.messageURL){URL.revokeObjectURL(this.messageURL);this.messageURL=null;}
  }
  async loadMessages() {
    const generation=this.mailGeneration=(this.mailGeneration||0)+1;
    this.stopMessageAudio();
    this.el.messages.replaceChildren(); this.el.mailNotice.textContent='Načítám vzkazy…';
    const source=this.el.source.value;
    try {
      const state=await (await this.inboxRequest('state')).json();
      if(!this.isConnected || generation!==this.mailGeneration)return;
      const sources=Array.isArray(state.sources)?state.sources.filter(s=>typeof s==='string' && /^[a-z][a-z0-9_-]{0,31}$/.test(s)):[];
      const blank=document.createElement('option');blank.value='';blank.textContent='Vyber zdroj zvonku…';
      this.el.source.replaceChildren(blank,...sources.map(s=>{const o=document.createElement('option');o.value=s;o.textContent=s;return o;}));
      if(sources.includes(source))this.el.source.value=source;
      if(!this.el.source.value){this.el.mailNotice.textContent='Vyber zdroj používaný mikrofonem zvonku. Žádný zdroj se nevybírá automaticky.';return;}
      const body=await (await this.inboxRequest('family')).json();
      if(!this.isConnected || generation!==this.mailGeneration)return;
      if(!Array.isArray(body.messages))throw Error('Voice Inbox nevrátil platný seznam zpráv.');
      const rows=this.selectedDoorMessages(body.messages,this.el.source.value);
      this.el.mailNotice.textContent=rows.length ? `${rows.length} vzkazů · ${rows.filter(m=>!m.read).length} neoznačených jako poslechnuté` : 'Z tohoto zdroje zatím nejsou žádné společné vzkazy.';
      for(const row of rows)this.renderMessage(row);
    }catch(e){if(this.isConnected && generation===this.mailGeneration)this.el.mailNotice.textContent=e.message;}
  }
  renderMessage(row) {
    const article=document.createElement('article');article.className='message';article.dataset.unread=String(!row.read);
    const title=document.createElement('h3');
    const date=new Date(row.time);title.textContent=Number.isNaN(date.getTime())?'Vzkaz návštěvy':date.toLocaleString('cs-CZ');
    const badge=document.createElement('span');badge.className='badge';badge.textContent=row.read?'Poslechnuto':'Nový vzkaz';
    const buttons=document.createElement('div');buttons.className='row';
    const load=document.createElement('button');load.textContent='Načíst k přehrání';load.className='secondary';
    const mark=document.createElement('button');mark.textContent=row.read?'Označit jako nový':'Označit jako poslechnutý';mark.className='secondary';
    const audio=document.createElement('audio');audio.controls=true;audio.preload='none';audio.hidden=true;
    audio.setAttribute('aria-label','Přehrát vzkaz návštěvy');
    load.onclick=async()=>{
      this.stopMessageAudio();const token=this.audioGeneration;load.disabled=true;
      try{
        const path='audio/'+encodeURIComponent(row.source)+'/'+encodeURIComponent(row.file);
        const response=await this.inboxRequest(path);const blob=await response.blob();
        if(!this.isConnected || token!==this.audioGeneration || this.view!=='mail')return;
        if(blob.size>8*1024*1024)throw Error('Záznam překračuje povolenou velikost.');
        this.messageURL=URL.createObjectURL(blob);this.messageAudio=audio;audio.src=this.messageURL;audio.hidden=false;
        // Explicit playback through native controls; loading never marks a message read.
      }catch(e){if(token===this.audioGeneration)this.el.mailNotice.textContent=e.message;}
      finally{load.disabled=false;}
    };
    mark.onclick=async()=>{
      mark.disabled=true;
      try{await this.inboxRequest('read',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({source:row.source,file:row.file,read:!row.read})});await this.loadMessages();}
      catch(e){this.el.mailNotice.textContent=e.message;mark.disabled=false;}
    };
    buttons.append(load,mark);article.append(title,badge,buttons,audio);this.el.messages.append(article);
  }

  error(e) { if(this.el)this.el.error.textContent=e.message || String(e); }
  async api(options) {
    const response=await this._hass.fetchWithAuth("/api/p4_doorbell/control",options);
    const body=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(body.error || `HA vrátilo chybu ${response.status}. Přihlas se jako správce.`);
    return body;
  }
  async replyFromCard() {
    if(this.sending)return;
    const p=this.data?.phones.find(p=>p.device_id===this.el.phone.value);
    if(!p || p.state!=="ringing" || !this.data.visit)return;
    const payload={device_id:p.device_id,call_id:p.call_id,visit:this.data.visit};
    const card=this.phoneCard;
    if(!p.native_group)return this.command("reply",payload);
    this.sending=true;this.updateButtons();
    try {
      if(this.mountedPhone!==p.device_id || typeof card?._answer!=="function" ||
         card._accountSnapshot?.call_id!==p.call_id || card._accountSnapshot?.state!=="ringing")
        throw Error("Připojená telefonní karta ještě nepotvrdila tento příchozí hovor.");
      const result=await card._answer({callId:p.call_id,sendVideo:false});
      if(!result || result.superseded || result.call_id!==p.call_id || result.state!=="in_call" ||
         !Number.isSafeInteger(result.generation) || result.generation<=0)
        throw Error("Převzetí hovoru nebylo potvrzeno. Odpověď se nepřehrála; ověř stav telefonní karty.");
      await this.api({method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({action:"reply",...payload,answered:true,generation:result.generation})});
    }catch(e){this.error(e);}
    finally{this.sending=false;await this.refresh();}
  }
  async command(action,extra={}) {
    if(this.sending)return;
    this.sending=true; this.el.error.textContent=""; this.updateButtons();
    try { await this.api({method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...extra})}); }
    catch(e){this.error(e);}
    finally{this.sending=false;await this.refresh();}
  }
  updateButtons(){
    if(!this.data)return;
    const busy=this.sending||this.data.busy;
    this.el.ring.disabled=busy||this.data.issues.length>0||this.data.door_state.toLowerCase()!=="idle";
    this.el.enroll.disabled=busy||this.data.door_state.toLowerCase()!=="idle";
    this.el.message.disabled=busy||!this.data.mailbox_configured||this.data.door_state.toLowerCase()!=="idle";
    this.el.cancel_message.disabled=this.sending||!(this.data.mailbox_phase!=="idle"||this.data.mailbox_watching);
    this.el.visitor_press.disabled=this.sending;
    const p=this.data.phones.find(p=>p.device_id===this.el.phone.value);
    this.el.reply.disabled=busy||!this.data.visit||p?.state!=="ringing";
  }
  async refresh(){
    clearTimeout(this.timer);this.timer=null;
    if(!this.isConnected || this.refreshing)return;
    this.refreshing=true;
    try{
      this.data=await this.api(); if(!this.isConnected)return;
      this.el.status.textContent=this.data.status;
      this.el.door.textContent=`Stav telefonu P4: ${this.data.door_state}`;
      this.el.issues.textContent=this.data.issues.join("\n");
      this.el.mailbox_status.textContent=this.data.mailbox_configured
        ? `Automatika po nezvednutí: ${this.data.mailbox_auto ? "zapnutá" : "vypnutá"}. Po výzvě: ${this.data.wait_for_button ? "čeká na stisk" : "nahrává automaticky"}. Záznamník P4: ${this.data.record_status}.`
        : "Hlasový vzkaz zatím není nakonfigurován. Funkční volání zůstává dostupné.";
      this.el.reply.textContent=`Přehrát: ${this.data.reply_label}`;
      const signature=JSON.stringify(this.data.phones.map(p=>[p.device_id,p.name]));
      if(signature!==this.phoneSignature){
        let previous=this.el.phone.value;try{previous ||= localStorage.getItem("p4-doorbell-phone");}catch{}
        this.el.phone.replaceChildren(...this.data.phones.map(p=>{const o=document.createElement("option");o.value=p.device_id;o.textContent=p.name;return o;}));
        if(this.data.phones.some(p=>p.device_id===previous))this.el.phone.value=previous;
        this.phoneSignature=signature;
      }
      await this.mountCamera(); await this.mountPhone(); this.updateButtons();
      const active=this.data.phones.some(p=>p.device_id===this.el.phone.value && ['ringing','in_call','connecting','calling','remote_ringing'].includes(p.state));
      if(active && !this.wasActive && this.view==='mail')this.setView('door');
      this.wasActive=active;

    }catch(e){this.error(e);}
    finally{this.refreshing=false;if(this.isConnected)this.timer=setTimeout(()=>this.refresh(),2000);}
  }
  async mountCamera(){
    if(this.cameraCard)return;
    if(!window.loadCardHelpers)throw new Error("Nejdřív otevři běžný dashboard HA a potom se vrať ke zvonku.");
    const helpers=await window.loadCardHelpers();
    this.cameraCard=helpers.createCardElement({type:"picture-entity",entity:this.data.camera,camera_image:this.data.camera,camera_view:"live",show_name:false,show_state:false});
    this.cameraCard.hass=this._hass; this.el.camera.replaceChildren(this.cameraCard);
  }
  async importVoipCard(url) { await import(url); }
  async ensureVoipCard(){
    if(customElements.get("voip-stack-card"))return;
    if(this.voipLoading)return this.voipLoading;
    this.voipLoading=(async()=>{
      let resources;
      try { resources=await this._hass.callWS({type:"lovelace/resources"}); }
      catch { throw new Error("Nelze načíst zdroje Lovelace. Ověř připojení k HA a přihlášení správce, potom obnov panel."); }
      if(!Array.isArray(resources))throw new Error("HA vrátilo neplatný seznam zdrojů Lovelace.");
      const urls=[...new Set(resources.filter(item=>{
        if(item?.type!=="module" || typeof item.url!=="string")return false;
        try {
          const url=new URL(item.url,window.location.href);
          return url.origin===window.location.origin && url.pathname==="/voip-stack/voip-stack-card.js";
        }catch{return false;}
      }).map(item=>item.url))];
      if(!urls.length)throw new Error("Ve zdrojích Lovelace není registrovaná VoIP karta /voip-stack/voip-stack-card.js typu JavaScript modul. Ověř instalaci VoIP Stacku.");
      if(urls.length!==1)throw new Error("Ve zdrojích Lovelace je více různých URL VoIP karty. Ponech jednu platnou registraci a obnov panel.");
      // Preserve the registered URL verbatim, including its version query.
      // A different query would instantiate a second page-level audio engine.
      if(!customElements.get("voip-stack-card")){
        try { await this.importVoipCard(urls[0]); }
        catch { throw new Error("VoIP kartu se nepodařilo načíst z registrované URL. Ověř její dostupnost a obnov panel."); }
      }
      if(!customElements.get("voip-stack-card"))throw new Error("Načtený modul nezaregistroval kartu voip-stack-card. Ověř verzi VoIP Stacku.");
    })();
    try { await this.voipLoading; }
    finally { this.voipLoading=null; }
  }
  async mountPhone(){
    const device=this.el.phone.value;
    if(!device || this.mountedPhone===device)return;
    if(this.phoneCard){
      const current=this.data.phones.find(p=>p.device_id===this.mountedPhone);
      if(!current || current.state!=="idle"){
        this.el.phone.value=this.mountedPhone;throw new Error("Telefon displeje měň až po ukončení hovoru.");
      }
    }
    await this.ensureVoipCard();
    if(!this.isConnected || this.el.phone.value!==device || this.mountedPhone===device)return;
    const card=document.createElement("voip-stack-card");
    card.setConfig({type:"custom:voip-stack-card",mode:typeof card._accountTargets === "function" ? "sip_account" : "ha_softphone",device_id:device});
    card.hass=this._hass;this.el.call.replaceChildren(card);this.phoneCard=card;this.mountedPhone=device;
  }
}
if(!customElements.get("p4-doorbell-panel"))customElements.define("p4-doorbell-panel",P4DoorbellPanel);
