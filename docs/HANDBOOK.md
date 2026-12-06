# ISO 20022 Academy — The Handbook

> The single project document. Everything that was previously spread across
> PHILOSOPHY.md, NAVIGATION.md, COMPONENTS.md, DESIGN_TOKENS.css, TEMPLATE.html,
> ACADEMY_BLUEPRINT_PLAN.md, AUTHORING.md and IMPROVEMENTS.txt now lives here,
> curated. The originals are in git history if ever needed.

**Contents**

1. [Vision & Status](#1-vision--status)
2. [Teaching Philosophy](#2-teaching-philosophy)
3. [Information Architecture & Routes](#3-information-architecture--routes)
4. [Design System](#4-design-system)
5. [Code Map](#5-code-map)
6. [Authoring & Publishing Articles](#6-authoring--publishing-articles) ← day-to-day guide
7. [Content Roadmap (SME Review)](#7-content-roadmap-sme-review)
8. [Working Agreements](#8-working-agreements)
9. [Full-Stack Architecture & Operations](#9-full-stack-architecture--operations)

---

## 1. Vision & Status

ISO Academy is a premium educational platform dedicated exclusively to ISO 20022.
The goal is not the largest financial knowledge base — it is **the best place on
the internet to understand, explore, and experiment with ISO 20022**.

Every feature answers one of four questions:

| Question | Section | Route |
|---|---|---|
| Why does ISO 20022 exist? | **History** | `#/history` |
| How does it work? | **Library** | `#/library` |
| Can I work with it? | **Playground** | `#/playground` |
| What does this term mean? | **Glossary** (under Library) | `#/glossary` |
| Can I actually do this? | **Workshop** | `#/workshop` |

**Status (2026-07):** live in production as a **full-stack product**. The static
academy (History, Library, Playground, Glossary) deploys to **GitHub Pages** from
`main` via GitHub Actions, with Decap CMS at `/admin` and the Library registry
generated from content frontmatter on every deploy (§6). Behind it runs a
separate **Python / FastAPI** service (`/ai-api`, on Render) that
performs live **MT ⇄ MX** translation with a rules engine and AI fallback. Also shipped since the original five
phases: per-lesson SEO pages, a static-JSON message catalogue, per-level quizzes,
a ⌘K command palette, a live compliance calendar, and a status page. The
full-stack architecture and operations are documented in **§9**.

**Design principles:** simplicity over feature count · learning before
implementation · consistency over novelty · typography before decoration ·
motion with purpose · quality over quantity.

**Long-term direction:** evolve gradually; expand only after the existing
experience reaches production quality; avoid feature creep. The objective is to
be the definitive ISO 20022 learning platform, not a general financial
education site.

---

## 2. Teaching Philosophy

> **The one law everything else obeys:**
> **Every lesson must begin with a human question, not a technical concept.**

If a lesson and this section disagree, the lesson is wrong.

### The promise

> **You will never be shown a tag before you've been shown the human problem it
> solves.** XML is the *last* thing a learner meets in any lesson, never the
> first. Syntax is a costume the meaning wears.

### What a learner should feel — in this order

1. **Curiosity** — every lesson opens with a question they actually want answered.
2. **Recognition** — "that's a problem I've sort of felt myself."
3. **Competence** — "I get it now, and I could explain it to someone else."

What a learner must **never** feel: overwhelmed. Confusion is not rigor. Every
cryptic tag or acronym is a tax on attention — spend that budget only on real
understanding.

### Voice

- **Cinematic and real** — stories about real money in motion, never "the standard specifies that…"
- **Second-person and present** — the learner is inside the moment.
- **Plain before precise** — "the receiving bank — the **Creditor Agent** —", never the reverse.
- **Confident, not academic** — short sentences, concrete nouns.
- **Real over invented** — real stakes (a payroll run, a stuck wire), no recurring fictional cast, no emoji, no jokes.

> **The voice test:** read any paragraph aloud. If it sounds like documentation,
> it's wrong. If it sounds like a good engineer walking a colleague through
> something genuinely interesting, it's right.

### The Lesson Spine — the fixed nine-beat order

Every unit of knowledge is taught in this order. Never reorder; never let a
later beat leak into an earlier one (no tags in beat 1, no XML before beat 7).

| # | Beat | What it must do |
|---|------|-----------------|
| 1 | **The Human Question** | One sentence a non-banker would ask out loud. No tag, acronym, or the words XML/schema/message. |
| 2 | **Who feels this** | The role in pain before the solution existed, and what it cost them. |
| 3 | **The Story** | A real, concrete scenario from the Working Set below. |
| 4 | **How the world solved it** | The business process in plain English. Diagrams in business terms, not tags. |
| 5 | **How ISO models it** | Debtor, Creditor, Agent, Amount as *concepts*. Still no tags. |
| 6 | **The message(s)** | Named in business terms first ("the bank-to-bank credit transfer — `pacs.008`"). |
| 7 | **The real XML** | *Only now.* Tags translated inline on first sight. |
| 8 | **What breaks** | A concrete real failure — truncated name trips sanctions, bad UETR. Never hand-wavy. |
| 9 | **You can now…** | One earned skill stated plainly, plus 2–4 links to related ideas. |

**Acceptance test (run on every lesson):** read beat 1 aloud — contains a tag
name, acronym, or XML/schema/message? **Fail.** Any beat before 7 shows raw
XML? **Fail.** A lesson that cannot pass does not ship.

### The Working Set — canon scenarios

Every story draws from five fixed real-world scenarios (they are exactly the
five 500-level Case Studies, so earlier lessons foreshadow the capstones):

| Use case | Signature moment | Messages | Failure variant |
|---|---|---|---|
| **Customer Transfer** | A customer pays her landlord $1,200. One tap, three institutions. | pain.001 → pacs.008 → camt.054 | Malformed account → **Reject** |
| **Payroll** | Five thousand salaries at 6 a.m. on the 1st. One bounces. | Bulk pain.001, pacs.002 | Closed account → **Return** |
| **Cross-border** | A worker sends $400 home across two currencies, three banks, one sanctions filter. | pacs.008, pacs.009 COV, FX | Truncated name → **Reject** |
| **Treasury** | A multinational sweeps every subsidiary account into one pool, nightly. | camt.053/054, liquidity | Wrong subsidiary → **Reversal** |
| **End-to-End Flow** | One payment followed from initiation to reconciliation. | The full chain | Goes missing → **Recall / Investigation** |

Rules: pull from this table first; use real institutional roles and realistic
specifics (never "Company A"); a new scenario is allowed but must be added to
this table immediately; no persistent personalities or storyline.

> **The single sentence to remember:** introduce the real scenario before the
> syntax. A real payment, a real failure, a real institution — the tag comes
> last, if at all.

---

## 3. Information Architecture & Routes

**Four** top-level tabs, in a learn-then-do order:
`History · Library · Playground · Workshop`.

The count went 4 → 5 → 4. The Dictionary was briefly a fifth tab (2026-07); at
1.6 the nav was rebalanced around what a visitor is trying to *do* rather than
what kind of content a thing is:

| Tab | It answers | Absorbed |
|---|---|---|
| History | how did we get here | — |
| Library | teach me | **Glossary** (`#/library/glossary`), the Journey |
| Playground | let me handle a real message | **Dictionary** (mode switcher) |
| Workshop | can I actually do it | *(new)* |

**Routes were not touched.** Glossary and Dictionary kept every URL they ever
had — they simply stopped owning a tab. `NAV_PARENT` in `app.js` maps a tabless
section to the tab that should light up for it, so `#/glossary` highlights
Library and `#/dictionary/...` highlights Playground. This matters because
`build-seo.js` had already published ~380 indexed pages under `/glossary/` and
`/dictionary/`; changing nav must never change URLs.

Guards that used `currentNavPage() !== '<page>'` were rewritten to test for the
view's **mount element** instead (`#dict-root`, `#glossary-grid`, `#xv-root`,
`#ws-root`) — with parent-tab highlighting, the tab name no longer identifies
the view.

**Clean URLs (2026-10).** Every view has a real address. `scripts/build-seo.js`
writes a copy of `index.html` into each route's folder (with that page's title,
description, canonical, Open Graph and JSON-LD, and its content pre-written in
`<main>` for crawlers and no-JS readers), plus `404.html`. The app reads
`location.pathname`, updates it with `history.pushState` (so Back/Forward work),
and converts old `#/…` links on arrival. Internally the router still matches
`#/…` strings: `currentRoute()`, `setUrl()` and `goRoute()` in `app.js` translate.
All asset paths in the shell are site-absolute (`/assets/…`, `/content/…`).

```
/                                  → the Library (home)
/library/                          → the Library (canonical: /)
/library/<id>/                     → one lesson
/history/  /history/<slug>/        → History landing, one chapter
/playground/                       → the Live Translator
/workshop/  /workshop/<id>/        → Workshop landing, one workshop
/reference/                        → the Glossary (canonical: /glossary/)
/glossary/?category=&q=            → filtered glossary
/glossary/<term-slug>/             → one term
/dictionary/                       → the Dictionary landing
/dictionary/field/<Element>/       → one element
/dictionary/codes/                 → the code-set index
/dictionary/codes/<set>/           → one code set
/dictionary/codes/<set>/<code>/    → one code (opens its set, filtered)
/dictionary/changes/               → the What's-Changing hub
/whats-new/  /journey/             → changelog, the life of a payment
```

Local preview needs the generated folders: run `node scripts/build-toc.js &&
node scripts/build-seo.js && node scripts/build-samples.js`, then any static
server from the repo root.

### The Workshop (1.6)

The hands-on half. `workshops.data.js` holds scenarios; `workshop.js` owns the
state machine (`brief → work → verdict → retry | debrief`) and grading.

Two rules make it real rather than decorative:

1. **It grades with the Playground's own engine.** `SchemaValidator.validate()`
   is exported specifically so a workshop can never disagree with the validator
   the learner just used in the Workbench. One rules engine, two surfaces.
2. **Passing requires the payment to still mean what it meant.** Each workshop
   carries `integrity` assertions alongside the validation rules. Without them
   the winning move is to delete whatever the validator complains about — the
   exact instinct a payments engineer must not learn. Deleting `<CdtrAcct>` to
   silence a bad-IBAN error fails the workshop and says why.

`RULE_TO_DEFECT` in `workshop.js` maps validator rule names to planted defect
ids, which drives the "2 of 3 cleared" progress line and keeps hints honest —
a hint is only ever offered for a defect still present in the learner's text.

The **Dictionary** is a data-driven reference (`assets/js/dictionary.data.js`
+ `dictionary.js`): family → message → element, where each message page renders
the real sample XML as an interactive anatomy (every element links to its entry)
and each element page carries definition, cardinality, valid codes, an example,
and every message it appears in. Meaning is keyed by XML localName; structure is
derived live from `/samples`, so it stays accurate.

**Slug rules:** lowercase, hyphenated, derived from the human title. Levels are
bare numbers.

**Fixed sub-structure:** History has five chapters (`evolution-of-payments`,
`swift-and-mt-messages`, `problems-with-legacy-standards`, `birth-of-iso-20022`,
`global-migration-timeline`). Glossary has five categories (`business-terms`,
`iso-20022-terms`, `message-elements`, `technical-terms`, `acronyms`). The
Library shelves are defined in §6.

---

## 4. Design System

### Tokens — the live source is `assets/css/style.css :root`

Never hard-code a color, radius, shadow, or duration; a new hex in a component
is a bug. The site defaults to Warm Paper + Emerald (light), with a saved
Charcoal + Emerald dark mode selected by the header switch. Dark overrides live
under `:root[data-theme="dark"]`. Use `--primary-text` for accent text,
`--on-primary` for text on solid primary fills, and `--danger-text`,
`--warning-text`, `--success-text`, `--info-text` for status text. Keep the base
status tokens for solid fills and borders. Core light palette:

```
--bg #FAF9F5 (warm paper) · --bg-deep #F1EFE8 · --surface #FFFFFF · --surface-alt #F6F4ED · --surface-hi #EFECE3
--primary #0E9F70 · --primary-hover #0B8A60 · --primary-bright #10B981 · --primary-deep #0B7A54
--text #1A211C (green-black ink) · --text-muted #5C685F · --text-faint #97A098 · --border #E6E2D6 · --border-hi #D8D3C4
--glow rgba(14,159,112,.32) · status: --danger --warning --success --info (semantic only, dark enough for white text)
fonts: --font-sans Inter · --font-display Plus Jakarta Sans · --font-serif Newsreader · --font-mono JetBrains Mono
```

Surface hierarchy (recessed → raised): `bg-deep · bg · surface · surface-alt ·
surface-hi` — every panel picks the level above its parent so depth stays legible.
Text that sits ON a --primary/--success/--warning/--danger fill is white.

### Component conventions (every component obeys these)

- **Tokens, never literals.**
- **State is a modifier class** (`.active`, `.open`, `.header-scrolled`) toggled by JS — never inline style.
- **Uniform hover physics** — cards lift `--hover-lift` to a `--primary` border; pressables compress to `--press-scale`.
- **No jarring modals** — lean on slide-in panels, grids, transitions.
- **Content carries the voice** — whatever goes in a component must pass the §2 acceptance test; `xml-example` is beat 7 only.
- **Add to the inventory before building a new shared component.**

### Shared component inventory (name → purpose)

- **Shell:** `header` (glass top bar) · `nav` (4 items + one gliding `.nav-indicator`) · `logo` · `main-container`/`content-area` (`#content` mount) · `scroll-rail` · `site-footer`
- **Cards:** `card` (generic) · `family-card` (selectable list, `.active` inverts) · `message-card` (compact tile) · `pillar-card` (icon + count tile) · `participant-card` (role chip) · `glossary-card` (term + accent rule)
- **Content blocks:** `section-title`/`section-description` · `highlight-box` (accent callout) · `hero` (gradient banner, sparingly) · `timeline` · `stats-strip` · `process-map` (business-terms flow strip) · `flow-diagram` (authored as `{{flow:…}}`, see §6) · `tags`/`tag` (static pills) · `xml-example` (beat-7 code well)
- **Reading surface:** `msg-modal` (centered dialog) sharing `.detail-panel-content` with the slide-in `detail-panel` → `detail-header`, `detail-tabs`, `detail-section`, `spotlight-fields` (tag → plain-English rows)
- **Controls:** `btn` · `search-box` · `filter-bar`/`filter-chip` (stateful, `.active` inverts; `tag` is static-only) · `pager` (prev/next reader nav for sequenced chapters/lessons)
- **Grids:** `.grid-2/3/4`, `.pillar-grid`, `.participant-cards`, `.glossary-grid`, `.message-grid`, `.explorer-container` (280px rail + fluid) — all gap `--space-lg`, all collapse on mobile

---

## 5. Code Map

Zero-dependency vanilla HTML/CSS/JS for the site. No frameworks, no runtime build
step; three zero-dependency Node scripts run at deploy time (§6). The one server
in the stack — the transform backend — is documented in §9.

```
index.html                 page shell + script includes + footer status pill
.github/workflows/pages.yml CI: runs the 3 build scripts, then deploys to GitHub Pages
admin/                     Decap CMS (config.yml + entry page) at /admin
content/*.md               Library lessons (frontmatter + Markdown + tokens)
samples/*.json             18 ISO 20022 sample messages, fetched on demand
status/index.html          standalone live status page at /status/

scripts/build-toc.js       generates assets/js/toc.data.js from content/ frontmatter
scripts/build-seo.js       generates SEO pages (lessons /library/<id>/, dictionary
                           messages/elements/codes /dictionary/…, glossary /glossary/…)
                           + sitemap.xml + robots.txt. Reads the browser data files via a vm shim.
scripts/build-samples.js   generates samples/manifest.json from samples/*.json

assets/css/style.css       ALL styling; :root is the design-token source of truth
assets/js/app.js           hash routing, page templates, History chapters, chronometer
assets/js/toc.js           Library shelf definitions + lookup helpers
assets/js/toc.data.js      GENERATED article registry — never edit by hand
assets/js/markdown.js      lesson engine: frontmatter, marked.js, {{embed}}/{{check}}/{{flow}}/{{link}}
assets/js/flow-diagram.js  beat-4 business-terms flow diagram
assets/js/data.js          glossary terms (87) + message metadata + Progress store
assets/js/ui.js            glossary rendering, detail panel/modal
assets/js/translator.js    Playground: the Live Translator (Source → its direct equivalent), calls ai-api (§9)
assets/js/validator.js     SchemaValidator: in-browser checks used by the Workshop
assets/js/quiz.data.js / quiz.js       per-level quizzes (31 questions) + CTA
assets/js/deadlines.data.js / deadlines.js   the live compliance calendar
assets/js/search.js        ⌘K command palette (indexes lessons, glossary, messages, pages)
assets/js/signup.js        Formspree email capture (footer)
assets/js/motion.js        motion design system (reduced-motion gated)
assets/js/preloader.js     one-time intro animation

ai-api/                    the Translator service: rules engine first, Gemini as fallback — see §9
```

The Playground is the **Live Translator** (2026-10): pick a Source format (a valid
sample loads) or paste a message; the Destination is always its direct equivalent.
The catalogue, XML viewer, Transform slide-over and Workbench were retired. Each
JS module is an IIFE that assigns a `const` and exposes it on `window` (e.g.
`window.Translator`); that exposure line is load-bearing.

**The hybrid content model:** `data.js` powers the *interactive* surfaces
(Playground, Message Explorer, Glossary); `content/*.md` + the generated TOC
power *reading*; `samples/*.json` holds the sample XML, fetched on demand. An
article hands off to an interactive surface via `{{embed:…}}` tokens.

**Architectural rules:** structural data lives only in `data.js` (`DATA`
object); UI state/components in `ui.js`; routing/views in `app.js`; never
hardcode content into UI script or HTML.

---

## 6. Authoring & Publishing Articles

*The day-to-day guide. You write markdown anywhere, paste it into the CMS, and
the article appears on the right shelf automatically.*

### The pipeline

```
write markdown → /admin (Decap CMS) → Drafts → In Review → Ready → Publish
   → commit to content/<num>-<slug>.md on main
   → GitHub Actions (.github/workflows/pages.yml) runs build-toc.js,
     build-seo.js and build-samples.js, then deploys to GitHub Pages
   → regenerates the TOC, the /library/<id>/ SEO page, and the sitemap
   → article appears on its shelf and as its own Google result. Done.
```

You never touch `toc.js`/`toc.data.js` — frontmatter decides everything.
Working locally: drop the `.md` in `content/`, run `node scripts/build-toc.js`,
refresh.

### The shelves

| Level | Shelf | What belongs |
|---|---|---|
| 100 | Fundamentals | banking concepts, money movement, clearing. No XML. |
| 200 | Architecture | payment systems, gateway, hub, switch, real-time rails |
| 300 | Message Deep Dives | pain, pacs, camt, head families + single-message reads |
| 400 | Exceptions | reject, return, recall, reversal, investigations |
| 500 | Case Studies | end-to-end flows walked message by message |
| 600 | Field Guides | one structured field per read (remittance, address, LEI, UETR…) |

Empty shelves stay hidden until their first article is published.

### The frontmatter

`level` = the shelf; `num` = position on it. That's how the markdown itself
declares where the article sits.

```yaml
---
title: "Remittance Information: The Invoice Inside the Payment"
slug: remittance-information
level: 600
num: 601
summary: "The field that says WHY money moved — and the reason ISO 20022 exists at all."
minutes: 8
updated: 2026-07-02
tags: [remittance, structured data, rmtinf, reconciliation]
related: [301-pacs-008, 303-camt-family]
earnedSkill: "Tell structured from unstructured remittance info."
status: published
---
```

| Field | Required | Notes |
|---|---|---|
| `title` | yes | Pattern: `Thing: What It Actually Does` |
| `level` | yes | The shelf (table above) |
| `num` | yes | Order within the shelf; falls back to filename prefix |
| `summary` | yes | 1–2 sentences, *tension + promise*, never a definition |
| `minutes` | yes | Word count ÷ 200 |
| `tags` | no | 3–5 lowercase topics, inline `[a, b, c]` only |
| `related` | no | Sibling article ids (filename without `.md`) |
| `earnedSkill` | no | "After this you can …" |
| `status` | no | `published` (default) or `draft` (visible, badged Draft) |
| `updated` | no | `YYYY-MM-DD` |

⚠️ The YAML parser is deliberately tiny: one line per key, inline lists only, no
nesting, no multi-line strings. Quote any value containing a colon.

### The body — markdown + four superpowers

Standard markdown works. Four tokens on top (each alone on its own line, except
`{{link}}`):

```
{{embed:playground|Try it live in the Playground}}          ← hand-off card
{{embed:explorer:PACS.008|Open pacs.008 in the Explorer}}
{{embed:article:301-pacs-008|Read the deep dive}}
{{embed:page:glossary|Look it up in the Glossary}}

…as we saw in {{link:explorer:PACS.008|pacs.008}}, the…     ← inline link

{{flow:Title|Stop ~ caption|-> arrow label|Stop ~ caption}}  ← animated flow diagram

{{check:Question?|Correct answer|Distractor|Distractor}}     ← quiz card (first = correct, auto-shuffled)
```

### House style checklist per article

1. Problem-first cold open — `> **The problem first.**` blockquote, concrete tension. Never open with a definition.
2. One idea per article (800–1,600 words; longer = split it).
3. Story → mechanism → message; XML last (Lesson Spine, §2).
4. One memorable hook phrase, written before the article.
5. Walk one payment through with concrete numbers.
6. End with 1–2 `{{embed:…}}` hand-offs and 1–2 `{{check:…}}` quizzes.

### Draft-with-AI prompt

> Write a ~1,200-word explainer on **[TOPIC]** for payments professionals new to
> ISO 20022. Open with a concrete problem scenario featuring a named person, not
> a definition. Story → mechanism → (only then) message fields. One memorable
> catchphrase. Plain markdown, `##` sections, no images. End with 3 quiz
> questions, each with 1 correct answer + 2 plausible distractors.

Then: paste into the CMS body, convert quizzes to `{{check:…}}`, add embeds,
fill the frontmatter form.

### Publishing steps

1. `/admin` → Library Articles → **New Library Article**.
2. Fill the form (shelf, number = next free slot, title, slug, summary, minutes, tags, earned skill) and paste the body.
3. Save → sits in *Drafts*. Iterate freely; nothing is live.
4. Drag to *Ready* → **Publish** → GitHub Actions deploys (~1 min) → on the shelf.

---

## 7. Content Roadmap (SME Review)

*From a working-payments-architect review (2026-07): the curriculum teaches "how
a payment message works" very well; these gaps cover "how ISO 20022 shows up in
a practitioner's life in 2026." In priority order:*

1. **The migration story** *(highest leverage — the question every learner
   actually has)*. MT→MX coexistence for cross-border ended 22 Nov 2025;
   unstructured postal addresses stop being accepted 22 Nov 2026; MT101/CBPR+
   coexistence ends 14 Nov 2026; MT9xx retire 2027-28 toward camt.052/053/054.
   → Lesson: "The Migration: Why Every Bank Is Doing This Right Now."
2. **Direct debits don't exist in the curriculum.** pain.008 / pacs.003 /
   mandate flow — the payee *pulls*. → A 300-family lesson + a 500 case study
   ("Subscription Billing: When the Payee Pulls the Money").
3. **Reason-code literacy** *(cheapest, highest daily value)*. AC04, AM04,
   RC01, MD07, NARR… → "Reading a Reason Code" reference, cross-linked from all
   five exception lessons.
4. **Why structured beats free text** — the standard's actual value
   proposition: structured remittance, structured addresses (the Nov 2026
   deadline), LEI, purpose codes, charge-bearer DEBT/CRED/SHAR/SLEV. → Perfect
   600 Field Guide material.
5. **Real scheme grounding.** SEPA (SCT/SCT Inst/SDD), TARGET2/T2, CHAPS,
   Fedwire (ISO-native since 2025), FedNow, UPI, PIX, RTP. → "Which scheme am I
   actually using?" mapping lesson.
6. **Compliance/screening touchpoint.** Sanctions/AML in the lifecycle —
   "Why Is My Payment Stuck? The Screening Step Nobody Talks About."
7. **Smaller:** message versioning (pacs.008.001.08 vs .09), CBPR+/HVPS+ usage
   guidelines, MyStandards, business-vs-message component hierarchy (the
   beat-6→7 bridge), batch booking (`BtchBookg`). Fold into existing lessons or
   the glossary.

---

## 8. Working Agreements

- **One session = one scoped task.** Review existing files before writing code;
  if a prompt is ambiguous between designs or architectures, stop and align
  first. No trial-and-error loops — plan complete logic upfront.
- **Only touch the files a task needs.** Mid-task urges go to §7 / a backlog
  note, not into the current change.
- **No frameworks or external dependencies.** Raw CSS variables + vanilla DOM.
  (Runtime CDN exceptions already in place: marked.js, Decap CMS on /admin.)
- **Data in `data.js`, UI state in `ui.js`, routing in `app.js`, articles in
  `content/`.**
- **Every new UI element inherits the established theme tokens** and the §4
  conventions; no jarring modal popups.
- **A lesson ships only if it passes the §2 acceptance test.**

---

## 9. Full-Stack Architecture & Operations

The academy is a static site plus one service for the thing that needs a server:
translating and checking payment messages.

```
   Browser  ──────────▶  STATIC SITE · GitHub Pages (vanilla HTML/CSS/JS)
                                   │  fetch (CORS)
                                   ▼
                         TRANSLATOR API · Render (Docker, FastAPI)   /ai-api
                           1. rules engine (app/engine): translate + safe repairs, instant
                           2. Google ADK + Gemini: only when the engine declines
                           3. the same checks on every result (validation, pair rules, values)
```

### The Translator service (`/ai-api`)

- **Rules engine** (`app/engine/`): all 16 directions between pacs.008, pacs.004,
  pain.001, pain.008, camt.053/054/056, pacs.002/pain.002 and MT103, MT103 RETN,
  MT101, MT104, MT940, MT900/910, MT192, MT199. An MX carrying several
  transactions becomes one MT per transaction. Values with no place in the target
  are listed as dropped. It declines rather than guesses.
- **AI fallback** (`app/agents.py`): Google ADK agents on Gemini, called only when
  the engine declines or its result breaks a rule the source didn't.
- **Endpoints:** `GET /api/health` (engine + AI state, used by `/status/`),
  `POST /api/check`, `POST /api/translate` (`fix: true` repairs first),
  `POST /api/repair`, and the private `/api/admin/*` used by `/insights/`.
- Details, limits and env vars: `ai-api/README.md`.

The retired Java service was removed during repository cleanup; its source remains in Git history.

### Hosting & services

| Concern | Service | Notes |
|---|---|---|
| Static site | **GitHub Pages** | serves repo root; custom domain via CNAME; `.nojekyll` |
| Site deploy | **GitHub Actions** | `.github/workflows/pages.yml` runs the 3 build scripts |
| Backend | **Render** | Docker, root dir `ai-api`, free plan (sleeps after 15 min idle) |
| Keep-warm / uptime | **UptimeRobot** | pings `/api/health` every 10 min |
| Analytics | **Cloudflare Web Analytics** | cookieless |
| Email capture | **Formspree** | `signup.js`, no backend |
| Markdown / fonts | **marked.js** (CDN) · **Google Fonts** | Inter, Plus Jakarta Sans, Newsreader, JetBrains Mono |
| Domain | **NIXI** (`.in` registry) | `iso20022academy.in` |

### SEO — per-lesson discoverability

`build-seo.js` prerenders a crawlable `/library/<id>/` HTML page for every lesson
(rendering `{{link}}`/`{{embed}}` tokens, tables, lists, and a Related-lessons
block) and emits `sitemap.xml` + `robots.txt`. So each lesson surfaces as its own
Google result — the way a DSA topic does — rather than being trapped behind the
SPA's hash router. These outputs are generated and git-ignored.

### Monitoring & status

`/status/` is a standalone page (outside the SPA) that hits the Translator's
`/api/health` and shows the Website, the Translator (rules engine) with its
response time, and the AI fallback (available, paused at its usage limit, or off).
It auto-refreshes every 60 s.

`/insights/` is the owner-only traffic dashboard: it asks for the admin key and
reads Cloudflare Web Analytics through `/api/admin/*` on the Translator service.

### Operational gotcha — the mount-sync gremlin

When editing from the Windows workspace, the Linux bash mount mirror occasionally
shows a **stale or truncated** copy of a just-edited file (failing `node --check`
on garbage the real file doesn't contain). The **file-tools Read is the source of
truth** for what actually deploys; don't trust a corrupted bash-side read. This
once shipped a broken `samples.js` — the real cause turned out to be a dropped
`window.SampleLibrary = SampleLibrary;` line, not the phantom corruption.
