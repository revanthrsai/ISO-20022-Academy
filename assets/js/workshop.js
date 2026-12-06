// =============================================================================
// WORKSHOP · THE HANDS-ON HALF
// -----------------------------------------------------------------------------
// The Library teaches by explanation. This teaches by consequence: you are given
// a situation with a definite right answer, you work, and you are graded — by
// the same rules engine the Playground validator uses, so a workshop can never
// disagree with a tool the learner already trusts.
//
// State machine per workshop:  brief → work → verdict → (retry | debrief)
//
// Grading is two-sided, which matters more than it sounds:
//   1. the message must pass every validation rule, AND
//   2. the business facts must survive (integrity assertions)
// Without (2) the winning move is to delete whatever the validator complains
// about — which is exactly the instinct a payments engineer must not learn.
//
// Data lives in workshops.data.js. This file owns state, rendering, and grading.
// =============================================================================

const Workshop = (function () {

    // Which validator rule name signals which planted defect. Binding lives here,
    // not in the data file — it couples two module implementations.
    const RULE_TO_DEFECT = {
        'Bad BIC': 'bic',
        'Bad IBAN': 'iban',
        'Count mismatch': 'count',
        'Overlong field': 'length',
        'Missing required element': 'missing',
        'Amount problem': 'amount',
        'Bad currency code': 'currency',
        'Reference problem': 'reference',
        'Date problem': 'date'
    };

    let mountId = 'ws-root';
    let current = null;      // active workshop id
    let hintsUsed = 0;       // how many distinct hints have been spent
    let hinted = [];         // defect ids already hinted — a hint is never repeated
    let attempts = 0;
    let solved = false;

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function root() { return document.getElementById(mountId); }

    // Guarded: not every environment implements scrollIntoView, and a missing
    // scroll should never take the workshop down with it.
    function nudgeInto(el) {
        if (el && typeof el.scrollIntoView === 'function') {
            el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    // Paragraph-split plain text that uses \n\n as a break.
    function paras(text, cls) {
        return String(text || '').split(/\n\n+/)
            .map(p => `<p class="${cls || ''}">${esc(p)}</p>`).join('');
    }

    // -------------------------------------------------------------------------
    // LANDING
    // -------------------------------------------------------------------------
    function cardHtml(w) {
        const locked = !w.ready;
        return `
        <${locked ? 'article' : 'a'} class="ws-card${locked ? ' is-locked' : ''}"
                 ${locked ? '' : `href="/workshop/${w.id}/"
                 onclick="if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) openWorkshop('${w.id}', event)"`}>
            <div class="ws-card-top">
                <span class="ws-card-n">${esc(w.n)}</span>
                <span class="ws-card-kicker">${esc(w.kicker)}</span>
                ${locked ? '<span class="ws-card-soon">in build</span>' : ''}
            </div>
            <h3 class="ws-card-title">${esc(w.title)}</h3>
            <p class="ws-card-blurb">${esc(w.blurb)}</p>
            <div class="ws-card-skills">
                ${w.skills.map(s => `<span class="ws-skill">${esc(s)}</span>`).join('')}
            </div>
            <div class="ws-card-foot">
                <span class="ws-card-meta">${esc(w.difficulty)} &middot; ~${w.minutes} min</span>
                ${locked ? '<span class="ws-card-cta is-off">Coming soon</span>'
                         : '<span class="ws-card-cta">Start the workshop &rarr;</span>'}
            </div>
        </${locked ? 'article' : 'a'}>`;
    }

    function showLanding() {
        const el = root();
        if (!el || !window.WORKSHOPS) return;
        current = null;
        el.innerHTML = `
        <header class="ws-hero">
            <h2 class="ws-hero-title">Practice one payment at a time</h2>
            <p class="ws-hero-sub">Start with a five-minute exercise. Each decision comes with feedback.</p>
        </header>
        <section aria-labelledby="ws-beginner-title">
            <h3 id="ws-beginner-title">Start here</h3>
            <div class="ws-grid">${WORKSHOPS.LIST.filter(w => w.difficulty === 'Beginner').map(cardHtml).join('')}</div>
        </section>
        <details class="course-browse">
            <summary>Browse longer challenges</summary>
            <div class="ws-grid">${WORKSHOPS.LIST.filter(w => w.difficulty !== 'Beginner').map(cardHtml).join('')}</div>
        </details>`;
        if (window.Motion) Motion.scan(el);
    }

    // -------------------------------------------------------------------------
    // GRADING — validator rules + integrity assertions
    // -------------------------------------------------------------------------
    function gradeText(def, txt) {
        const out = {
            parseError: null,
            errors: [],
            warnings: [],
            integrityFails: [],
            remainingDefects: [],
            pass: false
        };

        if (!window.SchemaValidator || !SchemaValidator.validate) {
            out.parseError = 'The validation engine did not load — reload the page and try again.';
            return out;
        }

        const res = SchemaValidator.validate(txt);
        if (res.parseError) { out.parseError = res.parseError; return out; }

        out.errors = res.findings.filter(f => f.sev === 'error');
        out.warnings = res.findings.filter(f => f.sev === 'warn');

        // Which of the planted defects are still detectable?
        const stillBroken = new Set();
        out.errors.forEach(f => {
            const d = RULE_TO_DEFECT[f.rule];
            if (d) stillBroken.add(d);
        });
        out.remainingDefects = (def.defects || [])
            .filter(d => stillBroken.has(d.id))
            .map(d => d.id);

        // Integrity — did the meaning of the payment survive the repair?
        let doc = null;
        try { doc = new DOMParser().parseFromString(txt, 'application/xml'); } catch (e) { doc = null; }
        if (doc && !doc.querySelector('parsererror')) {
            (def.integrity || []).forEach(function (rule) {
                let ok = false;
                try { ok = !!rule.test(doc, txt); } catch (e) { ok = false; }
                if (!ok) out.integrityFails.push(rule.msg);
            });
        }

        out.pass = out.errors.length === 0 && out.integrityFails.length === 0;
        return out;
    }

    // =========================================================================
    // MAPPING WORKSHOPS (kind: 'map')
    // -------------------------------------------------------------------------
    // Two columns of fields and a set of links drawn between them. Connecting is
    // supported two ways on purpose: drag from one side to the other, or tap a
    // source then tap a target. The tap path is not a fallback afterthought —
    // it is the only thing that works on a touch screen, and it is also what
    // keyboard users get via focus + Enter.
    // =========================================================================
    let links = [];      // [{ s: sourceId, t: targetId }]
    let armed = null;    // sourceId currently waiting for a target (tap mode)
    let dragging = null; // { s, x, y } while a drag is in flight

    function linkKey(s, t) { return s + '>' + t; }
    function hasLink(s, t) { return links.some(l => l.s === s && l.t === t); }

    function addLink(s, t) {
        if (!s || !t) return;
        // A target holds one value, so a second link into it replaces the first.
        links = links.filter(l => l.t !== t);
        if (!hasLink(s, t)) links.push({ s: s, t: t });
        armed = null;
        renderLinks();
        syncMapUi();
    }
    function removeLink(s, t) {
        links = links.filter(l => !(l.s === s && l.t === t));
        renderLinks();
        syncMapUi();
    }

    function mapEls() {
        return {
            wrap: document.getElementById('wsm-wrap'),
            svg: document.getElementById('wsm-svg')
        };
    }

    // Draw one bezier per link, plus the in-flight drag line. Recomputed from
    // live geometry so it survives resize, reflow and font loading.
    function renderLinks() {
        const { wrap, svg } = mapEls();
        if (!wrap || !svg) return;

        const wr = wrap.getBoundingClientRect();
        svg.setAttribute('viewBox', `0 0 ${wr.width} ${wr.height}`);
        svg.setAttribute('width', wr.width);
        svg.setAttribute('height', wr.height);

        const path = (x1, y1, x2, y2) => {
            const dx = Math.max(40, Math.abs(x2 - x1) * 0.45);
            return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
        };

        let out = '';
        links.forEach(l => {
            const a = document.querySelector(`[data-src="${l.s}"]`);
            const b = document.querySelector(`[data-tgt="${l.t}"]`);
            if (!a || !b) return;
            const ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();
            const x1 = ar.right - wr.left, y1 = ar.top + ar.height / 2 - wr.top;
            const x2 = br.left - wr.left, y2 = br.top + br.height / 2 - wr.top;
            const d = path(x1, y1, x2, y2);
            // A 2px stroke is almost impossible to click. Lay an invisible fat
            // stroke underneath purely as a hit target.
            out += `<path class="wsm-hit" d="${d}" data-s="${l.s}" data-t="${l.t}">`
                 + `<title>Click to remove this link</title></path>`
                 + `<path class="wsm-link" d="${d}" data-s="${l.s}" data-t="${l.t}"></path>`;
        });

        if (dragging) {
            const a = document.querySelector(`[data-src="${dragging.s}"]`);
            if (a) {
                const ar = a.getBoundingClientRect();
                const x1 = ar.right - wr.left, y1 = ar.top + ar.height / 2 - wr.top;
                out += `<path class="wsm-link is-live" d="${path(x1, y1, dragging.x - wr.left, dragging.y - wr.top)}"/>`;
            }
        }
        svg.innerHTML = out;
    }

    // Reflect link state onto the rows: connected, armed, and the link count.
    function syncMapUi() {
        const def = WORKSHOPS.DEFS[current];
        document.querySelectorAll('[data-src]').forEach(el => {
            const id = el.getAttribute('data-src');
            const n = links.filter(l => l.s === id).length;
            el.classList.toggle('is-linked', n > 0);
            el.classList.toggle('is-armed', armed === id);
            const c = el.querySelector('.wsm-count');
            if (c) { c.textContent = n > 1 ? String(n) : ''; c.hidden = n < 2; }
        });
        document.querySelectorAll('[data-tgt]').forEach(el => {
            const id = el.getAttribute('data-tgt');
            el.classList.toggle('is-linked', links.some(l => l.t === id));
            el.classList.toggle('is-open', armed !== null);
        });
        const chip = document.getElementById('ws-progress');
        if (chip && def) {
            const need = Object.values(def.answer).reduce((a, b) => a + b.length, 0);
            chip.textContent = `${links.length} of ${need} links drawn`;
        }
    }

    function bindMap() {
        const { wrap } = mapEls();
        if (!wrap) return;

        // --- tap to connect ---
        wrap.addEventListener('click', function (e) {
            // --- undo, in three places, because one is never enough ---
            const clearS = e.target.closest('[data-clear-src]');
            if (clearS) {
                const id = clearS.getAttribute('data-clear-src');
                links = links.filter(l => l.s !== id);
                armed = null; renderLinks(); syncMapUi();
                return;
            }
            const clearT = e.target.closest('[data-clear-tgt]');
            if (clearT) {
                const id = clearT.getAttribute('data-clear-tgt');
                links = links.filter(l => l.t !== id);
                armed = null; renderLinks(); syncMapUi();
                return;
            }
            const cut = e.target.closest('.wsm-hit, .wsm-link');
            if (cut) { removeLink(cut.getAttribute('data-s'), cut.getAttribute('data-t')); return; }

            const src = e.target.closest('[data-src]');
            const tgt = e.target.closest('[data-tgt]');
            // Clicking a target that already holds a link clears it — the most
            // obvious "undo" gesture, and the one people try first.
            if (tgt && !armed && links.some(l => l.t === tgt.getAttribute('data-tgt'))) {
                links = links.filter(l => l.t !== tgt.getAttribute('data-tgt'));
                renderLinks(); syncMapUi();
                return;
            }
            if (src) {
                const id = src.getAttribute('data-src');
                armed = (armed === id) ? null : id;
                renderLinks(); syncMapUi();
                return;
            }
            if (tgt && armed) { addLink(armed, tgt.getAttribute('data-tgt')); return; }
            armed = null; renderLinks(); syncMapUi();
        });

        // Escape disarms; keyboard users get the same connect gesture via Enter.
        wrap.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { armed = null; renderLinks(); syncMapUi(); return; }
            if (e.key !== 'Enter' && e.key !== ' ') return;
            const row = e.target.closest('[data-src],[data-tgt]');
            if (!row) return;
            e.preventDefault();
            row.click();
        });

        // --- drag to connect ---
        wrap.addEventListener('mousedown', function (e) {
            const src = e.target.closest('[data-src]');
            if (!src) return;
            dragging = { s: src.getAttribute('data-src'), x: e.clientX, y: e.clientY };
            e.preventDefault();
        });
        document.addEventListener('mousemove', function (e) {
            if (!dragging) return;
            dragging.x = e.clientX; dragging.y = e.clientY;
            renderLinks();
        });
        document.addEventListener('mouseup', function (e) {
            if (!dragging) return;
            const over = document.elementFromPoint(e.clientX, e.clientY);
            const tgt = over && over.closest && over.closest('[data-tgt]');
            const s = dragging.s;
            dragging = null;
            // A drag that lands on a target links; one that goes nowhere leaves
            // the source armed, so the click handler can finish the job.
            if (tgt) addLink(s, tgt.getAttribute('data-tgt'));
            else { renderLinks(); syncMapUi(); }
        });

        window.addEventListener('resize', renderLinks);
        // The board is sized to fit, but on a short viewport the scroll valve
        // opens — redraw so the curves stay pinned to their rows.
        const scroller = wrap.closest('.wsm-scroll');
        if (scroller) scroller.addEventListener('scroll', renderLinks, { passive: true });
    }

    // Rows are divs, not buttons, so each can hold its own nested "clear" button
    // — nesting a <button> inside a <button> is invalid and browsers drop it.
    function mapRowsHtml(def) {
        const src = def.source.fields.map(f => `
            <div class="wsm-row wsm-src" data-src="${f.id}" role="button" tabindex="0">
                <span class="wsm-tag">${esc(f.tag)}</span>
                <span class="wsm-body">
                    <span class="wsm-name">${esc(f.name)}</span>
                    <span class="wsm-val">${esc(f.value)}</span>
                </span>
                <span class="wsm-count" hidden></span>
                <button class="wsm-clear" type="button" data-clear-src="${f.id}"
                        title="Remove this field's links" aria-label="Remove links">&times;</button>
                <span class="wsm-port wsm-port-r" aria-hidden="true"></span>
            </div>`).join('');

        const tgt = def.target.fields.map(f => `
            <div class="wsm-row wsm-tgt${f.id === 'none' ? ' is-none' : ''}" data-tgt="${f.id}" role="button" tabindex="0">
                <span class="wsm-port wsm-port-l" aria-hidden="true"></span>
                <span class="wsm-body">
                    <span class="wsm-path">${esc(f.path)}</span>
                    <span class="wsm-note">${esc(f.note)}</span>
                </span>
                <button class="wsm-clear" type="button" data-clear-tgt="${f.id}"
                        title="Remove this link" aria-label="Remove link">&times;</button>
            </div>`).join('');

        return `
        <div class="wsm-wrap" id="wsm-wrap">
            <svg class="wsm-svg" id="wsm-svg" xmlns="http://www.w3.org/2000/svg"></svg>
            <div class="wsm-col">
                <div class="wsm-col-head">${esc(def.source.label)}</div>
                ${src}
            </div>
            <div class="wsm-col">
                <div class="wsm-col-head">${esc(def.target.label)}</div>
                ${tgt}
            </div>
        </div>`;
    }

    // =========================================================================
    // DECISION WORKSHOPS (kind: 'decide')
    // -------------------------------------------------------------------------
    // A triage flow. Steps reveal one at a time because that is how the decision
    // really works — the first call determines every call after it. A wrong
    // answer is never just "wrong": each one carries the reason it is tempting
    // and the reason it fails, which is where the teaching actually happens.
    //
    // Reason-code steps pull their options from CODESETS, so the workshop and
    // the Dictionary can never drift apart.
    // =========================================================================
    let stepAt = 0;      // index of the step currently being answered
    let stepTries = {};  // stepId -> how many wrong answers so far

    function codeOptions(step) {
        const set = (window.CODESETS && CODESETS.SETS || []).find(s => s.id === step.set);
        if (!set) return [];
        const short = step.shortlist || [];
        return set.codes
            .filter(c => !short.length || short.indexOf(c.code) !== -1)
            .map(c => ({ id: c.code, label: c.code, sub: c.name + ' — ' + c.desc }));
    }

    function stepOptions(step) {
        return step.type === 'code' ? codeOptions(step) : (step.options || []);
    }

    function stepCardHtml(def, step, i) {
        const done = i < stepAt;
        const active = i === stepAt;
        if (i > stepAt) return '';   // not revealed yet

        if (done) {
            const opt = stepOptions(step).find(o => o.id === step.answer);
            return `
            <div class="wsd-step is-done">
                <div class="wsd-step-head">
                    <span class="wsd-step-n is-ok">&#10003;</span>
                    <span class="wsd-step-q">${esc(step.q)}</span>
                    <span class="wsd-step-ans">${esc(opt ? opt.label : step.answer)}</span>
                </div>
                <p class="wsd-why">${esc(step.why)}</p>
            </div>`;
        }

        const opts = stepOptions(step).map(o => `
            <button class="wsd-opt${step.type === 'code' ? ' wsd-opt-code' : ''}" type="button"
                    onclick="Workshop.answer('${esc(o.id)}')">
                <span class="wsd-opt-label">${esc(o.label)}</span>
                <span class="wsd-opt-sub">${esc(o.sub || '')}</span>
            </button>`).join('');

        return `
        <div class="wsd-step is-active">
            <div class="wsd-step-head">
                <span class="wsd-step-n">${i + 1}</span>
                <span class="wsd-step-q">${esc(step.q)}</span>
            </div>
            ${step.type === 'code'
                ? '<p class="wsd-hintline">These are reason codes from the real ISO 20022 set — the same ones in the Dictionary.</p>' : ''}
            <div class="wsd-opts">${opts}</div>
            <div class="wsd-feedback" id="wsd-feedback"></div>
        </div>`;
    }

    function renderDecide(def) {
        const el = root();
        const body = def.steps.map((s, i) => stepCardHtml(def, s, i)).join('');
        const finished = stepAt >= def.steps.length;

        el.querySelector('#wsd-flow').innerHTML = body + (finished ? decidePassHtml(def) : '');
        const chip = document.getElementById('ws-progress');
        if (chip) {
            chip.textContent = finished
                ? 'Workshop complete'
                : `decision ${stepAt + 1} of ${def.steps.length}`;
        }
        const flow = el.querySelector('#wsd-flow');
        if (flow) {
            const active = flow.querySelector('.wsd-step.is-active, .ws-v-pass');
            if (active && stepAt > 0) nudgeInto(active);
        }
    }

    // Answer the current step.
    function answer(choice) {
        const def = WORKSHOPS.DEFS[current];
        if (!def || def.kind !== 'decide') return;
        const step = def.steps[stepAt];
        if (!step) return;

        if (choice === step.answer) {
            stepAt++;
            if (stepAt >= def.steps.length) solved = true;
            renderDecide(def);
            return;
        }

        stepTries[step.id] = (stepTries[step.id] || 0) + 1;
        attempts++;
        const why = (step.wrong || {})[choice];
        const fb = document.getElementById('wsd-feedback');
        if (fb) {
            fb.innerHTML = `
            <div class="wsd-wrong">
                <span class="wsd-wrong-tag">not this one</span>
                <p>${esc(why || 'That is not it. Read what each option actually claims.')}</p>
            </div>`;
            nudgeInto(fb);
        }
    }

    function decidePassHtml(def) {
        const wrongTotal = Object.values(stepTries).reduce((a, b) => a + b, 0);
        const sub = wrongTotal === 0
            ? `You got all ${def.steps.length} decisions right on the first try.`
            : `You completed all ${def.steps.length} decisions after ${wrongTotal} ${wrongTotal === 1 ? 'retry' : 'retries'}.`;
        const next = (def.next || []).map(x => `
            <li><a href="/library/${x.id}/" onclick="openArticle('${x.id}'); return false;">
                ${esc(lessonTitle(x.id))}</a> <span>${esc(x.why)}</span></li>`).join('');

        return `
        <div class="ws-v ws-v-pass wsd-done">
            <div class="ws-v-head">
                <span class="ws-v-badge">&#10003;</span>
                <div>
                    <div class="ws-v-title">Workshop complete</div>
                    <div class="ws-v-sub">${esc(sub)}</div>
                </div>
            </div>
            <div class="ws-debrief">
                <div class="ws-debrief-label">What you just worked out</div>
                ${paras(def.debrief, 'ws-debrief-p')}
                ${next ? `<div class="ws-debrief-label">Read next</div><ul class="ws-next">${next}</ul>` : ''}
                <div class="ws-again">
                    <button class="ws-mini" onclick="Workshop.reset()">Run it again</button>
                    <button class="ws-mini" onclick="workshopHome(event)">Back to all workshops</button>
                </div>
            </div>
        </div>`;
    }

    function openDecide(def) {
        const el = root();
        el.innerHTML = `
        <div class="ws-ide ws-ide-decide">
            <header class="ws-ide-top">
                <button class="ws-back" onclick="workshopHome(event)">&larr; All workshops</button>
                <div class="ws-ide-id">
                    <span class="ws-ide-kicker">${esc(def.kicker)}</span>
                    <h2 class="ws-ide-title">${esc(def.title)}</h2>
                </div>
                <span class="ws-ide-progress" id="ws-progress">decision 1 of ${def.steps.length}</span>
            </header>

            <div class="ws-ide-body">
                <section class="ws-pane ws-pane-brief">
                    <div class="ws-pane-bar"><span class="ws-pane-name">Brief</span></div>
                    <div class="ws-pane-scroll">
                        <div class="ws-brief-label">The situation</div>
                        ${paras(def.brief, 'ws-brief-p')}
                        <div class="ws-given-label">What you know</div>
                        <ul class="ws-given-list">
                            ${def.given.map(g => `<li>${esc(g)}</li>`).join('')}
                        </ul>
                        <div class="ws-task">
                            <div class="ws-task-label">Your job</div>
                            <p>${esc(def.task)}</p>
                        </div>
                    </div>
                </section>

                <section class="ws-pane ws-pane-work">
                    <div class="ws-pane-bar">
                        <span class="ws-pane-name">triage</span>
                        <button class="ws-mini" onclick="Workshop.reset()">start over</button>
                    </div>
                    <div class="ws-pane-scroll" id="wsd-flow"></div>
                </section>
            </div>
        </div>`;

        renderDecide(def);
    }

    // -------------------------------------------------------------------------
    // WORKSHOP VIEW
    // -------------------------------------------------------------------------
    function open(id) {
        const el = root();
        if (!el || !window.WORKSHOPS) return;
        const def = WORKSHOPS.DEFS[id];
        if (!def) { showLanding(); return; }

        current = id;
        hintsUsed = 0;
        hinted = [];
        attempts = 0;
        solved = false;
        links = [];
        armed = null;
        dragging = null;
        stepAt = 0;
        stepTries = {};

        if (def.kind === 'map') { openMap(def); return; }
        if (def.kind === 'decide') { openDecide(def); return; }
        if (def.kind === 'ach-repair') { AchTools.mountRepair(el); return; }

        // Three-pane workspace: brief on the left, editor top-right, results
        // bottom-right. The brief stays visible while you work — a workshop where
        // you have to scroll away from the task to edit is a workshop people quit.
        el.innerHTML = `
        <div class="ws-ide">
            <header class="ws-ide-top">
                <button class="ws-back" onclick="workshopHome(event)">&larr; All workshops</button>
                <div class="ws-ide-id">
                    <span class="ws-ide-kicker">${esc(def.kicker)}</span>
                    <h2 class="ws-ide-title">${esc(def.title)}</h2>
                </div>
                <span class="ws-ide-progress" id="ws-progress">
                    ${def.defectCount} defect${def.defectCount === 1 ? '' : 's'} &middot; none cleared
                </span>
            </header>

            <div class="ws-ide-body">
                <!-- LEFT · the brief -->
                <section class="ws-pane ws-pane-brief">
                    <div class="ws-pane-bar"><span class="ws-pane-name">Brief</span></div>
                    <div class="ws-pane-scroll">
                        <div class="ws-brief-label">The situation</div>
                        ${paras(def.brief, 'ws-brief-p')}

                        <div class="ws-given-label">What you know</div>
                        <ul class="ws-given-list">
                            ${def.given.map(g => `<li>${esc(g)}</li>`).join('')}
                        </ul>

                        <div class="ws-task">
                            <div class="ws-task-label">Your job</div>
                            <p>${esc(def.task)}</p>
                        </div>
                    </div>
                </section>

                <!-- RIGHT · editor over results -->
                <section class="ws-pane ws-pane-work">
                    <div class="ws-pane-bar">
                        <span class="ws-pane-name">message.xml</span>
                        <button class="ws-mini" onclick="Workshop.reset()">reset</button>
                    </div>
                    <textarea id="ws-src" class="ws-src" spellcheck="false" aria-label="Message to fix">${esc(def.start)}</textarea>

                    <div class="ws-out">
                        <div class="ws-out-tabs">
                            <button class="ws-tab is-on" id="ws-tab-result"
                                    onclick="Workshop.pane('result')">Result</button>
                            <button class="ws-tab" id="ws-tab-hints"
                                    onclick="Workshop.pane('hints')">Hints<span class="ws-tab-n" id="ws-hint-n" hidden>0</span></button>
                            <div class="ws-out-actions">
                                <button class="ws-hint-btn" id="ws-hint-btn" onclick="Workshop.hint()">
                                    Hint <span class="ws-hint-left" id="ws-hint-left">${def.defectCount}</span>
                                </button>
                                <button class="ws-run-btn" onclick="Workshop.check()">Run the checks</button>
                            </div>
                        </div>
                        <div class="ws-out-body" id="ws-out-result">
                            <div class="ws-idle">
                                Repair the message, then run the checks. You're graded by the same
                                rules engine the Playground validator uses &mdash; and the payment
                                still has to mean what it meant when you started.
                            </div>
                        </div>
                        <div class="ws-out-body" id="ws-out-hints" hidden>
                            <div class="ws-idle">
                                No hints yet. See if you can find all ${def.defectCount} without them.
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>`;

        updateHintBtn(def);
    }

    // -------------------------------------------------------------------------
    // CHECK
    // -------------------------------------------------------------------------
    // The mapping variant of the workspace: brief left, board right, results
    // below — same skeleton as the debug workshop so the two feel like one thing.
    function openMap(def) {
        const el = root();
        const need = Object.values(def.answer).reduce((a, b) => a + b.length, 0);

        el.innerHTML = `
        <div class="ws-ide ws-ide-map">
            <header class="ws-ide-top">
                <button class="ws-back" onclick="workshopHome(event)">&larr; All workshops</button>
                <div class="ws-ide-id">
                    <span class="ws-ide-kicker">${esc(def.kicker)}</span>
                    <h2 class="ws-ide-title">${esc(def.title)}</h2>
                </div>
                <span class="ws-ide-progress" id="ws-progress">0 of ${need} links drawn</span>
            </header>

            <div class="ws-ide-body">
                <section class="ws-pane ws-pane-brief">
                    <div class="ws-pane-bar"><span class="ws-pane-name">Brief</span></div>
                    <div class="ws-pane-scroll">
                        <div class="ws-brief-label">The situation</div>
                        ${paras(def.brief, 'ws-brief-p')}
                        <div class="ws-given-label">How it works</div>
                        <ul class="ws-given-list">
                            ${def.given.map(g => `<li>${esc(g)}</li>`).join('')}
                        </ul>
                        <div class="ws-task">
                            <div class="ws-task-label">Your job</div>
                            <p>${esc(def.task)}</p>
                        </div>
                    </div>
                </section>

                <section class="ws-pane ws-pane-work">
                    <!-- Actions live on the board's own bar, so the output panel
                         can stay out of the way until there is something to say. -->
                    <div class="ws-pane-bar">
                        <span class="ws-pane-name">field map</span>
                        <div class="ws-bar-actions">
                            <button class="ws-mini" onclick="Workshop.reset()">clear all</button>
                            <button class="ws-hint-btn" id="ws-hint-btn" onclick="Workshop.hint()">
                                Hint <span class="ws-hint-left" id="ws-hint-left">${def.hints.length}</span>
                            </button>
                            <button class="ws-run-btn" onclick="Workshop.check()">Run the mapping</button>
                        </div>
                    </div>
                    <div class="ws-pane-scroll wsm-scroll">
                        ${mapRowsHtml(def)}
                    </div>

                    <!-- Revealed by Run or Hint; the board owns the height until then. -->
                    <div class="ws-out" id="ws-out" hidden>
                        <div class="ws-out-tabs">
                            <button class="ws-tab is-on" id="ws-tab-result"
                                    onclick="Workshop.pane('result')">Result</button>
                            <button class="ws-tab" id="ws-tab-hints"
                                    onclick="Workshop.pane('hints')">Hints<span class="ws-tab-n" id="ws-hint-n" hidden>0</span></button>
                            <button class="ws-out-x" type="button" aria-label="Hide this panel"
                                    onclick="Workshop.hideOut()">&times;</button>
                        </div>
                        <div class="ws-out-body" id="ws-out-result"></div>
                        <div class="ws-out-body" id="ws-out-hints" hidden></div>
                    </div>
                </section>
            </div>
        </div>`;

        bindMap();
        // Geometry is only correct once layout has settled.
        requestAnimationFrame(function () { renderLinks(); syncMapUi(); });
    }

    // Grade a mapping: every required link present, and nothing extra.
    function checkMap() {
        const def = WORKSHOPS.DEFS[current];
        const out = document.getElementById('ws-out-result');
        if (!def || !out) return;
        attempts++;
        pane('result');

        const want = [];
        Object.keys(def.answer).forEach(s => def.answer[s].forEach(t => want.push(linkKey(s, t))));
        const have = links.map(l => linkKey(l.s, l.t));

        const correct = have.filter(k => want.indexOf(k) !== -1);
        const wrong = have.filter(k => want.indexOf(k) === -1);
        const missing = want.filter(k => have.indexOf(k) === -1);

        const srcName = id => { const f = def.source.fields.find(x => x.id === id); return f ? f.tag : id; };
        const tgtName = id => { const f = def.target.fields.find(x => x.id === id); return f ? f.path : id; };

        if (!wrong.length && !missing.length) {
            solved = true;
            out.innerHTML = mapPassHtml(def);
            out.scrollTop = 0;
            updateHintBtn(def);
            return;
        }

        let body = '';
        if (wrong.length) {
            body += `<div class="ws-findings">` + wrong.map(k => {
                const [s, t] = k.split('>');
                const why = def.traps[k];
                return `<div class="ws-finding">
                    <div class="ws-finding-top">
                        <span class="ws-finding-rule">${esc(srcName(s))} &rarr; ${esc(tgtName(t))}</span>
                        <span class="ws-finding-where">wrong</span>
                    </div>
                    <div class="ws-finding-msg">${why ? esc(why) : 'That is not where this field goes. Read what the element is for, on the right.'}</div>
                </div>`;
            }).join('') + `</div>`;
        }
        if (missing.length) {
            body += `<div class="ws-integrity">
                <div class="ws-integrity-label">Still unmapped</div>
                <ul>${missing.map(k => {
                    const [s] = k.split('>');
                    return `<li>${esc(srcName(s))} &mdash; ${esc((def.source.fields.find(x => x.id === s) || {}).name || '')}</li>`;
                }).filter((v, i, a) => a.indexOf(v) === i).join('')}</ul>
                <p class="ws-note">Remember that a field can feed more than one element.</p>
            </div>`;
        }

        out.innerHTML = block('fail',
            `${correct.length} right, ${wrong.length} wrong, ${missing.length} missing`,
            `Attempt ${attempts}. Fix the wrong ones first — they usually explain the missing ones.`,
            body);
        out.scrollTop = 0;
        updateHintBtn(def);
    }

    function mapPassHtml(def) {
        const usedHints = hintsUsed > 0
            ? `You used ${hintsUsed} hint${hintsUsed === 1 ? '' : 's'} across ${attempts} attempt${attempts === 1 ? '' : 's'}.`
            : `No hints, ${attempts} attempt${attempts === 1 ? '' : 's'}.`;
        const next = (def.next || []).map(x => `
            <li><a href="/library/${x.id}/" onclick="openArticle('${x.id}'); return false;">
                ${esc(lessonTitle(x.id))}</a> <span>${esc(x.why)}</span></li>`).join('');

        return `
        <div class="ws-v ws-v-pass">
            <div class="ws-v-head">
                <span class="ws-v-badge">&#10003;</span>
                <div>
                    <div class="ws-v-title">Every field mapped correctly.</div>
                    <div class="ws-v-sub">${esc(usedHints)}</div>
                </div>
            </div>
            <div class="ws-debrief">
                <div class="ws-debrief-label">What that exercise was really about</div>
                ${paras(def.debrief, 'ws-debrief-p')}
                ${next ? `<div class="ws-debrief-label">Read next</div><ul class="ws-next">${next}</ul>` : ''}
                <div class="ws-again">
                    <button class="ws-mini" onclick="Workshop.reset()">Clear and try again</button>
                    <button class="ws-mini" onclick="workshopHome(event)">Back to all workshops</button>
                </div>
            </div>
        </div>`;
    }

    // Which source fields are not yet correctly mapped — drives map hints.
    function unsolvedSources(def) {
        return Object.keys(def.answer).filter(s => {
            const want = def.answer[s].slice().sort().join(',');
            const have = links.filter(l => l.s === s).map(l => l.t).sort().join(',');
            return want !== have;
        });
    }

    // On mapping workshops the output panel is absent until Run or Hint produces
    // something. Board first; verdict only when there is a verdict.
    function showOut() {
        const o = document.getElementById('ws-out');
        if (o && o.hidden) { o.hidden = false; renderLinks(); }
    }
    function hideOut() {
        const o = document.getElementById('ws-out');
        if (o) { o.hidden = true; renderLinks(); }
    }

    // Switch the bottom pane between the run result and the hint log.
    function pane(which) {
        showOut();
        const isHints = which === 'hints';
        const r = document.getElementById('ws-out-result');
        const h = document.getElementById('ws-out-hints');
        const tr = document.getElementById('ws-tab-result');
        const th = document.getElementById('ws-tab-hints');
        if (!r || !h) return;
        r.hidden = isHints;
        h.hidden = !isHints;
        if (tr) tr.classList.toggle('is-on', !isHints);
        if (th) th.classList.toggle('is-on', isHints);
    }

    function check() {
        const def = WORKSHOPS.DEFS[current];
        if (def && def.kind === 'decide') return;   // each step checks itself
        if (def && def.kind === 'map') { checkMap(); return; }
        const ta = document.getElementById('ws-src');
        const out = document.getElementById('ws-out-result');
        if (!def || !ta || !out) return;
        pane('result');

        attempts++;
        const g = gradeText(def, ta.value);

        // Progress line
        const prog = document.getElementById('ws-progress');
        if (prog) {
            const cleared = def.defectCount - g.remainingDefects.length;
            prog.textContent = g.parseError
                ? 'the message will not parse'
                : `${def.defectCount} defect${def.defectCount === 1 ? '' : 's'} · ${cleared} cleared`;
        }
        // Fixing something can change what is still hintable.
        updateHintBtn(def);

        if (g.parseError) {
            out.innerHTML = block('fail', 'The message will not parse',
                esc(g.parseError),
                '<p class="ws-note">Fix the XML itself first — none of the other checks can run until the document is well-formed. A stray tag or an unclosed element is usually the cause.</p>');
            out.scrollTop = 0;
            return;
        }

        if (g.pass) {
            solved = true;
            out.innerHTML = passHtml(def);
            out.scrollTop = 0;
            return;
        }

        // Still broken — show what, without saying how.
        let body = '';

        if (g.integrityFails.length) {
            body += `<div class="ws-integrity">
                <div class="ws-integrity-label">You changed what the payment means</div>
                <ul>${g.integrityFails.map(m => `<li>${esc(m)}</li>`).join('')}</ul>
                <p class="ws-note">Removing the element the validator complains about makes the error
                go away and the payment wrong. Repair the value instead.</p>
            </div>`;
        }

        if (g.errors.length) {
            body += `<div class="ws-findings">
                ${g.errors.map(f => `
                <div class="ws-finding">
                    <div class="ws-finding-top">
                        <span class="ws-finding-rule">${esc(f.rule)}</span>
                        <span class="ws-finding-where">${esc(f.where)}</span>
                    </div>
                    <div class="ws-finding-msg">${esc(f.msg)}</div>
                </div>`).join('')}
            </div>`;
        }

        const n = g.errors.length + g.integrityFails.length;
        out.innerHTML = block('fail',
            `${n} thing${n === 1 ? '' : 's'} still wrong`,
            `Attempt ${attempts}. Keep going — you don't need the spec for any of these.`,
            body);
        out.scrollTop = 0;
    }

    function block(kind, title, sub, body) {
        return `
        <div class="ws-v ws-v-${kind}">
            <div class="ws-v-head">
                <span class="ws-v-badge">${kind === 'pass' ? '&#10003;' : '!'}</span>
                <div>
                    <div class="ws-v-title">${title}</div>
                    <div class="ws-v-sub">${sub}</div>
                </div>
            </div>
            ${body || ''}
        </div>`;
    }

    function passHtml(def) {
        const usedHints = hintsUsed > 0
            ? `You used ${hintsUsed} hint${hintsUsed === 1 ? '' : 's'} across ${attempts} attempt${attempts === 1 ? '' : 's'}.`
            : `No hints, ${attempts} attempt${attempts === 1 ? '' : 's'}. That's the real thing.`;

        const defects = (def.defects || []).map(d => `
            <div class="ws-solved">
                <div class="ws-solved-top">
                    <span class="ws-solved-label">${esc(d.label)}</span>
                    <span class="ws-solved-where">${esc(d.where)}</span>
                </div>
                <p class="ws-solved-reveal">${esc(d.reveal)}</p>
            </div>`).join('');

        const next = (def.next || []).map(x => `
            <li><a href="/library/${x.id}/" onclick="openArticle('${x.id}'); return false;">
                ${esc(lessonTitle(x.id))}</a> <span>${esc(x.why)}</span></li>`).join('');

        return `
        <div class="ws-v ws-v-pass">
            <div class="ws-v-head">
                <span class="ws-v-badge">&#10003;</span>
                <div>
                    <div class="ws-v-title">Clean. Every check passes.</div>
                    <div class="ws-v-sub">${esc(usedHints)}</div>
                </div>
            </div>
            <div class="ws-debrief">
                <div class="ws-debrief-label">What was actually wrong</div>
                ${defects}
                <div class="ws-debrief-label">Why this one mattered</div>
                ${paras(def.debrief, 'ws-debrief-p')}
                ${next ? `<div class="ws-debrief-label">Read next</div><ul class="ws-next">${next}</ul>` : ''}
                <div class="ws-again">
                    <button class="ws-mini" onclick="Workshop.reset()">Run it again from scratch</button>
                    <button class="ws-mini" onclick="workshopHome(event)">Back to all workshops</button>
                </div>
            </div>
        </div>`;
    }

    function lessonTitle(id) {
        if (typeof getArticle === 'function') {
            const a = getArticle(id);
            if (a && a.title) return a.title;
        }
        return id;
    }

    // -------------------------------------------------------------------------
    // HINTS — escalating, and only for defects still present.
    // -------------------------------------------------------------------------
    function hint() {
        const def = WORKSHOPS.DEFS[current];
        const wrap = document.getElementById('ws-out-hints');
        if (!def || def.kind === 'decide' || !wrap) return;
        pane('hints');

        // Map workshops hint by source field; debug workshops hint by defect.
        // Both obey the same rule: one hint per item, never repeated.
        let remaining;
        if (def.kind === 'map') {
            const open_ = unsolvedSources(def);
            remaining = (def.hints || [])
                .filter(h => open_.indexOf(h.id) !== -1)
                .map(h => ({ id: h.id, hint: h.hint }));
        } else {
            const ta = document.getElementById('ws-src');
            if (!ta) return;
            const g = gradeText(def, ta.value);
            remaining = (def.defects || []).filter(d => g.remainingDefects.indexOf(d.id) !== -1);
        }
        // One hint per defect, ever. Without this, every click just reprints the
        // hint for whichever defect happens to be first — the counter climbs and
        // the learner gets nothing new.
        const fresh = remaining.filter(d => hinted.indexOf(d.id) === -1);

        // Clear the idle placeholder the first time a real hint lands.
        const idle = wrap.querySelector('.ws-idle');
        if (idle) idle.remove();

        // Say a thing once. Re-clicking shouldn't stack identical notices.
        const notice = (key, label, body) => {
            if (wrap.querySelector('[data-note="' + key + '"]')) { wrap.scrollTop = wrap.scrollHeight; return; }
            wrap.insertAdjacentHTML('beforeend',
                `<div class="ws-hint ws-hint-note" data-note="${key}">
                    <span class="ws-hint-n">${label}</span><p>${body}</p>
                </div>`);
            wrap.scrollTop = wrap.scrollHeight;
        };

        if (!remaining.length) {
            notice('cleared', 'nothing left to hint at',
                "Every planted defect is already cleared. If the checks still fail it's an " +
                "integrity problem &mdash; something about the payment's meaning changed. Run the " +
                "checks and read the block at the top of the Result tab.");
            updateHintBtn(def);
            return;
        }

        if (!fresh.length) {
            notice('exhausted', 'no hints left',
                "You've used every hint for what's still broken &mdash; there are " +
                remaining.length + " defect" + (remaining.length === 1 ? '' : 's') +
                " outstanding and the clues above cover all of them. Re-read them against the " +
                "message, or run the checks: the findings name the element each time.");
            updateHintBtn(def);
            return;
        }

        hintsUsed++;
        const target = fresh[0];
        hinted.push(target.id);

        wrap.insertAdjacentHTML('beforeend', `
        <div class="ws-hint">
            <span class="ws-hint-n">hint ${hintsUsed} of ${hintCeiling(def)}</span>
            <p>${esc(target.hint)}</p>
        </div>`);

        const badge = document.getElementById('ws-hint-n');
        if (badge) { badge.hidden = false; badge.textContent = String(hintsUsed); }
        updateHintBtn(def);
        wrap.scrollTop = wrap.scrollHeight;
    }

    function hintCeiling(def) {
        return def.kind === 'map' ? (def.hints || []).length : def.defectCount;
    }

    // Show how many hints remain, and disable the button once there's nothing
    // fresh to give. Recomputed after every hint and every run, because fixing a
    // defect can change what's still hintable.
    function updateHintBtn(def) {
        const btn = document.getElementById('ws-hint-btn');
        const left = document.getElementById('ws-hint-left');
        const ta = document.getElementById('ws-src');
        if (!btn || !left || !def) return;
        if (def.kind !== 'map' && !ta) return;

        let fresh;
        if (def.kind === 'map') {
            const open_ = unsolvedSources(def);
            fresh = (def.hints || [])
                .filter(h => open_.indexOf(h.id) !== -1)
                .filter(h => hinted.indexOf(h.id) === -1);
        } else {
            const g = gradeText(def, ta.value);
            fresh = (def.defects || [])
                .filter(d => g.remainingDefects.indexOf(d.id) !== -1)
                .filter(d => hinted.indexOf(d.id) === -1);
        }

        left.textContent = String(fresh.length);
        btn.disabled = fresh.length === 0;
        btn.classList.toggle('is-spent', fresh.length === 0);
        btn.title = fresh.length
            ? fresh.length + ' hint' + (fresh.length === 1 ? '' : 's') + ' available'
            : 'No hints left for what is still broken';
    }

    function reset() {
        if (current) open(current);
    }

    // -------------------------------------------------------------------------
    // STYLES
    // -------------------------------------------------------------------------
    function injectStyles() {
        if (document.getElementById('ws-styles')) return;
        const css = `
        .ws-hero { max-width: 760px; margin-bottom: 40px; }
        .ws-hero-title { font-family: var(--font-display); font-weight: 800; font-size: clamp(34px, 5vw, 54px);
            line-height: 1.05; letter-spacing: -0.02em; color: var(--text); margin: 10px 0 16px; }
        .ws-hero-sub { font-size: 16px; line-height: 1.7; color: var(--text-muted); margin: 0; }

        .ws-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; }
        #ws-beginner-title { margin: 0 0 16px; }
        #ws-beginner-title + .ws-grid { margin-bottom: 20px; }

        .ws-card { display: flex; flex-direction: column; gap: 12px; padding: 24px;
            background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md);
            color: inherit; text-decoration: none;
            cursor: pointer; transition: border-color var(--dur-fast) var(--ease-out),
            transform var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out); }
        .ws-card:hover { border-color: var(--primary); transform: translateY(-3px); box-shadow: var(--shadow-md, 0 12px 32px rgba(0,0,0,0.07)); }
        .ws-card:focus-visible { outline: 2px solid var(--primary-text); outline-offset: 3px; }
        .ws-card.is-locked { cursor: default; opacity: 0.62; }
        .ws-card.is-locked:hover { border-color: var(--border); transform: none; box-shadow: none; }
        .ws-card-top { display: flex; align-items: center; gap: 10px; }
        .ws-card-n { font-family: var(--font-mono); font-size: 12px; font-weight: 700; color:var(--primary-text,#0A7450); }
        .ws-card-kicker { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: 0.08em;
            text-transform: uppercase; color: var(--text-faint); }
        .ws-card-soon { margin-left: auto; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: 0.07em;
            text-transform: uppercase; padding: 3px 8px; border-radius: var(--radius-pill);
            background: var(--surface-alt); border: 1px solid var(--border); color: var(--text-faint); }
        .ws-card-title { font-family: var(--font-display); font-weight: 700; font-size: 21px; color: var(--text); margin: 0; }
        .ws-card-blurb { font-size: 14px; line-height: 1.65; color: var(--text-muted); margin: 0; flex: 1; }
        .ws-card-skills { display: flex; flex-wrap: wrap; gap: 6px; }
        .ws-skill { font-family: var(--font-mono); font-size: 10.5px; padding: 3px 9px;
            border-radius: var(--radius-pill); background: var(--surface-alt);
            border: 1px solid var(--border); color: var(--text-muted); }
        .ws-card-foot { display: flex; align-items: center; justify-content: space-between;
            gap: 12px; padding-top: 12px; border-top: 1px solid var(--border); }
        .ws-card-meta { font-family: var(--font-mono); font-size: 11px; color: var(--text-faint); }
        .ws-card-cta { font-size: 13px; font-weight: 600; color:var(--primary-text,#0A7450); }
        .ws-card-cta.is-off { color: var(--text-faint); }
        .ws-foot-note { margin-top: 32px; font-size: 13.5px; line-height: 1.7;
            color: var(--text-faint); max-width: 620px; }

        /* ---- IDE shell: brief | (editor over results) ---- */
        .ws-ide {
            display: flex; flex-direction: column;
            height: calc(100vh - 165px); min-height: 600px;
        }
        .ws-ide-top {
            display: flex; align-items: center; gap: 18px;
            padding-bottom: 14px; margin-bottom: 14px;
            border-bottom: 1px solid var(--border);
        }
        .ws-back {
            background: transparent; border: 1px solid var(--border); cursor: pointer;
            padding: 7px 14px; border-radius: var(--radius-pill);
            font-family: var(--font-mono); font-size: 11.5px; color: var(--text-muted);
            transition: border-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
        }
        .ws-back:hover { border-color: var(--primary); color:var(--primary-text,#0A7450); }
        .ws-ide-id { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
        .ws-ide-kicker {
            font-family: var(--font-mono); font-size: 10px; letter-spacing: 0.08em;
            text-transform: uppercase; color:var(--primary-text,#0A7450);
        }
        .ws-ide-title {
            font-family: var(--font-display); font-weight: 800; font-size: 20px;
            letter-spacing: -0.01em; color: var(--text); margin: 0;
        }
        .ws-ide-progress {
            margin-left: auto; flex-shrink: 0;
            font-family: var(--font-mono); font-size: 11px; color:var(--primary-text,#0A7450);
            padding: 5px 12px; border-radius: var(--radius-pill);
            background: var(--glass-tint, rgba(16,185,129,0.08)); border: 1px solid var(--border);
        }

        .ws-ide-body {
            flex: 1; min-height: 0;
            display: grid; grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr); gap: 16px;
        }
        .ws-pane {
            display: flex; flex-direction: column; min-width: 0; min-height: 0;
            background: var(--surface); border: 1px solid var(--border);
            border-radius: var(--radius-md); overflow: hidden;
        }
        .ws-pane-bar {
            display: flex; align-items: center; gap: 10px; flex-shrink: 0;
            padding: 10px 14px; border-bottom: 1px solid var(--border); background: var(--bg-deep);
        }
        .ws-pane-name { font-family: var(--font-mono); font-size: 11.5px; color: var(--text-faint); }
        .ws-mini {
            margin-left: auto; background: transparent; border: 1px solid var(--border);
            color: var(--text-muted); font-family: var(--font-mono); font-size: 10.5px;
            padding: 4px 10px; border-radius: var(--radius-xs); cursor: pointer;
        }
        .ws-mini:hover { border-color: var(--border-hi); color: var(--text); }
        .ws-pane-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 20px; }

        /* ---- Left pane: the brief ---- */
        .ws-brief-label, .ws-given-label, .ws-task-label,
        .ws-integrity-label, .ws-debrief-label {
            font-family: var(--font-mono); font-size: 10px; letter-spacing: 0.08em;
            text-transform: uppercase; color: var(--text-faint); margin: 20px 0 9px;
        }
        .ws-pane-scroll > .ws-brief-label:first-child { margin-top: 0; }
        .ws-brief-p { font-size: 14px; line-height: 1.75; color: var(--text); margin: 0 0 12px; }
        .ws-given-list { margin: 0; padding-left: 17px; }
        .ws-given-list li { font-size: 13.5px; line-height: 1.7; color: var(--text-muted); }
        .ws-task {
            margin-top: 20px; padding: 14px 16px; border-radius: var(--radius-sm);
            background: var(--glass-tint, rgba(16,185,129,0.06));
            border: 1px solid var(--primary-deep, var(--border));
        }
        .ws-task .ws-task-label { margin-top: 0; }
        .ws-task p { margin: 0; font-size: 13.5px; line-height: 1.7; color: var(--text); }

        /* ---- Right pane: editor over output ---- */
        .ws-src {
            flex: 1 1 55%; min-height: 180px; resize: none; border: 0; outline: 0; display: block;
            width: 100%; padding: 14px; background: transparent; color:var(--primary-text,#0A7450);
            font-family: var(--font-mono); font-size: 12px; line-height: 1.6;
            white-space: pre; overflow: auto; tab-size: 2;
        }
        .ws-out {
            flex: 1 1 45%; min-height: 0; display: flex; flex-direction: column;
            border-top: 1px solid var(--border);
        }
        .ws-out-tabs {
            display: flex; align-items: center; gap: 4px; flex-shrink: 0;
            padding: 8px 10px; background: var(--bg-deep); border-bottom: 1px solid var(--border);
        }
        .ws-tab {
            display: inline-flex; align-items: center; gap: 6px;
            padding: 6px 14px; border: 0; border-radius: var(--radius-pill);
            background: transparent; cursor: pointer;
            font-family: var(--font-display); font-weight: 600; font-size: 12.5px;
            color: var(--text-faint);
        }
        .ws-tab:hover { color: var(--text); }
        .ws-tab.is-on { background: var(--surface); color:var(--primary-text,#0A7450); }
        .ws-tab-n {
            font-family: var(--font-mono); font-size: 9.5px; padding: 1px 6px;
            border-radius: var(--radius-pill); background: var(--warning, #e3b341); color: #3a2c00;
        }
        .ws-out-actions { margin-left: auto; display: flex; gap: 8px; }
        .ws-run-btn {
            padding: 7px 18px; border-radius: var(--radius-pill); border: 0; cursor: pointer;
            background: var(--primary); color: #fff; font-weight: 700; font-size: 12.5px;
        }
        .ws-run-btn:hover { background: var(--primary-hover); }
        .ws-hint-btn {
            padding: 7px 14px; border-radius: var(--radius-pill); cursor: pointer;
            background: transparent; border: 1px solid var(--border);
            color: var(--text-muted); font-size: 12.5px;
        }
        .ws-hint-btn:hover { border-color: var(--border-hi); color: var(--text); }
        .ws-out-body { flex: 1; min-height: 0; overflow-y: auto; padding: 16px; }
        .ws-idle { font-size: 13px; line-height: 1.7; color: var(--text-faint); }

        .ws-hint-left {
            font-family: var(--font-mono); font-size: 9.5px; padding: 1px 6px; margin-left: 3px;
            border-radius: var(--radius-pill); background: var(--surface-alt);
            border: 1px solid var(--border); color: var(--text-faint);
        }
        .ws-hint-btn:disabled, .ws-hint-btn.is-spent { opacity: 0.45; cursor: not-allowed; }
        .ws-hint-btn:disabled:hover, .ws-hint-btn.is-spent:hover {
            border-color: var(--border); color: var(--text-muted);
        }
        /* A notice ("no hints left") is not a clue — mute it so it doesn't read as one. */
        .ws-hint-note { border-left-color: var(--border-hi); background: var(--surface); }
        .ws-hint-note p { color: var(--text-faint); }

        .ws-hint {
            padding: 12px 14px; border-radius: var(--radius-sm); background: var(--surface-alt);
            border: 1px solid var(--border); border-left: 3px solid var(--warning, #e3b341);
            margin-bottom: 10px;
        }
        .ws-hint-n {
            font-family: var(--font-mono); font-size: 9.5px; letter-spacing: 0.07em;
            text-transform: uppercase; color: var(--text-faint);
        }
        .ws-hint p { margin: 6px 0 0; font-size: 13.5px; line-height: 1.7; color: var(--text-muted); }

        .ws-v { border-radius: var(--radius-sm); border: 1px solid var(--border); padding: 16px; }
        .ws-v-fail { border-color: var(--danger, #f1707a); background: rgba(241,112,122,0.06); }
        .ws-v-pass { border-color: var(--success, #4ad6a0); background: rgba(74,214,160,0.07); }
        .ws-v-head { display: flex; align-items: center; gap: 12px; }
        .ws-v-badge {
            flex-shrink: 0; width: 30px; height: 30px; border-radius: 50%; color: #fff;
            display: flex; align-items: center; justify-content: center;
            font-family: var(--font-display); font-weight: 800; font-size: 14px;
        }
        .ws-v-fail .ws-v-badge { background: var(--danger, #C13543); }
        .ws-v-pass .ws-v-badge { background: var(--success, #4ad6a0); }
        .ws-v-title { font-family: var(--font-display); font-weight: 700; font-size: 15px; color: var(--text); }
        .ws-v-sub { margin-top: 2px; font-size: 12.5px; color: var(--text-muted); }

        .ws-integrity {
            margin-top: 14px; padding: 13px 15px; border-radius: var(--radius-sm);
            background: var(--surface); border: 1px solid var(--danger, #f1707a);
        }
        .ws-integrity ul { margin: 0; padding-left: 17px; }
        .ws-integrity li { font-size: 13px; line-height: 1.7; color: var(--text); }
        .ws-note { margin: 9px 0 0; font-size: 12px; line-height: 1.65; color: var(--text-muted); }

        .ws-findings { display: flex; flex-direction: column; gap: 9px; margin-top: 14px; }
        .ws-finding {
            padding: 12px 14px; border-radius: var(--radius-sm); background: var(--surface);
            border: 1px solid var(--border); border-left: 3px solid var(--danger, #f1707a);
        }
        .ws-finding-top { display: flex; align-items: center; gap: 10px; }
        .ws-finding-rule { font-family: var(--font-display); font-weight: 700; font-size: 13px; color: var(--text); }
        .ws-finding-where { margin-left: auto; font-family: var(--font-mono); font-size: 10.5px; color:var(--primary-text,#0A7450); }
        .ws-finding-msg { margin-top: 6px; font-size: 12.5px; line-height: 1.6; color: var(--text-muted); }

        .ws-debrief { margin-top: 22px; padding-top: 20px; border-top: 1px solid var(--border); }
        .ws-solved { padding: 14px 16px; border-radius: var(--radius-sm); background: var(--surface);
            border: 1px solid var(--border); margin-bottom: 10px; }
        .ws-solved-top { display: flex; align-items: center; gap: 10px; }
        .ws-solved-label { font-family: var(--font-display); font-weight: 700; font-size: 14px; color: var(--text); }
        .ws-solved-where { margin-left: auto; font-family: var(--font-mono); font-size: 11px; color:var(--primary-text,#0A7450); }
        .ws-solved-reveal { margin: 8px 0 0; font-size: 13.5px; line-height: 1.7; color: var(--text-muted); }
        .ws-debrief-p { font-size: 14.5px; line-height: 1.75; color: var(--text); margin: 0 0 14px; }
        .ws-next { margin: 0 0 20px; padding-left: 18px; }
        .ws-next li { font-size: 14px; line-height: 1.8; color: var(--text-muted); }
        .ws-next a { color:var(--primary-text,#0A7450); font-weight: 600; text-decoration: none; }
        .ws-next a:hover { text-decoration: underline; }
        .ws-next span { color: var(--text-faint); }
        .ws-again { display: flex; gap: 10px; flex-wrap: wrap; }

        /* Output panel is revealed on demand in mapping workshops. .ws-out sets
           display:flex, which outranks the browser's [hidden] rule — so say it
           again at higher specificity, or a "hidden" panel still takes up space. */
        .ws-out[hidden] { display: none; }
        .ws-bar-actions { margin-left: auto; display: flex; align-items: center; gap: 8px; }
        .ws-bar-actions .ws-mini { margin-left: 0; }
        .ws-out-x {
            margin-left: auto; width: 26px; height: 26px; border-radius: 50%;
            border: 1px solid var(--border); background: transparent;
            color: var(--text-muted); font-size: 16px; line-height: 1; cursor: pointer;
        }
        .ws-out-x:hover { border-color: var(--danger, #C13543); color: var(--danger-text, #C13543); }
        /* Given room to breathe, the board should use it. */
        .ws-ide-map .wsm-scroll { flex: 1; }
        .ws-ide-map .ws-out { flex: 0 0 auto; max-height: 46%; }

        /* ---- Mapping board ----
           The board does NOT scroll. Rows flex to share whatever height the pane
           has, so every field is on screen at once and a drag never has to chase
           a moving target. Below 1040px it stacks and scrolling returns. */
        .ws-ide-map .ws-pane-work { min-width: 0; }
        .wsm-scroll { padding: 14px; overflow: auto; flex: 1; min-height: 0; }
        .wsm-wrap {
            position: relative; min-height: 100%;
            display: grid; grid-template-columns: 1fr 1fr; gap: 90px;
        }
        .wsm-svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
        .wsm-link { fill: none; stroke: var(--primary); stroke-width: 2.5; pointer-events: none; }
        .wsm-hit {
            fill: none; stroke: transparent; stroke-width: 16;
            pointer-events: stroke; cursor: pointer;
        }
        .wsm-hit:hover + .wsm-link { stroke: var(--danger, #C13543); stroke-width: 3.5; }
        .wsm-link.is-live { stroke-dasharray: 5 4; opacity: 0.8; }

        .wsm-col { display: flex; flex-direction: column; gap: 4px; min-width: 0; height: 100%; }
        .wsm-col-head {
            flex: 0 0 auto;
            font-family: var(--font-mono); font-size: 9.5px; letter-spacing: 0.07em;
            text-transform: uppercase; color: var(--text-faint); margin-bottom: 1px;
        }
        .wsm-row {
            position: relative; display: flex; align-items: center; gap: 8px;
            flex: 1 1 0; min-height: 32px;
            width: 100%; text-align: left; cursor: pointer;
            padding: 5px 10px; border-radius: var(--radius-sm);
            background: var(--surface-alt); border: 1px solid var(--border);
            transition: border-color var(--dur-fast) var(--ease-out),
                        background var(--dur-fast) var(--ease-out);
        }
        .wsm-row:hover { border-color: var(--border-hi); }
        .wsm-row:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
        .wsm-row.is-linked { border-color: var(--primary); background: var(--glass-tint, rgba(16,185,129,0.06)); }
        .wsm-row.is-armed { border-color: var(--primary); box-shadow: 0 0 0 3px var(--glass-tint, rgba(16,185,129,0.18)); }
        .wsm-tgt.is-open:not(.is-linked) { border-style: dashed; border-color: var(--primary); }
        .wsm-tgt.is-none { background: transparent; border-style: dashed; }

        .wsm-tag {
            flex-shrink: 0; font-family: var(--font-mono); font-size: 10.5px; font-weight: 700;
            color:var(--primary-text,#0A7450); min-width: 42px;
        }
        .wsm-body { display: flex; flex-direction: column; gap: 0; min-width: 0; flex: 1; }
        .wsm-name {
            font-size: 11.5px; font-weight: 600; line-height: 1.25; color: var(--text);
            overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .wsm-val {
            font-family: var(--font-mono); font-size: 9.5px; line-height: 1.25; color: var(--text-faint);
            overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .wsm-path {
            font-family: var(--font-mono); font-size: 11px; line-height: 1.25; color: var(--text);
            overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .wsm-note {
            font-size: 9.5px; line-height: 1.25; color: var(--text-faint);
            overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .wsm-count {
            flex-shrink: 0; font-family: var(--font-mono); font-size: 9.5px; padding: 1px 6px;
            border-radius: var(--radius-pill); background: var(--primary); color: #fff;
        }

        /* Per-row undo. Only shown once a row actually holds a link. */
        .wsm-clear {
            flex-shrink: 0; width: 20px; height: 20px; border-radius: 50%;
            border: 1px solid var(--border); background: var(--surface);
            color: var(--text-muted); font-size: 13px; line-height: 1; cursor: pointer;
            padding: 0; display: none;
        }
        .wsm-row.is-linked .wsm-clear { display: block; }
        .wsm-clear:hover { border-color: var(--danger, #C13543); color: var(--danger-text, #C13543); }

        .wsm-port {
            position: absolute; top: 50%; width: 9px; height: 9px; border-radius: 50%;
            background: var(--surface); border: 2px solid var(--border-hi);
            transform: translateY(-50%);
        }
        .wsm-port-r { right: -5px; }
        .wsm-port-l { left: -5px; }
        .wsm-row.is-linked .wsm-port, .wsm-row.is-armed .wsm-port { border-color: var(--primary); background: var(--primary); }
        .wsm-tgt { padding-left: 15px; }

        /* ---- Decision flow ---- */
        .wsd-step {
            padding: 16px 18px; border-radius: var(--radius-md);
            border: 1px solid var(--border); background: var(--surface);
            margin-bottom: 12px;
        }
        .wsd-step.is-done { background: var(--surface-alt); border-color: var(--border); }
        .wsd-step.is-active { border-color: var(--primary); }
        .wsd-step-head { display: flex; align-items: center; gap: 11px; }
        .wsd-step-n {
            flex-shrink: 0; width: 24px; height: 24px; border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            background: var(--glass-tint, rgba(16,185,129,0.12)); color:var(--primary-text,#0A7450);
            font-family: var(--font-mono); font-size: 11px; font-weight: 700;
        }
        .wsd-step-n.is-ok { background: var(--success, #4ad6a0); color: #fff; }
        .wsd-step-q {
            font-family: var(--font-display); font-weight: 700; font-size: 14.5px;
            color: var(--text); line-height: 1.4;
        }
        .wsd-step-ans {
            margin-left: auto; flex-shrink: 0;
            font-family: var(--font-mono); font-size: 11px; color:var(--primary-text,#0A7450);
            padding: 3px 10px; border-radius: var(--radius-pill);
            background: var(--glass-tint, rgba(16,185,129,0.1));
        }
        .wsd-why {
            margin: 10px 0 0 35px; font-size: 13px; line-height: 1.7; color: var(--text-muted);
        }
        .wsd-hintline {
            margin: 10px 0 0 35px; font-size: 11.5px; color: var(--text-faint);
        }

        .wsd-opts { display: flex; flex-direction: column; gap: 8px; margin: 14px 0 0 35px; }
        .wsd-opt {
            display: flex; flex-direction: column; gap: 2px; text-align: left;
            padding: 11px 14px; border-radius: var(--radius-sm); cursor: pointer;
            background: var(--surface-alt); border: 1px solid var(--border);
            transition: border-color var(--dur-fast) var(--ease-out),
                        transform var(--dur-fast) var(--ease-out);
        }
        .wsd-opt:hover { border-color: var(--primary); transform: translateX(2px); }
        .wsd-opt-label { font-family: var(--font-display); font-weight: 700; font-size: 13.5px; color: var(--text); }
        .wsd-opt-code .wsd-opt-label { font-family: var(--font-mono); color:var(--primary-text,#0A7450); }
        .wsd-opt-sub { font-size: 12px; line-height: 1.55; color: var(--text-muted); }

        .wsd-feedback:not(:empty) { margin: 12px 0 0 35px; }
        .wsd-wrong {
            padding: 12px 14px; border-radius: var(--radius-sm);
            background: rgba(241,112,122,0.07); border: 1px solid var(--danger, #f1707a);
        }
        .wsd-wrong-tag {
            font-family: var(--font-mono); font-size: 9.5px; letter-spacing: 0.07em;
            text-transform: uppercase; color: var(--danger-text, #C13543); font-weight: 700;
        }
        .wsd-wrong p { margin: 6px 0 0; font-size: 13px; line-height: 1.7; color: var(--text); }
        .wsd-done { margin-top: 6px; }

        /* Below ~1040px the side-by-side stops being usable: the editor gets too
           narrow for XML lines. Drop to a single column with natural page scroll
           rather than trying to squeeze three panes into a phone. */
        @media (max-width: 1040px) {
            .ws-ide { height: auto; min-height: 0; }
            .ws-ide-body { grid-template-columns: 1fr; }
            .ws-pane-brief .ws-pane-scroll { max-height: 340px; }
            .ws-pane-work { min-height: 620px; }
            .wsm-wrap { gap: 46px; height: auto; }
            .wsm-scroll { overflow: auto; }
            .wsm-row { flex: 0 0 auto; min-height: 42px; }
        }
        @media (max-width: 720px) {
            .ws-grid { grid-template-columns: 1fr; }
            .ws-ide-top { flex-wrap: wrap; gap: 10px; }
            .ws-ide-progress { margin-left: 0; }
            .ws-src { font-size: 11.5px; }
            .ws-out-tabs { flex-wrap: wrap; }
            .ws-out-actions { margin-left: 0; width: 100%; }
            .wsm-wrap { grid-template-columns: 1fr; gap: 18px; height: auto; }
            .wsm-svg { display: none; }   /* stacked: curves would cross the rows */
            .wsm-scroll { padding: 12px; overflow: auto; }
            .wsm-row { flex: 0 0 auto; }
            .wsd-opts, .wsd-why, .wsd-hintline, .wsd-feedback:not(:empty) { margin-left: 0; }
            .ws-run-btn { flex: 1; }
        }
        `;
        const style = document.createElement('style');
        style.id = 'ws-styles';
        style.textContent = css;
        document.head.appendChild(style);
    }

    function init(id) {
        mountId = id || 'ws-root';
        injectStyles();
    }

    // Styles are needed the moment any view renders.
    injectStyles();

    return { init, showLanding, open, check, hint, reset, pane, hideOut, answer };
})();

window.Workshop = Workshop;
