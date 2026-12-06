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
        name: 'Payment Fundamentals',
        tag: '100 · Payment Fundamentals',
        blurb: 'Follow a payment from instruction to settlement.'
    },
    200: {
        name: 'Payment Systems & Rules',
        tag: '200 · Payment Systems & Rules',
        blurb: 'See how banks route payments and which rules apply.'
    },
    300: {
        name: 'Reading Payment Messages',
        tag: '300 · Reading Payment Messages',
        blurb: 'Read a payment instruction, a status report, and an account report.'
    },
    400: {
        name: 'When Payments Go Wrong',
        tag: '400 · When Payments Go Wrong',
        blurb: 'Work out whether to reject, return, recall, reverse, or investigate.'
    },
    500: {
        name: 'Worked Payment Examples',
        tag: '500 · Worked Payment Examples',
        blurb: 'Trace a transfer, a payroll run, and a cross-border payment.'
    },
    600: {
        name: 'Usage Guidelines & Payment Fields',
        tag: '600 · Usage Guidelines & Payment Fields',
        blurb: 'Apply a guideline to remittance, postal addresses, and purpose codes.'
    }
};

// The overview groups lessons without changing their original levels, IDs or URLs.
const ACADEMY_LEARNING = {
    beginner: [
        '101-what-is-money', '102-what-is-a-payment', '105-payment-participants',
        '102-clearing-and-settlement', '103-payment-lifecycle', '209-what-is-iso-20022'
    ],
    workshop: 'follow-a-payment',
    sections: [
        {
            id: 'fundamentals', name: 'Fundamentals',
            blurb: 'See how money moves and what payment systems do.',
            lessons: [
                '101-what-is-money', '102-what-is-a-payment', '105-payment-participants',
                '102-clearing-and-settlement', '103-payment-lifecycle', '209-what-is-iso-20022',
                '201-payment-systems', '202-payment-gateway', '203-payment-hub',
                '204-payment-switch', '205-real-time-payments'
            ]
        },
        {
            id: 'practice', name: 'ISO 20022 in Practice',
            blurb: 'Read messages, trace payments, and work through common exceptions.',
            lessons: [
                '305-message-lifecycle', '306-anatomy-of-a-message', '301-pain-family',
                '302-pain-001', '302-pacs-family', '301-pacs-008', '303-camt-family',
                '201-business-application-header', '304-head-admi', '309-the-four-identifiers',
                '310-status-reports', '501-customer-transfer', '502-payroll',
                '407-the-r-transactions-map', '401-reject', '402-return'
            ]
        },
        {
            id: 'advanced', name: 'Advanced Topics',
            blurb: 'Explore cross-border routing, investigations, reconciliation, and field rules.',
            lessons: [
                '101-nostro-vostro', '207-cbpr-and-hvps', '208-the-end-of-mt',
                '311-camt-053-reconciliation', '312-pacs-009-cover', '401-camt-056-cancellation',
                '403-recall', '404-reversal', '405-investigations', '408-reason-codes',
                '409-new-investigations', '503-cross-border-payment', '504-treasury',
                '505-end-to-end-payment-flow', '600-how-to-read-a-usage-guideline',
                '601-remittance-information', '603-structured-addresses', '604-purpose-codes'
            ]
        }
    ]
};

// Keep newly published lessons discoverable until they are assigned a section.
function isAchLesson(id) { return id.startsWith('ach-'); }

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

function getLearningSections(entries) {
    const byId = new Map(entries.filter(entry => !isAchLesson(entry.id)).map(entry => [entry.id, entry]));
    let chapter = 101;
    return ACADEMY_LEARNING.sections.map((section, index) => {
        const items = section.lessons.map(id => {
            const entry = byId.get(id);
            byId.delete(id);
            return entry;
        }).filter(Boolean);
        if (index === ACADEMY_LEARNING.sections.length - 1) items.push(...byId.values());
        return { ...section, items: items.map(entry => ({ ...entry, displayNum: chapter++ })) };
    });
}

// The article registry itself (ACADEMY_TOC) lives in assets/js/toc.data.js —
// GENERATED by scripts/build-toc.js from the frontmatter of every /content
// file. index.html loads toc.data.js immediately after this file.

// Convenience lookups used by markdown.js / app.js
function getArticle(id) { return ACADEMY_TOC.find(a => a.id === id) || null; }
function getArticlesByLevel(level) {
    return ACADEMY_TOC.filter(a => a.level === level && !isAchLesson(a.id)).sort((a, b) => a.num - b.num);
}
