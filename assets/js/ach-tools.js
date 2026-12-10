/* Training examples for U.S. ACH. Record positions are one-based in the UI. */
const AchTools = (() => {
    const activities = [
        ['/payment-rails/ach/payroll-journey/', 'ACH Payroll Journey', 'Step through the payroll file, settlement, an employee credit, and one returned salary.'],
        ['/payment-rails/ach/explorer/', 'ACH File Explorer', 'Inspect a payroll file one record at a time and see why a batch fails its checks.'],
        ['/payment-rails/ach/iso-bridge/', 'From ISO 20022 to ACH', 'Follow Invoice 0042 from a pain.001 instruction into an ACH entry and addenda.'],
        ['/workshop/ach-fix-payroll/', 'Fix the Payroll File', 'Recalculate the control fields without changing anyone’s pay.'],
        ['/workshop/ach-return-reversal-noc/', 'Return, Reversal, or NOC?', 'Choose what to do with a closed account, a duplicate credit, or corrected account details.']
    ];

    const layouts = {
        1: [['Record type', 1], ['Priority code', 2], ['Immediate destination', 10], ['Immediate origin', 10], ['Creation date', 6], ['Creation time', 4], ['File ID modifier', 1], ['Record size', 3], ['Blocking factor', 2], ['Format code', 1], ['Destination name', 23], ['Origin name', 23], ['Reference code', 8]],
        5: [['Record type', 1], ['Service class', 3], ['Company name', 16], ['Discretionary data', 20], ['Company ID', 10], ['SEC code', 3], ['Entry description', 10], ['Descriptive date', 6], ['Effective entry date', 6], ['Settlement date', 3], ['Originator status', 1], ['Originating DFI ID', 8], ['Batch number', 7]],
        6: [['Record type', 1], ['Transaction code', 2], ['Receiving DFI ID', 8], ['Routing check digit', 1], ['Account', 17], ['Amount in cents', 10], ['Individual or company ID', 15], ['Receiver name', 22], ['Discretionary data', 2], ['Addenda indicator', 1], ['Trace number', 15]],
        7: [['Record type', 1], ['Addenda type', 2], ['Payment-related information', 80], ['Addenda sequence', 4], ['Entry detail sequence', 7]],
        8: [['Record type', 1], ['Service class', 3], ['Entry and addenda count', 6], ['Entry hash', 10], ['Debit total in cents', 12], ['Credit total in cents', 12], ['Company ID', 10], ['Message authentication code', 19], ['Reserved', 6], ['Originating DFI ID', 8], ['Batch number', 7]],
        9: [['Record type', 1], ['Batch count', 6], ['Block count', 6], ['Entry and addenda count', 8], ['Entry hash', 10], ['Debit total in cents', 12], ['Credit total in cents', 12], ['Reserved', 39]],
        padding: [['Padding', 94]]
    };
    const number = (value, width) => String(value).padStart(width, '0');
    const pack = (type, values) => layouts[type].map(([, width], i) => values[i].padEnd(width)).join('');
    const names = { 1: 'File header', 5: 'Batch header', 6: 'Entry detail', 7: 'Addenda', 8: 'Batch control', 9: 'File control', padding: 'Padding' };
    const recordType = line => /^9{94}$/.test(line) ? 'padding' : line[0];
    const fields = line => {
        let offset = 0;
        return layouts[recordType(line)].map(([name, width]) => {
            const field = { name, start: offset + 1, end: offset + width, value: line.slice(offset, offset + width) };
            offset += width;
            return field;
        });
    };
    const values = line => Object.fromEntries(fields(line).map(({ name, value }) => [name, value]));
    const origin = '12345678';
    const routingDigit = id => String((10 - [...id].reduce((sum, digit, i) => sum + digit * [3, 7, 1][i % 3], 0) % 10) % 10);
    const trace = seq => origin + number(seq, 7);
    const entry = (code, routing, account, cents, id, name, addenda, seq) =>
        pack(6, ['6', code, routing, routingDigit(routing), account, number(cents, 10), id, name, '', addenda, trace(seq)]);

    const summarize = records => {
        const summary = { count: records.length, hash: 0, debit: 0, credit: 0 };
        for (const line of records.filter(record => recordType(record) === '6')) {
            const detail = values(line);
            summary.hash += Number(detail['Receiving DFI ID']);
            const side = ['27', '37'].includes(detail['Transaction code']) ? 'debit' : 'credit';
            summary[side] += Number(detail['Amount in cents']);
        }
        summary.hash %= 10 ** 10;
        return summary;
    };

    const company = '1998765432';
    const employees = [
        entry('22', '23456789', '0000012345', 120000, 'EMP-001', 'MAYA PATEL', '0', 1),
        entry('32', '34567890', '0000067890', 150000, 'EMP-002', 'JORDAN LEE', '0', 2)
    ];
    const totals = summarize(employees);
    const incorrect = { count: 3, credit: 250000 };
    const payroll = broken => {
        const { count, credit } = broken ? incorrect : totals;
        return [
            pack(1, ['1', '01', ' 23456789' + routingDigit('23456789'), ' ' + origin + routingDigit(origin), '261203', '0900', 'A', '094', '10', '1', 'TRAINING ACH OPERATOR', 'TRAINING BANK', '']),
            pack(5, ['5', '220', 'EXAMPLE CO', '', company, 'PPD', 'PAYROLL', '', '261204', '', '1', origin, '0000001']),
            ...employees,
            pack(8, ['8', '220', number(count, 6), number(totals.hash, 10), number(totals.debit, 12), number(credit, 12), company, '', '', origin, '0000001']),
            pack(9, ['9', '000001', '000001', number(totals.count, 8), number(totals.hash, 10), number(totals.debit, 12), number(totals.credit, 12), '']),
            ...Array(4).fill('9'.repeat(94))
        ];
    };

    const escape = value => String(value).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
    function activitiesHtml() {
        return activities.map(([url, title, description]) => '<a class="learn-card ach-card" href="' + url + '"><strong>' + title + ' &rarr;</strong><span>' + description + '</span></a>').join('');
    }

    function header(title, description) {
        return '<a class="emerald-link ach-back" href="/payment-rails/ach/">&larr; Back to U.S. ACH</a><header class="academy-home-intro"><h1 class="section-title">' + title + '</h1><p class="section-description">' + description + '</p></header>';
    }

    function checks(lines) {
        const batch = values(lines[4]);
        const file = values(lines[5]);
        const actual = summarize(lines.slice(2, 4));
        const controls = (control, scope) => [
            [scope + ' entry and addenda count', Number(control['Entry and addenda count']), actual.count],
            [scope + ' entry hash', Number(control['Entry hash']), actual.hash],
            [scope + ' debit total (cents)', Number(control['Debit total in cents']), actual.debit],
            [scope + ' credit total (cents)', Number(control['Credit total in cents']), actual.credit]
        ];
        return [
            ['94-character records', lines.filter(line => line.length === 94).length, lines.length],
            ['Batch service class', batch['Service class'], values(lines[1])['Service class']],
            ...controls(batch, 'Batch'),
            ...controls(file, 'File'),
            ['File batch count', Number(file['Batch count']), lines.filter(line => recordType(line) === '5').length],
            ['File block count', Number(file['Block count']), lines.length / 10]
        ].map(([label, found, expected]) => '<li><strong>' + (found === expected ? 'Pass' : 'Mismatch') +
            '</strong> · ' + label + ' · recorded ' + found + (found === expected ? '' : ', expected ' + expected) + '</li>').join('');
    }

    function mountExplorer(root) {
        root.innerHTML = header('ACH File Explorer', 'A company sends two payroll credits in one batch. Read the fixed-width records, then switch files to see what happens when two control fields disagree with the entries.') +
            '<div class="ach-actions"><label for="ach-file">Sample file</label><select id="ach-file"><option value="valid">Balanced payroll</option><option value="broken">Payroll with control errors</option></select><a class="emerald-link" id="ach-download" download>Download sample</a></div>' +
            '<p>Synthetic training records. The checks below cover this single-batch example.</p>' +
            '<div id="ach-record-buttons" class="ach-actions" role="group" aria-label="File records"></div>' +
            '<section class="ach-panel" id="ach-record-detail" aria-labelledby="ach-record-title"></section>' +
            '<section class="ach-panel" aria-labelledby="ach-check-title"><h2 id="ach-check-title">File checks</h2><ul id="ach-checks"></ul></section>' +
            '<div class="ach-actions"><a class="emerald-link" href="/workshop/ach-fix-payroll/">Try fixing the payroll file &rarr;</a><a class="emerald-link" href="https://achdevguide.nacha.org/ach-file-details">Nacha ACH file details</a></div>';

        const picker = root.querySelector('#ach-file');
        const buttons = root.querySelector('#ach-record-buttons');
        const detail = root.querySelector('#ach-record-detail');
        let selected = 0;
        let lines;
        function showRecord() {
            const line = lines[selected];
            buttons.querySelectorAll('button').forEach((button, index) => button.setAttribute('aria-pressed', index === selected));
            detail.innerHTML = '<h2 id="ach-record-title">' + names[recordType(line)] + ' · Record ' + (selected + 1) +
                '</h2><pre tabindex="0"><code>' + escape(line) + '</code></pre><dl class="ach-fields">' +
                fields(line).map(({name, start, end, value}) => '<div><dt>' + name + ' <small>(' + start +
                    (start === end ? '' : '–' + end) + ')</small></dt><dd><code>' + (escape(value.trim()) || 'blank') + '</code></dd></div>').join('') + '</dl>';
        }
        function showFile() {
            const broken = picker.value === 'broken';
            lines = payroll(broken);
            const download = root.querySelector('#ach-download');
            download.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(lines.join('\r\n') + '\r\n');
            download.download = broken ? 'training-payroll-with-errors.ach' : 'training-payroll.ach';
            buttons.innerHTML = lines.map((line, index) => '<button type="button" class="ach-select">' + (index + 1) +
                ' · ' + names[recordType(line)] + '</button>').join('');
            buttons.querySelectorAll('button').forEach((button, index) => button.addEventListener('click', () => {
                selected = index;
                showRecord();
            }));
            root.querySelector('#ach-checks').innerHTML = checks(lines);
            showRecord();
        }
        picker.addEventListener('change', showFile);
        showFile();
    }

    function mountRepair(root) {
        root.innerHTML = '<div class="ach-tool">' + header('Fix the Payroll File', 'The payroll file contains the right payments, but the batch control record contains two wrong totals. Repair the control fields so they agree with the entries.') +
            '<section class="ach-panel"><h2>Employee credits</h2><ul>' + employees.map(line => {
                const detail = values(line);
                return '<li>' + escape(detail['Receiver name'].trim()) + ' · ' +
                    (Number(detail['Amount in cents']) / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' }) + '</li>';
            }).join('') + '</ul><p>There are no addenda in this batch. Express the credit total in cents.</p></section>' +
            '<form class="ach-panel"><h2>Batch control</h2><div class="ach-repair-inputs"><label>Entry and addenda count<input name="count" type="number" min="0" step="1" required value="' + incorrect.count +
            '"></label><label>Credit total in cents<input name="credit" type="number" min="0" step="1" required value="' + incorrect.credit +
            '"></label></div><button class="learn-hero-cta learn-hero-cta-primary" type="submit">Check my repair</button><p role="status"></p></form>' +
            '<div class="ach-actions"><a class="emerald-link" href="/payment-rails/ach/explorer/">Inspect the file in the Explorer</a><a class="emerald-link" href="/workshop/ach-return-reversal-noc/">Try the ACH exceptions workshop</a><a class="emerald-link" href="/workshop/">All workshops</a></div></div>';
        const form = root.querySelector('form');
        form.addEventListener('submit', event => {
            event.preventDefault();
            const countOK = form.elements.count.valueAsNumber === totals.count;
            const creditOK = form.elements.credit.valueAsNumber === totals.credit;
            form.querySelector('[role="status"]').textContent = countOK && creditOK
                ? 'Repair passed. The batch control agrees with the entries: ' + totals.count + ' records and ' + totals.credit + ' cents.'
                : [countOK ? '' : 'Count each entry and each addenda record.', creditOK ? '' : 'Add the two credits and multiply the dollar total by 100.'].filter(Boolean).join(' ');
        });
    }

    function mountBridge(root) {
        const invoice = entry('22', '23456789', '0000012345', 40000, '', 'EXAMPLE SUPPLIES', '1', 1);
        const addenda = pack(7, ['7', '05', 'INV-0042', '0001', '0000001']);
        const mappings = [
            ['Amount', 'Mapped', '<Amt><InstdAmt Ccy="USD">400.00</InstdAmt></Amt>', 'Entry detail columns 30–39: ' + invoice.slice(29, 39), 'The USD instruction amount becomes a ten-digit amount in cents. The ACH amount field has no currency attribute.'],
            ['Receiver', 'Mapped', '<Cdtr><Nm>Example Supplies</Nm></Cdtr>', 'Entry detail columns 55–76: ' + invoice.slice(54, 76).trim(), 'The creditor is the receiver for this credit. The bank formats the name for the ACH field.'],
            ['Invoice reference', 'Mapped by profile', '<RmtInf><Ustrd>INV-0042</Ustrd></RmtInf>', 'Type 05 addenda columns 4–83: ' + addenda.slice(3, 83).trim(), 'This profile carries the invoice reference in the addenda. The entry marks that an addenda follows.'],
            ['Receiver’s bank and account', 'Profile and bank validation', '<CdtrAgt><FinInstnId><ClrSysMmbId><MmbId>' + invoice.slice(3, 12) + '</MmbId></ClrSysMmbId></FinInstnId></CdtrAgt>\n<CdtrAcct><Id><Othr><Id>0000012345</Id></Othr></Id></CdtrAcct>', 'Entry detail columns 4–12: ' + invoice.slice(3, 12) + '\nEntry detail columns 13–29: ' + invoice.slice(12, 29).trim(), 'In this example the instruction supplies a U.S. routing number and account. The bank validates them and uses the account type to choose the transaction code.'],
            ['Payment tracking', 'Retained and assigned', '<PmtId><EndToEndId>INV-0042-E2E</EndToEndId></PmtId>', 'Bank-assigned trace in columns 80–94: ' + invoice.slice(79), 'In this example the bank stores the instruction’s EndToEndId alongside the ACH trace in its own records. The trace is assigned during ACH origination.']
        ];
        root.innerHTML = header('From ISO 20022 to ACH', 'A company submits a $400.00 payment for Invoice 0042 in a pain.001 instruction. Its bank originates a U.S. ACH CCD credit. Select a field to compare what the company sends with what the bank puts on the rail.') +
            '<div class="ach-actions" role="group" aria-label="Fields to compare">' + mappings.map(([label]) => '<button class="ach-select" type="button">' + label + '</button>').join('') + '</div>' +
            '<section id="ach-comparison" class="ach-panel" aria-live="polite"></section>' +
            '<p>Training excerpts use one illustrative bank profile. Actual input and mapping rules depend on the originating bank.</p>' +
            '<div class="ach-actions"><a class="emerald-link" href="/library/ach-iso-mapping/">Read the ACH mapping lesson</a><a class="emerald-link" href="https://www.nacha.org/content/iso-20022-ach-mapping-guide-tools">Nacha ISO 20022 mapping guides</a></div>';
        const controls = [...root.querySelectorAll('.ach-select')];
        function show(index) {
            const [label, status, xml, ach, note] = mappings[index];
            controls.forEach((button, i) => button.setAttribute('aria-pressed', index === i));
            root.querySelector('#ach-comparison').innerHTML = '<h2>' + label + '</h2><p><strong>' + status + '</strong> · ' + note +
                '</p><div class="ach-comparison"><div><h3>ISO 20022 instruction</h3><pre tabindex="0"><code>' + escape(xml) +
                '</code></pre></div><div><h3>ACH output</h3><pre tabindex="0"><code>' + escape(ach) + '</code></pre></div></div>';
        }
        controls.forEach((control, i) => control.addEventListener('click', () => show(i)));
        show(0);
    }


    function mountJourney(root) {
        const lines = payroll(false);
        const maya = values(employees[0]);
        const jordan = values(employees[1]);
        const currency = cents => (Number(cents) / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
        const total = currency(totals.credit);
        const mayaPay = currency(maya['Amount in cents']);
        const jordanPay = currency(jordan['Amount in cents']);
        const originalTrace = jordan['Trace number'];
        const returningBank = jordan['Receiving DFI ID'];
        // Type 99 uses a different layout from the type 05 addenda in the Explorer.
        const returnTrace = returningBank + number(1, 7);
        const returnAddenda = ['7', '99', 'R02', originalTrace, ' '.repeat(6), returningBank, ' '.repeat(44), returnTrace].join('');
        const stages = [
            {
                title: 'Submit the payroll file', movement: 'Employer → Originating bank',
                description: 'The payroll file contains two credit instructions. Its controls describe what was submitted. They do not prove settlement or that either employee was paid.',
                records: [
                    ['File header · 1', lines[0], [['Record size', '94 characters'], ['Blocking factor', '10']]],
                    ['Batch header · 5', lines[1], [['SEC code', 'PPD'], ['Effective entry date', '4 Dec 2026 (261204)']]],
                    ['Maya’s entry · 6', employees[0], [['Amount', mayaPay], ['Original trace', maya['Trace number']]]],
                    ['Jordan’s entry · 6', employees[1], [['Amount', jordanPay], ['Original trace', originalTrace]]],
                    ['Batch control · 8', lines[4], [['Entry and addenda count', totals.count], ['Credit total', total]]],
                    ['File control · 9', lines[5], [['Batch count', '1'], ['Credit total', total]]]
                ]
            },
            {
                title: 'Settle between banks', movement: 'Originating bank → Operator → Receiving banks',
                description: 'The operator distributes the entries and facilitates settlement. This extract isolates the payroll batch’s contribution to the banks’ positions. A real settlement report can combine other entries.',
                records: [['Settlement extract', '2026-12-04  PAYROLL BATCH 0000001\nTRAINING BANK          DEBIT   ' + total +
                    '\nMAYA’S BANK            CREDIT  ' + mayaPay + '\nJORDAN’S BANK          CREDIT  ' + jordanPay,
                    [['Record format', 'Illustrative settlement extract'], ['What it proves', 'The interbank positions changed.']]]]
            },
            {
                title: 'Post Maya’s credit', movement: 'Maya’s bank → Maya’s account',
                description: 'Maya’s bank records a matching credit on her account. Jordan’s bank cannot post his payment because his account is closed. Maya’s posting says nothing about Jordan’s outcome.',
                records: [['Maya’s account extract', '2026-12-04  BOOKED CREDIT  ' + mayaPay +
                    '\nEMPLOYEE  EMP-001\nTRACE     ' + maya['Trace number'],
                    [['Record format', 'Illustrative account extract'], ['What it proves', 'Maya’s credit posted.']]]]
            },
            {
                title: 'Return Jordan’s entry', movement: 'Jordan’s bank → Operator → Originating bank',
                description: 'Jordan’s bank originates a return with reason R02 (account closed). Match the original trace in its addenda to record 6. The return is a separate event for Jordan’s amount, and Maya’s credit stays posted.',
                records: [
                    ['Return addenda · 99', returnAddenda,
                        [['Columns 4–6 · reason', 'R02 · Account closed'], ['Columns 7–21 · original trace', originalTrace], ['Columns 80–94 · return trace', returnTrace]]],
                    ['Jordan’s original entry · 6', employees[1], [['Original trace', originalTrace], ['Returned amount', jordanPay]]]
                ]
            }
        ];
        const actors = [
            { name: 'Employer', label: 'Payroll file', icon: 'office', wide: [12, 55], narrow: [16, 25] },
            { name: 'Originating bank', label: 'ODFI', icon: 'bank', wide: [30, 32], narrow: [48, 16] },
            { name: 'ACH operator', label: 'Clearing', icon: 'operator', wide: [48, 57], narrow: [79, 32] },
            { name: 'Receiving banks', label: 'RDFIs', icon: 'bank', wide: [67, 33], narrow: [47, 49] },
            { name: 'Maya', label: 'Employee account', icon: 'account', wide: [87, 23], narrow: [19, 75] },
            { name: 'Jordan', label: 'Employee account', icon: 'account', wide: [86, 72], narrow: [77, 75] }
        ];
        const routes = [[0, 1], [1, 2, 3], [3, 4], [3, 2, 1]];
        const links = [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]];
        const chapterLabels = ['Payroll file', 'Settlement', 'Employee credit', 'Return'];
        root.innerHTML =
            '<header class="payroll-heading"><a class="emerald-link ach-back" href="/payment-rails/ach/">&larr; U.S. ACH</a>' +
            '<h1 class="section-title">ACH Payroll Journey</h1><p>Follow two salaries from one payroll file to two different outcomes.</p></header>' +
            '<div class="ach-journey-layout"><section class="payroll-visual" aria-label="Payroll payment map">' +
            '<div class="payroll-map-header"><p id="ach-journey-progress"></p><button class="payroll-replay" type="button">↻ Replay route</button></div>' +
            '<div class="payroll-map" aria-hidden="true"><canvas></canvas><ol class="ach-journey-actors">' +
            actors.map(actor => '<li><div class="payroll-model payroll-model--' + actor.icon + '"><i></i><b></b></div>' +
                '<strong>' + actor.name + '</strong><small>' + actor.label + '</small></li>').join('') +
            '</ol><span class="payroll-packet"></span></div>' +
            '<p class="ach-journey-movement" id="ach-journey-movement"></p>' +
            '<dl class="payroll-metrics"><div><dt>Payroll batch</dt><dd>' + total + '</dd></div><div><dt>Maya · posted</dt><dd id="payroll-posted">—</dd></div>' +
            '<div><dt>Jordan · returned</dt><dd id="payroll-returned">—</dd></div></dl>' +
            '<nav class="ach-journey-steps" aria-label="Payroll steps">' + chapterLabels.map((label, i) =>
                '<button type="button"><span>' + (i + 1) + '</span>' + label + '</button>').join('') + '</nav></section>' +
            '<aside class="payroll-inspector" aria-labelledby="ach-journey-title">' +
            '<h2 id="ach-journey-title" aria-live="polite"></h2><p id="ach-journey-description"></p>' +
            '<div class="payroll-evidence"><label for="ach-evidence-buttons">Evidence record</label>' +
            '<select id="ach-evidence-buttons"></select><div id="ach-evidence"></div></div>' +
            '<div class="payroll-nav"><button class="ach-select" type="button" id="ach-journey-prev">← Back</button>' +
            '<button class="emerald-link" type="button" id="ach-journey-next">Next step →</button></div></aside></div>' +
            '<footer class="payroll-footer"><p>Synthetic training records. Settlement and account posting excerpts are illustrative.</p>' +
            '<div class="ach-actions"><a class="emerald-link" href="/payment-rails/ach/explorer/">ACH File Explorer</a>' +
            '<a class="emerald-link" href="https://www.nacha.org/system/files/2023-08/NACHA_ISO20022_Guide_camt.053_returns%2008-09-23.pdf#page=48">Nacha return record guide</a></div></footer>';

        const stepButtons = [...root.querySelectorAll('.ach-journey-steps button')];
        const actorNodes = [...root.querySelectorAll('.ach-journey-actors li')];
        const movement = root.querySelector('#ach-journey-movement');
        const map = root.querySelector('.payroll-map');
        const canvas = map.querySelector('canvas');
        const packet = map.querySelector('.payroll-packet');
        const recordPicker = root.querySelector('#ach-evidence-buttons');
        const evidence = root.querySelector('#ach-evidence');
        const previous = root.querySelector('#ach-journey-prev');
        const next = root.querySelector('#ach-journey-next');
        let index = 0;
        let packetMotion;
        let mapSize = '';

        function drawRoute(replay) {
            const { width, height } = map.getBoundingClientRect();
            if (!width || !height) return;
            mapSize = width + 'x' + height;
            const scale = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(width * scale);
            canvas.height = Math.round(height * scale);
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            ctx.scale(scale, scale);
            const points = actors.map((actor, i) => {
                const [x, y] = width < 470 ? actor.narrow : actor.wide;
                actorNodes[i].style.left = x + '%';
                actorNodes[i].style.top = y + '%';
                return [x * width / 100, y * height / 100];
            });
            const route = routes[index];
            const color = index === 3 ? '#ffba83' : '#87efd0';
            function stroke(path, ink, lineWidth, dash = []) {
                ctx.beginPath();
                path.forEach((node, i) => {
                    const [x, y] = points[node];
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                });
                ctx.strokeStyle = ink;
                ctx.lineWidth = lineWidth;
                ctx.lineJoin = 'round';
                ctx.setLineDash(dash);
                ctx.stroke();
            }
            links.forEach(link => stroke(link, 'rgba(191, 237, 219, .4)', 1.5, [5, 6]));
            stroke(route, index === 3 ? 'rgba(255, 186, 131, .15)' : 'rgba(135, 239, 208, .18)', 9);
            stroke(route, color, 2.5);
            for (let i = 1; i < route.length; i++) {
                const [x1, y1] = points[route[i - 1]];
                const [x2, y2] = points[route[i]];
                ctx.save();
                ctx.translate((x1 + x2) / 2, (y1 + y2) / 2);
                ctx.rotate(Math.atan2(y2 - y1, x2 - x1));
                ctx.beginPath();
                ctx.moveTo(-4, -5);
                ctx.lineTo(5, 0);
                ctx.lineTo(-4, 5);
                ctx.closePath();
                ctx.fillStyle = color;
                ctx.fill();
                ctx.restore();
            }
            packetMotion?.cancel();
            packet.hidden = true;
            if (!replay || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            packet.style.background = color;
            packet.hidden = false;
            packetMotion = packet.animate(route.map(node => {
                const [x, y] = points[node];
                return { transform: 'translate(' + x + 'px,' + y + 'px) rotate(45deg)' };
            }), { duration: route.length > 2 ? 1350 : 950, easing: 'ease-in-out' });
            packetMotion.onfinish = () => { packet.hidden = true; };
        }

        function showRecord(recordIndex) {
            const [label, raw, decoded] = stages[index].records[recordIndex];
            let code = escape(raw);
            if (index === 3) {
                const start = recordIndex === 0 ? 6 : 79;
                const end = start + originalTrace.length;
                code = escape(raw.slice(0, start)) + '<mark>' + escape(raw.slice(start, end)) + '</mark>' + escape(raw.slice(end));
            }
            evidence.innerHTML = '<pre tabindex="0" aria-label="' + escape(label) + '"><code>' + code + '</code></pre>' +
                '<dl class="payroll-decoded">' + decoded.map(([field, value]) =>
                    '<div><dt>' + escape(field) + '</dt><dd>' + escape(value) + '</dd></div>').join('') + '</dl>';
        }
        function showStep(step) {
            index = step;
            const stage = stages[index];
            root.querySelector('.payroll-visual').dataset.stage = index;
            stepButtons.forEach((button, i) => {
                button.setAttribute('aria-pressed', i === index);
                button.classList.toggle('is-past', i < index);
            });
            root.querySelector('#ach-journey-progress').textContent = 'Step ' + (index + 1) + ' of ' + stages.length;
            root.querySelector('#ach-journey-title').textContent = stage.title;
            root.querySelector('#ach-journey-description').textContent = stage.description;
            actorNodes.forEach((actor, i) => actor.classList.toggle('is-involved', routes[index].includes(i) || (i === 5 && index === 3)));
            actorNodes[4].querySelector('small').textContent = index >= 2 ? 'Credit posted' : actors[4].label;
            actorNodes[5].querySelector('small').textContent = index === 3 ? 'Account closed' : actors[5].label;
            movement.textContent = stage.movement;
            root.querySelector('#payroll-posted').textContent = index >= 2 ? mayaPay : '—';
            root.querySelector('#payroll-returned').textContent = index === 3 ? jordanPay + ' · R02' : '—';
            recordPicker.innerHTML = stage.records.map(([label], i) => '<option value="' + i + '">' + escape(label) + '</option>').join('');
            showRecord(0);
            previous.disabled = index === 0;
            next.textContent = index === stages.length - 1 ? 'Restart journey' : 'Next: ' + chapterLabels[index + 1] + ' →';
            drawRoute(true);
        }
        recordPicker.addEventListener('change', () => showRecord(Number(recordPicker.value)));
        stepButtons.forEach((button, i) => button.addEventListener('click', () => showStep(i)));
        root.querySelector('.payroll-replay').addEventListener('click', () => drawRoute(true));
        previous.addEventListener('click', () => {
            showStep(index - 1);
            if (previous.disabled) next.focus();
        });
        next.addEventListener('click', () => showStep((index + 1) % stages.length));
        const observer = new ResizeObserver(() => {
            if (!map.isConnected) return observer.disconnect();
            const { width, height } = map.getBoundingClientRect();
            if (mapSize !== width + 'x' + height) drawRoute(false);
        });
        observer.observe(map);
        showStep(0);
    }

    return {
        activitiesHtml,
        mountRepair,
        mount: (root, page) => {
            const render = { 'ach-explorer': mountExplorer, 'ach-bridge': mountBridge, 'ach-journey': mountJourney };
            render[page](root);
        }
    };
})();
