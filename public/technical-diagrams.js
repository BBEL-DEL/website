(() => {
  'use strict';

  const bindings = new WeakMap();
  let sequence = 0;

  const icon = '<span class="td-control-mark" aria-hidden="true"></span>';

  function shell(label, title, detail, content, controls, note = 'Concept illustration — not inspection data') {
    return `<div class="technical-diagram"><div class="td-heading"><span class="td-eyebrow">${label}</span><span class="td-key"><i aria-hidden="true"></i>ENGINEERING EXPLAINED</span></div><div class="td-intro"><h3>${title}</h3><p>${detail}</p></div>${content}<div class="td-controls">${controls}</div><div class="td-explanation" aria-live="polite" aria-atomic="true"></div><div class="td-note">${note}</div></div>`;
  }

  function grid(prefix) {
    return `<defs><pattern id="${prefix}-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#93b2c4" stroke-opacity=".09" stroke-width="1"/></pattern><linearGradient id="${prefix}-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a3b4be" stop-opacity=".32"/><stop offset=".46" stop-color="#516874" stop-opacity=".2"/><stop offset="1" stop-color="#a1b2bc" stop-opacity=".12"/></linearGradient><linearGradient id="${prefix}-beam" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9de5f0" stop-opacity=".32"/><stop offset="1" stop-color="#9de5f0" stop-opacity="0"/></linearGradient></defs><rect width="800" height="480" fill="url(#${prefix}-grid)"/>`;
  }

  function prepare(element) {
    bindings.get(element)?.abort();
    const controller = new AbortController();
    bindings.set(element, controller);
    return controller.signal;
  }

  function paut(element) {
    const signal = prepare(element);
    const prefix = `bbe-paut-${++sequence}`;
    const regions = {
      head: { title: 'Rail head', text: 'The running surface and upper rail section carry wheel contact. A phased-array view helps an operator examine indications in and around this part of a rail weld.', selector: 'HEAD' },
      web: { title: 'Rail web', text: 'The web connects the rail head and base. Inspection from different angles helps assess this narrower section and the associated weld region.', selector: 'WEB' },
      foot: { title: 'Base flange', text: 'The base flange spreads support beneath the rail. Suitable probe arrangements and inspection settings help examine this region, subject to the applicable procedure.', selector: 'BASE FLANGE' }
    };
    const controls = `<div class="td-button-group" role="group" aria-label="Select a rail region"><button type="button" data-td-region="head" aria-pressed="true">${icon}Rail head</button><button type="button" data-td-region="web" aria-pressed="false">${icon}Web</button><button type="button" data-td-region="foot" aria-pressed="false">${icon}Base flange</button></div>`;
    const svg = `<div class="td-stage td-paut-stage"><svg viewBox="0 0 800 480" role="img" aria-labelledby="${prefix}-title ${prefix}-desc"><title id="${prefix}-title">Phased-array inspection of a rail cross-section</title><desc id="${prefix}-desc">Conceptual illustration of multiple ultrasonic directions through the rail head, web and base flange. Select a region using the buttons below.</desc>${grid(prefix)}<g class="td-dimension" fill="none" stroke="#94a5b0" stroke-opacity=".28" stroke-width="1"><path d="M266 108V426M258 108H274M258 426H274M296 448H504M296 440V456M504 440V456"/><path d="M245 267H286M400 80V442" stroke-dasharray="3 8"/></g><path class="td-rail-body" d="M340 108H460Q478 108 478 126V169Q478 190 448 194L425 202V345Q425 365 446 375L497 397Q504 401 504 414V426H296V414Q296 401 303 397L354 375Q375 365 375 345V202L352 194Q322 190 322 169V126Q322 108 340 108Z" fill="url(#${prefix}-steel)" stroke="#a0b8c5" stroke-width="2"/><g class="td-region td-region-head is-active" data-td-part="head"><path d="M340 108H460Q478 108 478 126V169Q478 190 448 194L425 202H375L352 194Q322 190 322 169V126Q322 108 340 108Z"/></g><g class="td-region td-region-web" data-td-part="web"><path d="M375 202H425V345Q425 365 446 375H354Q375 365 375 345Z"/></g><g class="td-region td-region-foot" data-td-part="foot"><path d="M354 375H446L497 397Q504 401 504 414V426H296V414Q296 401 303 397Z"/></g><g class="td-beams" aria-hidden="true"><path d="M400 98 334 172 400 128 466 172Z" fill="url(#${prefix}-beam)"/><path d="M400 98 350 178M400 98 374 190M400 98 400 392M400 98 426 190M400 98 450 178" fill="none" stroke="#9de5f0" stroke-opacity=".45" stroke-width="1.5"/><path class="td-beam-travel" d="M400 98V392" fill="none" stroke="#d1f3f7" stroke-width="2" stroke-dasharray="24 280"/><path class="td-fan-ray" d="M400 98 357 414M400 98 443 414" fill="none" stroke="#9de5f0" stroke-opacity=".22" stroke-width="1.2"/></g><g class="td-probe" aria-hidden="true"><rect x="350" y="65" width="100" height="31" rx="4" fill="#263c48" stroke="#9bb0be" stroke-width="1.2"/><path d="M360 71V90M370 71V90M380 71V90M390 71V90M400 71V90M410 71V90M420 71V90M430 71V90M440 71V90" stroke="#b1dce5" stroke-width="2"/><path d="M367 98H433" stroke="#e26167" stroke-width="3"/></g><g class="td-callout td-callout-head is-active" data-td-callout="head"><path d="M478 155H553L569 143H615"/><circle cx="478" cy="155" r="3"/><text x="578" y="130">RAIL HEAD</text></g><g class="td-callout td-callout-web" data-td-callout="web"><path d="M426 280H553L569 268H615"/><circle cx="426" cy="280" r="3"/><text x="578" y="255">WEB</text></g><g class="td-callout td-callout-foot" data-td-callout="foot"><path d="M504 413H553L569 401H635"/><circle cx="504" cy="413" r="3"/><text x="578" y="388">BASE FLANGE</text></g><text class="td-svg-label td-probe-label" x="400" y="44" text-anchor="middle">PHASED-ARRAY PROBE</text></svg></div>`;
    element.innerHTML = shell('PHASED-ARRAY TESTING', 'Explore the rail profile.', 'Select the head, web or base flange to understand the inspection focus.', svg, controls);
    const root = element.querySelector('.technical-diagram');
    function select(key) {
      if (!regions[key]) return;
      root.querySelectorAll('[data-td-region]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tdRegion === key)));
      root.querySelectorAll('[data-td-part]').forEach(part => part.classList.toggle('is-active', part.dataset.tdPart === key));
      root.querySelectorAll('[data-td-callout]').forEach(part => part.classList.toggle('is-active', part.dataset.tdCallout === key));
      root.querySelector('.td-explanation').innerHTML = `<h4>${regions[key].title}</h4><p>${regions[key].text}</p>`;
      root.dataset.region = key;
    }
    root.addEventListener('click', event => { const button = event.target.closest('[data-td-region]'); if (button && root.contains(button)) select(button.dataset.tdRegion); }, { signal });
    select('head');
  }

  function usfd(element) {
    const signal = prepare(element);
    const prefix = `bbe-usfd-${++sequence}`;
    const a = `<div class="td-scan-view" data-td-scan-view="a"><svg viewBox="0 0 800 440" role="img" aria-labelledby="${prefix}-a-title ${prefix}-a-desc"><title id="${prefix}-a-title">Conceptual ultrasonic A-scan</title><desc id="${prefix}-a-desc">An illustrative echo trace, showing how signal amplitude can be viewed against time of flight. This is not a measured result or diagnostic threshold.</desc>${grid(prefix + '-a')}<path d="M90 62V343H732" fill="none" stroke="#8da2ae" stroke-width="1.4"/><g stroke="#9ab4c4" stroke-opacity=".15" stroke-dasharray="3 7"><path d="M90 122H732M90 194H732M90 267H732"/><path d="M208 62V343M338 62V343M468 62V343M598 62V343M728 62V343"/></g><path class="td-wave-glow" d="M90 320H111L116 313 122 324 129 315 135 320H157L164 290 170 103 176 313 183 330 189 316 196 320H344L351 316 357 324 363 309 369 321H426L434 283 441 202 448 310 454 325 461 318 468 320H604L611 309 618 133 624 308 630 329 638 314 645 320H732"/><path class="td-wave" d="M90 320H111L116 313 122 324 129 315 135 320H157L164 290 170 103 176 313 183 330 189 316 196 320H344L351 316 357 324 363 309 369 321H426L434 283 441 202 448 310 454 325 461 318 468 320H604L611 309 618 133 624 308 630 329 638 314 645 320H732"/><path class="td-scan-cursor" d="M90 62V343" stroke="#e35b61" stroke-width="1.2" stroke-dasharray="5 6"/><g class="td-svg-label"><text x="98" y="42">ECHO TRACE</text><text x="408" y="390" text-anchor="middle">TIME OF FLIGHT</text><text transform="translate(40 206) rotate(-90)" text-anchor="middle">RELATIVE AMPLITUDE</text></g><g class="td-echo-label"><path d="M441 196V149H490"/><text x="499" y="154">ECHO INDICATION</text></g></svg></div>`;
    const b = `<div class="td-scan-view" data-td-scan-view="b" hidden><svg viewBox="0 0 800 440" role="img" aria-labelledby="${prefix}-b-title ${prefix}-b-desc"><title id="${prefix}-b-title">Conceptual ultrasonic B-scan</title><desc id="${prefix}-b-desc">A longitudinal view maps illustrative indications along the inspection path. Positions, colours and sizes are conceptual, not real rail inspection data.</desc>${grid(prefix + '-b')}<g fill="none"><path d="M90 62V343H732" stroke="#8da2ae" stroke-width="1.4"/><path d="M90 112H732M90 203H732M90 294H732" stroke="#98b7c8" stroke-opacity=".17" stroke-dasharray="3 7"/><path d="M90 100H732M90 315H732" stroke="#b2c9d5" stroke-opacity=".55" stroke-width="2"/></g><rect x="90" y="100" width="642" height="215" fill="url(#${prefix}-b-steel)" opacity=".5"/><g class="td-map-indications"><path d="M178 135H188V145H178ZM188 145H198V155H188ZM198 155H208V165H198Z" fill="#83cad5"/><path d="M341 242H351V252H341ZM351 234H361V244H351ZM361 227H371V237H361ZM371 220H381V230H371Z" fill="#e76a71"/><path d="M558 158H568V168H558ZM568 168H578V178H568ZM578 178H588V188H578ZM588 188H598V198H588Z" fill="#83cad5"/></g><path class="td-scan-cursor" d="M90 62V343" stroke="#bde9ef" stroke-width="1.2" stroke-dasharray="5 6"/><g class="td-svg-label"><text x="98" y="42">LONGITUDINAL MAPPING</text><text x="408" y="390" text-anchor="middle">POSITION ALONG INSPECTION PATH</text><text transform="translate(40 206) rotate(-90)" text-anchor="middle">RELATIVE DEPTH</text></g><g class="td-echo-label"><path d="M380 220 426 180H462"/><text x="473" y="185">MAPPED INDICATION</text></g></svg></div>`;
    const controls = `<div class="td-button-group" role="group" aria-label="Select an ultrasonic signal view"><button type="button" data-td-scan="a" aria-pressed="true">${icon}A-scan</button><button type="button" data-td-scan="b" aria-pressed="false">${icon}B-scan</button></div>`;
    element.innerHTML = shell('ULTRASONIC FLAW DETECTION', 'Two views. Different insight.', 'Explore how ultrasonic signals can be presented for an operator’s review.', `<div class="td-stage td-usfd-stage">${a}${b}</div>`, controls);
    const root = element.querySelector('.technical-diagram');
    const text = { a: ['A-scan · signal view', 'An A-scan presents echo amplitude against time of flight. An operator interprets the signal in the context of probe position, calibration and the applicable inspection procedure.'], b: ['B-scan · mapped view', 'A B-scan assembles signals along an inspection path into a longitudinal view. It helps an operator relate indications to their position rather than viewing a single trace in isolation.'] };
    function select(key) {
      if (!text[key]) return;
      root.querySelectorAll('[data-td-scan]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tdScan === key)));
      root.querySelectorAll('[data-td-scan-view]').forEach(view => { view.hidden = view.dataset.tdScanView !== key; });
      root.querySelector('.td-explanation').innerHTML = `<h4>${text[key][0]}</h4><p>${text[key][1]}</p>`;
    }
    root.addEventListener('click', event => { const button = event.target.closest('[data-td-scan]'); if (button && root.contains(button)) select(button.dataset.tdScan); }, { signal });
    select('a');
  }

  function restoration(element) {
    const signal = prepare(element);
    const prefix = `bbe-restore-${++sequence}`;
    const stages = {
      assess: ['Assess', 'Understand the asset', 'Review the crossing or rail condition and define the engineering requirement. The asset, defect type and site context determine the scope of discussion.'],
      plan: ['Plan', 'Define the scope', 'Agree the intended restoration scope, technical requirements and documentation. Work is governed by the applicable procedures and project requirements.'],
      restore: ['Restore', 'Apply the restoration capability', 'Robotic welding technology supports controlled material restoration of suitable track components. This is a capability overview, not an operating sequence.'],
      review: ['Review', 'Review and document', 'Assess the completed work against the agreed requirements and record the outcome through the relevant inspection and project documentation.']
    };
    const controls = `<div class="td-button-group td-stage-buttons" role="group" aria-label="Explore restoration project stages">${Object.entries(stages).map(([key,value],i)=>`<button type="button" data-td-step="${key}" aria-pressed="${i===0}">${icon}${value[0]}</button>`).join('')}</div>`;
    const svg = `<div class="td-stage td-restoration-stage"><svg viewBox="0 0 800 430" role="img" aria-labelledby="${prefix}-title ${prefix}-desc"><title id="${prefix}-title">Conceptual crossing restoration overview</title><desc id="${prefix}-desc">Stylised railway crossing with an active review region. The selectable stages describe the project lifecycle, not operating instructions.</desc>${grid(prefix)}<g class="td-sleepers" stroke="#5a6e78" stroke-width="13" stroke-linecap="square" opacity=".5"><path d="M105 320 283 380M167 277 345 337M229 234 407 294M291 191 469 251M353 148 531 208M415 105 593 165M477 62 655 122"/><path d="M176 91 154 247M254 119 232 275M332 147 310 303M410 175 388 331M488 203 466 359M566 231 544 387"/></g><g class="td-rail-shadow" fill="none" stroke="#050b0e" stroke-width="17" stroke-linecap="round"><path d="M91 343 579 44M165 368 653 69M91 149 631 345M118 80 658 276"/></g><g class="td-crossing-rails" fill="none" stroke="#7e959f" stroke-width="10" stroke-linecap="round"><path d="M91 335 579 36M165 360 653 61M91 141 631 337M118 72 658 268"/></g><g fill="none" stroke="#c1d0d7" stroke-width="2" stroke-linecap="round" opacity=".7"><path d="M91 331 579 32M165 356 653 57M91 137 631 333M118 68 658 264"/></g><g class="td-crossing-focus" aria-hidden="true"><ellipse cx="378" cy="202" rx="98" ry="65" fill="#d9485012" stroke="#de646b" stroke-width="1" stroke-dasharray="4 7"/><ellipse class="td-restoration-pulse" cx="378" cy="202" rx="62" ry="41" fill="none" stroke="#e16a70" stroke-width="1.5"/><path d="M339 226 420 177" stroke="#e48286" stroke-width="11" stroke-linecap="round"/><path d="M339 224 420 175" stroke="#ffe0e1" stroke-width="2" stroke-linecap="round"/></g><g class="td-context-line" fill="none" stroke="#9caeb8" stroke-width="1"><path d="M466 185 539 157H683"/><circle cx="466" cy="185" r="3" fill="#9caeb8"/></g><text class="td-svg-label" x="551" y="144" data-td-stage-label>ASSET CONDITION</text><g class="td-assess-marker" aria-hidden="true"><path d="M273 132V114H291M466 114H484V132M273 268V286H291M466 286H484V268" fill="none" stroke="#8fd4de" stroke-width="2"/></g><g class="td-restore-marker" aria-hidden="true"><path d="M376 160V105H416V83" fill="none" stroke="#bac9d1" stroke-width="5" stroke-linejoin="round"/><path d="M376 160 383 177" stroke="#e3676e" stroke-width="4"/><circle class="td-weld-glow" cx="383" cy="180" r="6" fill="#fff0e7"/><path d="M375 175 367 170M390 175 398 169M383 188V196" fill="none" stroke="#f6a194" stroke-width="1.5"/></g><g class="td-review-marker" aria-hidden="true"><rect x="306" y="122" width="145" height="158" rx="3" fill="#13242ce8" stroke="#9db8c4"/><path d="M332 155H426M332 172H409M332 188H420M332 204H398" stroke="#9db8c4" stroke-width="2"/><path d="M350 240 367 254 404 225" fill="none" stroke="#89d7c7" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></svg></div>`;
    element.innerHTML = shell('ROBOTIC RECONDITIONING', 'From requirement to review.', 'Explore the broad stages of an engineering restoration project.', svg, controls, 'Concept overview — not an operating procedure');
    const root = element.querySelector('.technical-diagram');
    const labels = { assess:'ASSET CONDITION', plan:'AGREED SCOPE', restore:'RESTORATION ZONE', review:'DOCUMENTED REVIEW' };
    function select(key) {
      if (!stages[key]) return;
      root.dataset.step = key;
      root.querySelectorAll('[data-td-step]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tdStep === key)));
      root.querySelector('[data-td-stage-label]').textContent = labels[key];
      root.querySelector('.td-explanation').innerHTML = `<h4>${stages[key][1]}</h4><p>${stages[key][2]}</p>`;
    }
    root.addEventListener('click', event => { const button = event.target.closest('[data-td-step]'); if (button && root.contains(button)) select(button.dataset.tdStep); }, { signal });
    select('assess');
  }

  function init() {
    const parts = [['pautDiagram', paut], ['usfdDiagram', usfd], ['restorationDiagram', restoration]];
    parts.forEach(([id, render]) => { const element = document.getElementById(id); if (element) render(element); });
  }

  window.BBELDiagrams = { init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once:true });
  else init();
})();
