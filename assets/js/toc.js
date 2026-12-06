// ===========================================================================
// toc.js  —  The Academy Table of Contents (shelf definitions + helpers)
// ===========================================================================
//
// WHAT THIS IS
//   The shelf (level) definitions for every long-form article in /content,
//   plus the lookup helpers the rest of the app uses.
//
// HOW IT RELATES TO data.js (Hybrid model — see docs/HANDBOOK.md)
//   data.js still powers the *interactive* surfaces (Playground, Message
//   Explorer, Glossary, Journey). toc.js + /content power *reading* — the
//   long-form articles. An article can hand off to an interactive surface via
//   an {{embed:...}} token (handled in markdown.js).
//
// THE NUMBERING (university-style difficulty × domain)
//   100  Fundamentals  — banking concepts, money movement, clearing,
//                         correspondent banking. No XML yet.
//   200  Architecture  — the machinery that moves money between and inside
//                         banks: payment systems, the gateway, the hub, the
//                         switch, and the real-time rails. (The BAH /
//                         head.001 envelope lives here too, as a deeper read.)
//   300  Message Deep Dives — the message families that move and confirm a
//                         payment: pain (you instruct your bank), pacs (banks
//                         pay each other), camt (reporting), and head & admi.
//   400  Exceptions    — R-transactions: cancellations (camt.056),
//                         returns (pacs.004), routing failures.
//   500  Case Studies  — end-to-end flows walked message by message.
//   600  Field Guides  — one structured field per read: remittance info,
//                         postal address, LEI, purpose codes, UETR.
//
// ADDING AN ARTICLE (CMS-era: see docs/HANDBOOK.md §6)
//   Drop content/<num>-<slug>.md with a YAML frontmatter block (or publish it
//   via /admin — Decap CMS). The registry (ACADEMY_TOC) is NO LONGER edited by
//   hand: scripts/build-toc.js scans every frontmatter and generates
//   assets/js/toc.data.js on each Netlify deploy (or run
//   `node scripts/build-toc.js` locally). The frontmatter is the single
//   source of truth. This file keeps only the shelf definitions + helpers.
// ---------------------------------------------------------------------------

const ACADEMY_LEVELS = {
    100: {
        name: 'Fundamentals',
        tag: '100 · Fundamentals',
        blurb: 'Follow a payment from instruction to settlement.'
    },
    200: {
        name: 'Architecture',
        tag: '200 · Architecture',
        blurb: 'See how banks route payments and which rules apply.'
    },
    300: {
        name: 'Message Deep Dives',
        tag: '300 · Message Deep Dives',
        blurb: 'Read a payment instruction, a status report, and an account report.'
    },
    400: {
        name: 'Exceptions',
        tag: '400 · Exceptions',
        blurb: 'Work out whether to reject, return, recall, reverse, or investigate.'
    },
    500: {
        name: 'Case Studies',
        tag: '500 · Case Studies',
        blurb: 'Trace a transfer, a payroll run, and a cross-border payment.'
    },
    600: {
        name: 'Field Guides',
        tag: '600 · Field Guides',
        blurb: 'Apply a guideline to remittance, postal addresses, and purpose codes.'
    }
};

// The overview groups lessons without changing their original levels, IDs or URLs.
const ACADEMY_LEARNING = {
    beginner: [
        '101-what-is-money', '102-what-is-a-payment', '105-payment-participants',
        '102-clearing-and-settlement', '103-payment-lifecycle', '209-what-is-iso-20022'
    ],
    workshop: 'follow-a-payment'
};

function isAchLesson(id) { return id.startsWith('ach-'); }

const ACADEMY_RAILS = [
    { name: 'U.S. ACH', description: 'Follow payroll, read an ACH file, and work through returns and reversals.', href: '/payment-rails/ach/' },
    { name: 'Fedwire', description: 'Explore U.S. wire payments and how banks settle them.' }
];

function getAchSections(entries) {
    const sections = [
        { level: 100, name: 'Fundamentals', blurb: 'Follow the people, banks, and events behind an ACH payment.' },
        { level: 200, name: 'ACH in Practice', blurb: 'Open a payment file, check its controls, and trace it back to the instruction.' },
        { level: 300, name: 'Advanced Topics', blurb: 'Handle returns, reversals, and entries that carry no money.' }
    ];
    return sections.map(section => ({
        ...section,
        items: entries.filter(entry => isAchLesson(entry.id) && entry.level === section.level && entry.status !== 'draft')
            .sort((a, b) => a.num - b.num)
    }));
}

function getLibrarySections(entries) {
    return Object.entries(ACADEMY_LEVELS).map(([key, meta]) => {
        const level = Number(key);
        const items = entries.filter(a => a.level === level && !isAchLesson(a.id))
            .sort((a, b) => a.num - b.num);
        return { level, ...meta, items };
    }).filter(section => section.items.length);
}

// The article registry itself (ACADEMY_TOC) lives in assets/js/toc.data.js —
// GENERATED by scripts/build-toc.js from the frontmatter of every /content
// file. index.html loads toc.data.js immediately after this file.

// Convenience lookups used by markdown.js / app.js
function getArticle(id) { return ACADEMY_TOC.find(a => a.id === id) || null; }
function getArticlesByLevel(level) {
    return ACADEMY_TOC.filter(a => a.level === level && !isAchLesson(a.id)).sort((a, b) => a.num - b.num);
}
