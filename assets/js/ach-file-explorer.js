/* Browser-only inspection of fixed-width U.S. ACH files. */
const AchFileExplorer = (() => {
    const limit = 256 * 1024;
    const pageSize = 24;
    const standard = new Set(['PPD', 'CCD']);
    const debitCodes = new Set(['27', '37']);
    const creditCodes = new Set(['22', '32']);
    const digits = /^\d+$/;
    const returnFields = [['Record type', 1], ['Addenda type', 2], ['Return reason', 3], ['Original trace', 15], ['Date of death', 6], ['Original receiving DFI', 8], ['Additional information', 44], ['Return trace', 15]];
    const nocFields = [['Record type', 1], ['Addenda type', 2], ['Change code', 3], ['Original trace', 15], ['Reserved', 6], ['Original receiving DFI', 8], ['Corrected data', 29], ['Reserved', 15], ['Change trace', 15]];
    const fileStages = [
        ['1', 'File header'], ['5', 'Batch header'], ['6', 'Entries'], ['7', 'Addenda'], ['8', 'Batch control'], ['9', 'File control']
    ];
    const money = cents => typeof cents === 'bigint'
        ? '$' + (cents / 100n).toLocaleString('en-US') + '.' + String(cents % 100n).padStart(2, '0')
        : '—';

    function splitRecords(text) {
        const content = text.replace(/^\uFEFF/, '');
        if (!content.trim()) return [];
        const lines = content.split(/\r\n|\r|\n/);
        while (lines.at(-1) === '') lines.pop();
        if (lines.length === 1 && content.length > 94 && content.length % 94 === 0) {
            return content.match(/[\s\S]{94}/g);
        }
        return lines;
    }

    function analyze(lines, recordType, routingDigit) {
        const issues = [];
        const records = [];
        const batches = [];
        const traceIndex = new Map();
        let batch = null;
        let entry = null;
        let control = null;
        let count = 0;
        let declaredDebit = 0n;
        let declaredCredit = 0n;
        let declaredHash = 0n;
        let batchControlsValid = true;
        const issue = (index, text, warning = false) => issues.push({ index, text, warning });
        const compare = (row, start, end, expected, label) => {
            const value = row.raw.slice(start - 1, end);
            if (!digits.test(value) || BigInt(value) !== BigInt(expected)) {
                issue(row.index, label + ': recorded ' + (value.trim() || 'blank') + ', expected ' + expected + '.');
            }
        };
        if (recordType(lines[0]) !== '1') issue(0, 'The first record should be type 1.');
        lines.forEach((raw, index) => {
            const type = recordType(raw);
            const row = { raw, index, type, batch, entry, label: '' };
            records.push(row);
            if (raw.length !== 94) issue(index, 'Expected 94 characters. Found ' + raw.length + '. Preserve trailing spaces.');
            if (/[^\x20-\x7E]/.test(raw)) issue(index, 'The record contains characters outside printable ASCII.');
            if (type !== 'padding' && control) issue(index, 'Only padding should follow the file control.');
            switch (type) {
                case '1':
                    row.label = raw.slice(40, 63).trim();
                    if (index !== 0) issue(index, 'The file header belongs on the first line.');
                    if (raw.slice(1, 3) !== '01' || raw.slice(34, 40) !== '094101') issue(index, 'Check priority 01, record size 094, blocking factor 10 and format code 1.');
                    break;
                case '5':
                    if (batch) issue(index, 'The previous batch has no type 8 control.');
                    batch = { index, sec: raw.slice(50, 53), number: raw.slice(87, 94), service: raw.slice(1, 4), count: 0, entries: 0, hash: 0n, credit: 0n, debit: 0n, totalsKnown: true };
                    batches.push(batch);
                    row.batch = batch;
                    entry = null;
                    row.label = [batch.sec, raw.slice(53, 63).trim()].filter(Boolean).join(' · ');
                    if (!standard.has(batch.sec)) {
                        batch.totalsKnown = false;
                        issue(index, 'Entry-level decoding and amount checks cover ordinary PPD and CCD. Review the ' + (batch.sec.trim() || 'applicable') + ' layout separately.', true);
                    }
                    if (!['200', '220', '225'].includes(batch.service)) issue(index, 'Use a batch service class of 200, 220 or 225.');
                    break;
                case '6': {
                    count++;
                    row.entry = null;
                    entry = row;
                    const trace = raw.slice(79, 94);
                    if (trace.length === 15 && digits.test(trace)) {
                        if (!traceIndex.has(trace)) traceIndex.set(trace, []);
                        traceIndex.get(trace).push(index);
                    }
                    if (!batch) {
                        issue(index, 'An entry must be inside a batch.');
                        break;
                    }
                    batch.count++;
                    batch.entries++;
                    if (batch.sec === 'IAT') {
                        batch.hashKnown = false;
                        break;
                    }
                    const routing = raw.slice(3, 11);
                    const checkDigit = raw[11];
                    if (/^\d{8}$/.test(routing)) batch.hash += BigInt(routing);
                    else batch.hashKnown = false;
                    if (!standard.has(batch.sec)) break;
                    row.label = raw.slice(54, 76).trim();
                    if (!/^\d{8}$/.test(routing) || routingDigit(routing) !== checkDigit) issue(index, 'Receiving routing number fails its check digit.');
                    const code = raw.slice(1, 3);
                    const amount = raw.slice(29, 39);
                    if (!/^\d{10}$/.test(amount)) {
                        batch.totalsKnown = false;
                        issue(index, 'The amount field must contain ten digits in cents.');
                    }
                    if (debitCodes.has(code) || creditCodes.has(code)) {
                        const side = debitCodes.has(code) ? 'debit' : 'credit';
                        if (/^\d{10}$/.test(amount)) batch[side] += BigInt(amount);
                        if ((side === 'debit' && batch.service === '220') || (side === 'credit' && batch.service === '225')) issue(index, 'The entry direction conflicts with the batch service class.');
                    } else {
                        batch.totalsKnown = false;
                        issue(index, 'Transaction code ' + (code || 'unknown') + ' is outside the ordinary checking and savings payment amount checks.', true);
                    }
                    if (raw[78] !== (lines[index + 1]?.startsWith('7') ? '1' : '0')) issue(index, 'The addenda indicator disagrees with the following record.');
                    break;
                }
                case '7':
                    count++;
                    if (batch) batch.count++;
                    if (!entry || !batch || !['6', '7'].includes(records[index - 1]?.type)) issue(index, 'Addenda must follow an entry or another record belonging to that entry.');
                    row.label = raw.slice(1, 3) === '99' ? 'Return · ' + raw.slice(3, 6) : 'Type ' + raw.slice(1, 3);
                    break;
                case '8': {
                    if (!batch) issue(index, 'This batch control needs a batch header.');
                    else {
                        if (!batch.entries) issue(index, 'The batch has no entries.');
                        compare(row, 5, 10, batch.count, 'Batch entry/addenda count');
                        if (batch.hashKnown !== false) compare(row, 11, 20, batch.hash % 10000000000n, 'Batch entry hash');
                        if (batch.totalsKnown) {
                            compare(row, 21, 32, batch.debit, 'Batch debit total (cents)');
                            compare(row, 33, 44, batch.credit, 'Batch credit total (cents)');
                        }
                        if (batch.service !== raw.slice(1, 4)) issue(index, 'Service class differs from the batch header.');
                        if (batch.number !== raw.slice(87, 94)) issue(index, 'Batch number differs from the batch header.');
                    }
                    const totals = [raw.slice(10, 20), raw.slice(20, 32), raw.slice(32, 44)];
                    if (totals.every(value => digits.test(value))) {
                        declaredHash += BigInt(totals[0]);
                        declaredDebit += BigInt(totals[1]);
                        declaredCredit += BigInt(totals[2]);
                    } else {
                        batchControlsValid = false;
                        issue(index, 'Batch hash, debit, and credit totals must be numeric.');
                    }
                    batch = null;
                    entry = null;
                    break;
                }
                case '9':
                    control ??= row;
                    if (batch) issue(index, 'Close the open batch before the file control.');
                    compare(row, 2, 7, batches.length, 'File batch count');
                    compare(row, 8, 13, Math.ceil(lines.length / 10), 'File block count');
                    compare(row, 14, 21, count, 'File entry/addenda count');
                    if (batchControlsValid) {
                        compare(row, 22, 31, declaredHash % 10000000000n, 'File hash versus batch controls');
                        compare(row, 32, 43, declaredDebit, 'File debit total versus batch controls (cents)');
                        compare(row, 44, 55, declaredCredit, 'File credit total versus batch controls (cents)');
                    }
                    break;
                case 'padding':
                    if (!control) issue(index, 'Padding belongs after the file control.');
                    break;
                default:
                    issue(index, 'Unrecognized record type.');
            }
        });
        if (!batches.length) issue(0, 'No batch headers were found.');
        if (batch) issue(batch.index, 'The batch has no type 8 control.');
        if (!control) issue(lines.length - 1, 'No type 9 file control was found.');
        if (lines.length % 10) issue(lines.length - 1, 'The file has a partial block. Check the receiving bank’s padding requirements.', true);
        const numeric = value => value && digits.test(value) ? BigInt(value) : null;
        return { records, batches, issues, traceIndex,
            credit: numeric(control?.raw.slice(43, 55)), debit: numeric(control?.raw.slice(31, 43)) };
    }

    function multiBatch(payroll, invoice, type05) {
        const base = payroll(false);
        const original = invoice.slice(3, 11);
        const secondHeader = base[1].slice(0, 50) + 'CCD' + 'VENDOR    ' + base[1].slice(63, 87) + '0000002';
        const amount = Number(invoice.slice(29, 39));
        const hash = String(Number(original)).padStart(10, '0');
        const secondControl = '8220000002' + hash + '000000000000' + String(amount).padStart(12, '0') + base[4].slice(44, 87) + '0000002';
        const credit = Number(base[5].slice(43, 55)) + amount;
        const combinedHash = (Number(base[5].slice(21, 31)) + Number(original)) % 1e10;
        const fileControl = '900000200000100000004' + String(combinedHash).padStart(10, '0') + '000000000000' + String(credit).padStart(12, '0') + base[5].slice(55);
        return [...base.slice(0, 5), secondHeader, invoice, type05, secondControl, fileControl];
    }
    function mount(root, model) {
        const { payroll, invoice, addenda, layouts, names, recordType, routingDigit, escape } = model;
        const samples = {
            payroll: { label: 'Balanced payroll', data: () => payroll(false) },
            broken: { label: 'Payroll with control errors', data: () => payroll(true) },
            combined: { label: 'Payroll + Invoice 0042', data: () => multiBatch(payroll, invoice, addenda) }
        };
        const lessonFor = {
            1: ['ach-file-headers', 'Learn how file headers work'],
            5: ['ach-file-headers', 'Learn how batch headers work'],
            6: ['ach-entry-addenda', 'Read entry details'],
            7: ['ach-entry-addenda', 'Read entry addenda'],
            8: ['ach-file-controls', 'Learn the control calculations'],
            9: ['ach-file-controls', 'Learn the control calculations']
        };
        const link = (url, label) => '<a class="emerald-link" href="' + url + '">' + label + '</a>';
        const button = (label, attrs = '') => '<button class="ach-select" type="button" ' + attrs + '>' + label + '</button>';
        root.innerHTML = '<header class="payroll-heading"><a class="emerald-link ach-back" href="/payment-rails/ach/">← Back to U.S. ACH</a>' +
            '<h1 class="section-title">ACH File Explorer</h1><p>Open a sample or your own file, then follow its records from header to control totals.</p></header>' +
            '<section class="ax-overview" aria-label="File overview"><div class="ax-toolbar"><label for="ax-sample">Training sample</label>' +
            '<select id="ax-sample">' + Object.entries(samples).map(([id, sample]) => '<option value="' + id + '">' + sample.label + '</option>').join('') + '</select>' +
            '<button class="emerald-link" id="ax-open" type="button">Open local file</button><input id="ax-local" type="file" hidden accept=".ach,.nacha,.txt,.dat,text/plain">' +
            button('Paste records', 'id="ax-paste"') + '<a class="emerald-link" id="ax-download" download>Download sample</a></div>' +
            '<div class="ax-source"><p id="ax-source"></p><span>Files stay in this browser · 256 KB limit</span></div>' +
            '<dl class="ax-metrics" id="ax-metrics"></dl>' +
            '<nav class="ax-strand" aria-label="Jump to record type">' + fileStages.map(([type, name]) =>
                '<button type="button" data-type="' + type + '"><span>' + type + '</span><strong>' + name + '</strong><small></small></button>').join('') + '</nav></section>' +
            '<p id="ax-notice" class="ax-notice" role="status"></p>' +
            '<div class="ax-workspace"><section class="ax-panel ax-index" aria-labelledby="ax-index-title">' +
            '<h2 id="ax-index-title">Record index</h2><label for="ax-batch">Batch</label><select id="ax-batch"></select>' +
            '<label for="ax-query">Find a record</label><input type="search" id="ax-query" placeholder="Trace, name, record type…" />' +
            '<div id="ax-records" class="ax-records"></div><div class="ax-pagination">' +
            button('←', 'id="ax-prev" aria-label="Previous records"') + '<span id="ax-range"></span>' +
            button('→', 'id="ax-next" aria-label="Next records"') + '</div></section>' +
            '<section class="ax-panel ax-inspector" id="ax-inspector" aria-labelledby="ax-record-title"><div id="ax-record"></div></section>' +
            '<section class="ax-panel ax-checks" aria-labelledby="ax-check-title"><h2 id="ax-check-title">File checks</h2>' +
            '<p class="ax-muted">Structure and control totals. Entry amounts and routing checks cover ordinary PPD and CCD.</p><div id="ax-issues"></div></section></div>' +
            '<section class="ax-learning" aria-labelledby="ax-learning-title"><h2 id="ax-learning-title">Related ACH lessons and tools</h2>' +
            '<div class="ach-actions">' + link('/library/ach-read-first-file/', 'Read Your First ACH File') +
            link('/payment-rails/ach/payroll-journey/', 'Follow the Payroll Journey') +
            link('/payment-rails/ach/iso-bridge/', 'See how Invoice 0042 maps to ACH') +
            link('/workshop/ach-fix-payroll/', 'Fix the Payroll File') +
            link('https://achdevguide.nacha.org/ach-file-details', 'Nacha file details') + '</div></section>' +
            '<dialog class="ax-dialog" aria-labelledby="ax-paste-title"><form><h2 id="ax-paste-title">Paste ACH records</h2>' +
            '<label for="ax-input">Preserve the spaces in each fixed-width record.</label><textarea id="ax-input" rows="7" required spellcheck="false"></textarea>' +
            '<div class="ach-actions"><button type="submit" class="emerald-link">Inspect records</button>' +
            button('Cancel', 'id="ax-cancel"') + '</div><p id="ax-paste-error" role="status"></p></form></dialog>';

        const get = id => root.querySelector('#ax-' + id);
        const all = selector => [...root.querySelectorAll(selector)];
        const dialog = root.querySelector('dialog');
        let file;
        let selection = 0;
        let currentPage = 0;
        let readSequence = 0;
        const typeName = row => names[row.type] || 'Unknown record';

        function fieldsFor(row) {
            const prefix = row.raw.slice(0, 3);
            const common = row.batch && standard.has(row.batch.sec);
            const layout = row.type === '7' ? prefix === '799' && common ? returnFields
                : prefix === '798' && common ? nocFields
                : prefix === '705' && common ? layouts[7] : [['Record type', 1], ['Addenda type', 2], ['Addenda data', 91]]
                : ((row.type === '6' || row.type === '5') && !common) || (row.type === '8' && row.batch?.sec === 'IAT')
                    ? [['Record type', 1], ['Record data', 93]]
                    : (layouts[row.type] || [['Raw record', 94]]);
            let end = 0;
            const fields = layout.map(([name, length]) => {
                const field = { name, start: end + 1, end: end + length, value: row.raw.slice(end, end + length) };
                end += length;
                return field;
            });
            if (row.raw.length > end) fields.push({ name: 'Extra characters', start: end + 1, end: row.raw.length, value: row.raw.slice(end) });
            return fields;
        }

        function focusDetail() {
            get('record-title').focus({ preventScroll: true });
            if (window.matchMedia('(max-width: 760px)').matches) get('inspector').scrollIntoView({ block: 'start' });
        }

        function selectRecord(index, focus = false) {
            selection = index;
            const row = file.records[index];
            all('.ax-strand button').forEach(button => {
                if (button.dataset.type === row.type) button.setAttribute('aria-current', 'true');
                else button.removeAttribute('aria-current');
            });
            all('#ax-records button').forEach(button => button.setAttribute('aria-current', Number(button.dataset.record) === index ? 'true' : 'false'));
            const fields = fieldsFor(row);
            const lesson = lessonFor[row.type];
            const match = row.raw.startsWith('799') || row.raw.startsWith('798')
                ? file.traceIndex.get(row.raw.slice(6, 21))?.filter(i => i !== row.entry?.index) || []
                : [];
            const related = [
                row.entry && [row.entry.index, 'Inspect associated entry'],
                match.length === 1 && [match[0], 'Match original trace'],
                row.batch && row.batch.index !== index && [row.batch.index, 'Inspect batch header']
            ].filter(Boolean);
            get('record').innerHTML =
                '<div class="ax-inspector-head"><div><p class="ax-mono">Record ' + (index + 1) + ' / ' + file.records.length + '</p>' +
                '<h2 id="ax-record-title" tabindex="-1">' + typeName(row) + '</h2></div>' +
                '<span class="ax-chip">' + row.raw.length + ' characters</span></div>' +
                '<div class="ax-byte-wrap" tabindex="0" aria-label="Raw fixed-width record"><div class="ax-bytes">' +
                fields.map(({ name, start, end, value }, i) => '<button type="button" data-field="' + i + '" title="' +
                    escape(name + ' · columns ' + start + '–' + end) + '" aria-pressed="false">' +
                    escape(value || '—') + '</button>').join('') + '</div></div>' +
                '<div id="ax-field-detail" class="ax-field-detail" aria-live="polite"></div>' +
                '<div class="ax-field-grid">' + fields.map(({ name, start, end, value }, i) =>
                    '<button type="button" data-field="' + i + '" aria-pressed="false"><span>' + escape(name) +
                    '</span><small>' + start + '–' + end + '</small><code>' + escape(value.trim() || 'blank') + '</code></button>').join('') + '</div>' +
                '<div class="ach-actions">' + related.map(([to, label]) => button(label, 'data-jump="' + to + '"')).join('') +
                (lesson ? link('/library/' + lesson[0] + '/', lesson[1]) : '') + '</div>';
            function selectField(i, source) {
                const field = fields[i];
                all('#ax-record [data-field]').forEach(node => node.setAttribute('aria-pressed', Number(node.dataset.field) === i));
                get('field-detail').innerHTML = '<strong>' + escape(field.name) + '</strong><span>Columns ' + field.start + '–' + field.end +
                    '</span><code>' + escape(field.value.trim() || 'blank') + '</code>';
                if (source?.closest('.ax-field-grid')) {
                    const byte = get('record').querySelector('.ax-bytes [data-field="' + i + '"]');
                    const scroller = byte.closest('.ax-byte-wrap');
                    scroller.scrollLeft += byte.getBoundingClientRect().left - scroller.getBoundingClientRect().left - 12;
                }
            }
            get('record').onclick = event => {
                const field = event.target.closest('button[data-field]');
                const jump = event.target.closest('button[data-jump]');
                if (field) selectField(Number(field.dataset.field), field);
                if (jump) jumpTo(Number(jump.dataset.jump));
            };
            selectField(fields.length > 1 ? 1 : 0);
            if (focus) focusDetail();
        }

        function renderIndex() {
            const value = get('query').value.trim().toLowerCase();
            const batch = get('batch').value;
            const filtered = file.records.filter(row => (batch === 'all' || String(row.batch?.index) === batch) &&
                (!value || [row.raw.trim(), typeName(row), row.label].some(item => item.toLowerCase().includes(value))));
            const last = Math.max(0, Math.ceil(filtered.length / pageSize) - 1);
            currentPage = Math.min(currentPage, last);
            const start = currentPage * pageSize;
            const visible = filtered.slice(start, start + pageSize);
            get('records').innerHTML = visible.length ? visible.map(row => '<button type="button" data-record="' + row.index +
                '" aria-current="' + (row.index === selection) + '"><span class="ax-type">' + escape(row.type === 'padding' ? '9×' : row.type || '?') +
                '</span><span><strong>' + typeName(row) + '</strong><small>' + escape(row.label || (row.batch ? 'Batch ' + row.batch.number : '')) +
                '</small></span><em>' + (row.index + 1) + '</em></button>').join('') : '<p class="ax-muted">No records match.</p>';
            get('range').textContent = filtered.length ? (start + 1) + '–' + (start + visible.length) + ' of ' + filtered.length : '0 records';
            get('prev').disabled = currentPage === 0;
            get('next').disabled = currentPage === last;
        }

        function jumpTo(index) {
            get('batch').value = 'all';
            get('query').value = '';
            currentPage = Math.floor(index / pageSize);
            selectRecord(index, true);
            renderIndex();
        }

        function showFile(lines, label, sample) {
            file = analyze(lines, recordType, routingDigit);
            const flags = file.issues.filter(item => !item.warning).length;
            const notes = file.issues.length - flags;
            get('notice').textContent = '';
            get('source').textContent = label;
            get('download').hidden = !sample;
            if (sample) {
                get('download').href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(lines.join('\r\n') + '\r\n');
                get('download').download = 'academy-' + sample + '.ach';
            } else get('download').removeAttribute('href');
            get('metrics').innerHTML = [
                ['Records', lines.length], ['Batches', file.batches.length], ['Declared credits', money(file.credit)],
                ['Declared debits', money(file.debit)], ['Findings', flags + ' errors' + (notes ? ' · ' + notes + ' notes' : '')]
            ].map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('');
            all('.ax-strand button').forEach(button => {
                const count = file.records.filter(row => row.type === button.dataset.type).length;
                button.disabled = count === 0;
                button.querySelector('small').textContent = count + (count === 1 ? ' record' : ' records');
            });
            get('batch').innerHTML = '<option value="all">All records</option>' + file.batches.map((batch, i) =>
                '<option value="' + batch.index + '">Batch ' + (i + 1) + ' · ' + escape(batch.sec.trim() || 'Unknown SEC') + '</option>').join('');
            const shown = file.issues.slice(0, 100);
            get('issues').innerHTML = shown.length ? '<ul>' + shown.map(item => '<li><button type="button" data-issue="' + item.index +
                '"><span class="ax-issue-tag">' + (item.warning ? 'Review' : 'Mismatch') + ' · Record ' + (item.index + 1) +
                '</span><span>' + escape(item.text) + '</span></button></li>').join('') + '</ul>' +
                (file.issues.length > shown.length ? '<p class="ax-muted">Showing the first 100 findings.</p>' : '') :
                '<p class="ax-pass">No issues in the checks run.</p>';
            get('query').value = '';
            currentPage = 0;
            selectRecord(0);
            renderIndex();
        }

        function showSample() {
            readSequence++;
            const id = get('sample').value;
            showFile(samples[id].data(), samples[id].label, id);
        }

        function openText(text, label) {
            if (new Blob([text]).size > limit) return 'Choose an ACH file under 256 KB.';
            const lines = splitRecords(text);
            if (!lines.length) return 'Add at least one ACH record.';
            if (lines.length > 2700) return 'Use a file with at most 2,700 records.';
            showFile(lines, label);
            get('sample').value = '';
            return '';
        }
        get('sample').addEventListener('change', showSample);
        get('open').addEventListener('click', () => get('local').click());
        get('local').addEventListener('change', async () => {
            const upload = get('local').files[0];
            get('local').value = '';
            if (!upload) return;
            const sequence = ++readSequence;
            if (upload.size > limit) {
                get('notice').textContent = 'Choose an ACH file under 256 KB.';
                return;
            }
            try {
                const data = await upload.text();
                if (sequence === readSequence && root.isConnected) get('notice').textContent = openText(data, upload.name);
            } catch {
                if (sequence === readSequence && root.isConnected) get('notice').textContent = 'The file could not be read.';
            }
        });
        get('paste').addEventListener('click', () => {
            get('paste-error').textContent = '';
            dialog.showModal();
        });
        get('cancel').addEventListener('click', () => dialog.close());
        dialog.addEventListener('close', () => { get('input').value = ''; });
        dialog.querySelector('form').addEventListener('submit', event => {
            event.preventDefault();
            const error = openText(get('input').value, 'Pasted ACH records');
            get('paste-error').textContent = error;
            if (!error) {
                readSequence++;
                dialog.close();
            }
        });
        get('query').addEventListener('input', () => { currentPage = 0; renderIndex(); });
        get('batch').addEventListener('change', () => { currentPage = 0; renderIndex(); });
        get('records').addEventListener('click', event => {
            const row = event.target.closest('button[data-record]');
            if (row) selectRecord(Number(row.dataset.record), true);
        });
        get('issues').addEventListener('click', event => {
            const issue = event.target.closest('button[data-issue]');
            if (issue) jumpTo(Number(issue.dataset.issue));
        });
        get('prev').addEventListener('click', () => { currentPage--; renderIndex(); });
        get('next').addEventListener('click', () => { currentPage++; renderIndex(); });
        all('.ax-strand button').forEach(button => button.addEventListener('click', () => {
            const first = file.records.find(row => row.type === button.dataset.type);
            if (first) jumpTo(first.index);
        }));
        showSample();
    }

    return { mount };
})();
