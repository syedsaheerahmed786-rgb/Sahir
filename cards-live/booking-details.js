/* The Meraki Event: complete booking panel (live on /meraki-cards/, test copy on /meraki-cards-test/).
   Adds every detail needed for the first draft to the card booking form: event, whose side,
   names and parents, date, time, venue, regards, location link for the QR, caricature photos,
   written content as a file, special notes. Live: the booking goes to the sheet as before, and the full
   details are saved for the team (Hub database + a server copy). In the test copy nothing is sent. */
(function () {
  'use strict';
  var TEST = location.pathname.indexOf('-test') !== -1;
  var HUB = TEST ? '/meraki-hub-test/' : '/meraki-hub/';
  var BASE = TEST ? '/meraki-cards-test/' : '/meraki-cards/';
  var UPLOAD = BASE + 'booking-files.php';
  var ORDER_PAGE = true; // the customer order page in the Hub (live from 25 Dec 2026)
  var WA = '916003659475';

  var css = [
    '.bd-zv{position:fixed;inset:0;z-index:100000;background:rgba(20,8,12,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:pan-y;animation:bdzv .18s ease}',
    '@keyframes bdzv{from{opacity:0}to{opacity:1}}',
    '.bd-zv img{max-width:94vw;max-height:66vh;object-fit:contain;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.5);transition:transform .2s;user-select:none;-webkit-user-drag:none}',
    '.bd-zv img.bd-zoomed{transform:scale(1.8);cursor:zoom-out}',
    '.bd-zv-x{position:absolute;top:14px;right:14px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:24px;cursor:pointer}',
    '.bd-zv-nav{position:absolute;top:45%;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:26px;cursor:pointer}',
    '.bd-zv-prev{left:10px}.bd-zv-next{right:10px}',
    '.bd-zv-t{color:#fff;font-weight:700;font-size:16px;margin-top:16px;text-align:center}',
    '.bd-zv-p{color:#f5c2cf;font-size:14px;margin-top:2px}',
    '.bd-zv-c{color:rgba(255,255,255,.6);font-size:12px;margin-top:6px}',
    '.bd-zv-go{margin-top:14px;background:#a8123c;color:#fff;border:0;border-radius:999px;padding:13px 34px;font-weight:700;font-size:15px;letter-spacing:.03em;cursor:pointer}',
    '.bd-grid>*{min-width:0}',
    '.bd-as{display:flex;align-items:center;gap:6px;margin-top:6px}.bd-as span{font-size:11px;font-weight:700;color:#8b1538;flex:none}.bd-as input{flex:1;min-width:0;border:1px dashed #e7c3cf;background:#fff8fa;border-radius:10px;padding:7px 10px;font-size:14px;color:#1a0510}.bd-as input::placeholder{color:#c9a3b0;font-size:12px}.bd-as.busy input{background:linear-gradient(90deg,#fff8fa,#fde7ee,#fff8fa);background-size:200% 100%;animation:bdAs 1s linear infinite}@keyframes bdAs{to{background-position:-200% 0}}.bd-as-note{font-size:11px;color:#9a7f88;margin:4px 0 0}',
    '.bd-group{border:1px solid #f0e6e9;border-radius:16px;padding:14px 14px 12px;background:#fffdfd;animation:bdIn .35s ease both}',
    '.bd-h{font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#b31237;margin:0 0 10px;display:flex;align-items:center;gap:6px}',
    '.bd-h span{display:inline-flex;width:18px;height:18px;border-radius:999px;background:#b31237;color:#fff;font-size:10px;align-items:center;justify-content:center;letter-spacing:0}',
    '.bd-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}.bd-full{grid-column:1/-1}',
    '@media(max-width:420px){.bd-grid{grid-template-columns:1fr}}',
    '.bd-qrow{display:grid!important;grid-template-columns:1fr 1fr!important;gap:10px 12px;align-items:start}.bd-qrow>*{min-width:0}.bd-qrow input{width:100%}.bd-qty{margin:6px 0 4px}',
    '.bd-chips{display:flex;flex-wrap:wrap;gap:6px}.bd-chip{border:1px solid #e7dcdf;background:#fff;border-radius:999px;padding:7px 12px;font-size:12px;font-weight:700;color:#5c4d54;cursor:pointer;transition:all .15s}',
    '.bd-chip.on{background:#1a0510;border-color:#1a0510;color:#fff}',
    '.bd-opt{font-weight:500;color:#a0959a;text-transform:none;letter-spacing:0}',
    '.bd-drop{border:1.5px dashed #e2d3d8;border-radius:12px;padding:12px;text-align:center;font-size:12px;color:#5c4d54;cursor:pointer;background:#fff;transition:border-color .15s}',
    '.bd-drop:hover{border-color:#b31237}.bd-files{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.bd-file{display:flex;align-items:center;gap:6px;border:1px solid #eee;border-radius:10px;padding:4px 8px 4px 4px;font-size:11px;background:#fff;max-width:100%}',
    '.bd-file img{width:34px;height:34px;object-fit:cover;border-radius:6px}.bd-file b{cursor:pointer;color:#a0959a;padding:0 2px}',
    '.bd-toggle{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700;color:#1a0510;cursor:pointer}',
    '.bd-toggle input{width:18px;height:18px;accent-color:#b31237}',
    '.bd-err{border-color:#e11d48!important;box-shadow:0 0 0 3px rgba(225,29,72,.12)!important}',
    '.bd-test{background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;border-radius:12px;padding:8px 10px;font-size:11px;font-weight:700;text-align:center}',
    '.bd-members{display:flex;flex-direction:column;gap:6px}.bd-member{display:flex;gap:6px;align-items:center;animation:bdIn .2s ease}',
    '.bd-member input{flex:1;min-width:0}.bd-member button{flex:none;width:34px;height:34px;border:1px solid #eee;border-radius:10px;background:#fff;color:#a0959a;font-size:16px;cursor:pointer}',
    '.bd-add{margin-top:8px;border:1px dashed #d8c3ca;background:#fff;color:#b31237;border-radius:999px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer}',
    '.bd-req{color:#e11d48;margin-left:2px}.bd-msg{display:none;color:#e11d48;font-size:11px;font-weight:700;margin-top:4px}.bd-bad .bd-msg{display:block}',
    '.bd-bad .form-input,.bd-bad .bd-chips{border-color:#e11d48!important;box-shadow:0 0 0 3px rgba(225,29,72,.12)!important}.bd-bad .bd-chips{border:1px solid;border-radius:14px;padding:4px}',
    '.bd-hint{font-size:11px;color:#8a7d83;margin-top:4px}.bd-intro{font-size:12px;color:#5c4d54;text-align:center;margin:0}',
    '.bd-more{border:1px solid #f0e6e9;border-radius:16px;background:#fffdfd}.bd-more>summary{list-style:none;cursor:pointer;padding:14px;display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:800;color:#1a0510}',
    '.bd-more>summary::-webkit-details-marker{display:none}.bd-more>summary small{display:block;font-weight:500;color:#8a7d83;font-size:11px;margin-top:2px}.bd-more>summary i{font-style:normal;color:#b31237;font-size:18px;transition:transform .2s}',
    '.bd-more[open]>summary i{transform:rotate(45deg)}.bd-more .bd-grid{padding:0 14px 14px}',
    '.bd-qty{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}',
    '.bd-h .bd-opt{display:inline;width:auto;height:auto;background:none;border-radius:0;color:#a0959a;font-size:10px;font-weight:600;letter-spacing:0;text-transform:none}',
    '.bd-sub{font-size:11px;font-weight:800;color:#1a0510;margin:12px 0 6px}.bd-blk:first-child .bd-sub{margin-top:0}',
    '.bd-cari-row{display:flex;gap:12px;align-items:center}#bd-cari-sample{width:84px;height:84px;object-fit:cover;border-radius:12px;flex:none;border:1px solid #f0e6e9}',
    '.bd-group+.bd-group{margin-top:0}',
    '@keyframes bdIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
  ].join('');

  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function field(id, label, opts) {
    opts = opts || {};
    var lab = '<label class="form-label" for="' + id + '">' + label + (opts.optional ? ' <span class="bd-opt">(optional)</span>' : (opts.req ? '<span class="bd-req">*</span>' : '')) + '</label>';
    var input = opts.long
      ? '<textarea id="' + id + '" rows="2" class="form-input" style="resize:vertical" placeholder="' + esc(opts.ph) + '"></textarea>'
      : '<input id="' + id + '" type="' + (opts.type || 'text') + '" class="form-input" placeholder="' + esc(opts.ph) + '"' + (opts.list ? ' list="' + opts.list + '"' : '') + (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : '') + '>';
    return '<div class="bd-f' + (opts.full ? ' bd-full' : '') + '" data-f="' + id + '">' + lab + input + (opts.hint ? '<p class="bd-hint">' + opts.hint + '</p>' : '') + '<p class="bd-msg"></p></div>';
  }

  var files = {caricature: [], content: []};

  function build() {
    var form = document.getElementById('booking-form');
    if (!form || form.dataset.bd) return;
    form.dataset.bd = '1';

    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    // Existing pieces we keep and move
    var qtyGrid = document.getElementById('booking-quantity').closest('.grid');
    var dateNote = document.getElementById('date-note');
    var nameBox = form.querySelector('input[name="name"]').closest('div');
    var waBox = form.querySelector('input[name="whatsapp"]').closest('div');
    var pinBox = form.querySelector('input[name="pincode"]').closest('div');
    var dateLabel = form.querySelector('input[name="date"]').parentNode.querySelector('label');
    if (dateLabel) dateLabel.innerHTML = 'Event date<span class="bd-req">*</span>';
    nameBox.querySelector('label').innerHTML = 'Your name<span class="bd-req">*</span>';
    waBox.querySelector('label').innerHTML = 'WhatsApp number<span class="bd-req">*</span>';
    pinBox.querySelector('label').innerHTML = 'Delivery pincode<span class="bd-req">*</span>';
    [[nameBox, 'name'], [waBox, 'whatsapp'], [pinBox, 'pincode']].forEach(function (p) { p[0].classList.add('bd-f'); p[0].dataset.f = p[1]; p[0].insertAdjacentHTML('beforeend', '<p class="bd-msg"></p>'); });
    var dInp = form.querySelector('input[name="date"]'); dInp.min = new Date().toISOString().slice(0, 10);
    form.setAttribute('novalidate', '');
    // The old "share details later in the WhatsApp group" note is replaced by the form itself
    Array.prototype.forEach.call(form.querySelectorAll('.bg-green-50'), function (n) { if (/written content/i.test(n.textContent)) n.style.display = 'none'; });

    var g1 = el('<div class="bd-group"><div class="bd-grid">' +
      field('bd-event', 'Event', {ph: 'e.g. Wedding', list: 'bd-events', req: true}) +
      '<datalist id="bd-events"><option>Wedding</option><option>Wedding &amp; Reception</option><option>Reception</option><option>Engagement</option><option>Juroon</option><option>Biya</option></datalist>' +
      '<div class="bd-f bd-full" data-f="bd-side"><span class="form-label">Who is inviting?<span class="bd-req">*</span></span><div class="bd-chips" id="bd-side">' +
      ['Groom\'s family', 'Bride\'s family', 'Both families', 'Others'].map(function (s) { return '<button type="button" class="bd-chip" data-v="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') +
      '</div><p class="bd-msg"></p></div>' +
      field('bd-bride', 'Bride\'s name', {ph: 'As it should appear', req: true}) +
      field('bd-groom', 'Groom\'s name', {ph: 'As it should appear', req: true}) +
      field('bd-bride-parents', 'Bride\'s parents', {ph: 'e.g. Mr. & Mrs. Anil Das', optional: true}) +
      field('bd-groom-parents', 'Groom\'s parents', {ph: 'e.g. Mr. & Mrs. Rakesh Bora', optional: true}) +
      '</div></div>');
    function whenBlock(p, title, full) {
      return '<div class="bd-blk" data-blk="' + p + '"><p class="bd-sub">' + title + '</p><div class="bd-grid" id="bd-' + p + '-grid">' +
        (full ? field('bd-' + p + '-date', 'Date', {type: 'date', req: true}) : '') +
        field('bd-' + p + '-time', 'Time', {ph: 'e.g. 7 PM onwards', req: true}) +
        field('bd-' + p + '-venue', 'Venue', {ph: 'Hall / hotel name, town', full: true, req: true}) +
        field('bd-' + p + '-location', 'Location link (for the QR code)', {ph: 'Paste a Google Maps link', full: true, type: 'url', inputmode: 'url', optional: true}) +
        '</div></div>';
    }
    var g3 = el('<div class="bd-group"><p class="bd-h"><span>1</span> When &amp; where</p>' +
      '<div class="bd-f" data-f="bd-for" style="margin-bottom:10px"><span class="form-label">Invitation for<span class="bd-req">*</span></span><div class="bd-chips" id="bd-for">' +
      ['Wedding', 'Reception only', 'Both', 'Other event'].map(function (s) { return '<button type="button" class="bd-chip" data-v="' + s + '">' + s + '</button>'; }).join('') +
      '</div><p class="bd-msg"></p></div>' +
      '<div id="bd-when-blocks" style="display:none">' + whenBlock('a', 'Wedding', false) + '<div id="bd-b-wrap" style="display:none">' + whenBlock('b', 'Reception', true) + '</div></div></div>');
    var g6 = el('<div class="bd-group"><p class="bd-h"><span>2</span> Caricature</p><div class="bd-cari-row">' +
      '<img id="bd-cari-sample" alt="Bride and groom illustration on a card" style="display:none">' +
      '<div style="flex:1"><label class="bd-toggle"><input type="checkbox" id="bd-cari"> Do you want an illustration of the bride &amp; groom on the front page?</label>' +
      '<p class="bd-hint">Like the sample: we draw the couple from your photos.</p></div></div>' +
      '<div id="bd-cari-box" style="display:none;margin-top:10px"><div class="bd-drop" data-kind="caricature">Upload clear photos of the bride &amp; groom<br><small style="color:#a0959a">Front-facing photos work best · up to 8 · or send them on WhatsApp later</small></div><div class="bd-files" data-for="caricature"></div></div></div>');
    var g7 = el('<div class="bd-group"><p class="bd-h"><span>3</span> Regards <span class="bd-opt">(optional)</span></p>' +
      '<div id="bd-regards-list" class="bd-members"></div>' +
      '<button type="button" id="bd-add-member" class="bd-add">+ Add member</button></div>');
    var g4 = el('<div class="bd-group"><p class="bd-h"><span>4</span> Special notes &amp; customisation <span class="bd-opt">(optional)</span></p><div class="bd-grid">' +
      field('bd-notes', 'Special notes', {ph: 'Changes you want, a verse or blessing line, extra functions, RSVP names', long: true, full: true}) +
      '<div class="bd-full"><span class="form-label">Written content as a file</span>' +
      '<div class="bd-drop" data-kind="content">Upload a photo, PDF or Word file of your written content</div><div class="bd-files" data-for="content"></div></div>' +
      '</div></div>');
    var g5 = el('<div class="bd-group"><p class="bd-h"><span>5</span> Your contact</p><div class="bd-grid" id="bd-contact"></div></div>');

    // Order: designs (already at top) → quantity + date → groups 1-5 → info and total
    var whenGrid = g3.querySelector('#bd-a-grid');
    // Move the event date into "When & where", keep quantity on its own row
    var dateBox = form.querySelector('input[name="date"]').closest('div');
    dateBox.classList.add('bd-f'); dateBox.dataset.f = 'date'; dateBox.insertAdjacentHTML('beforeend', '<p class="bd-hint">Tap to pick from the calendar</p><p class="bd-msg"></p>');
    if (dateLabel) dateLabel.innerHTML = 'Date<span class="bd-req">*</span>';
    whenGrid.insertBefore(dateBox, whenGrid.firstChild);
    if (dateNote) { dateNote.classList.add('bd-full'); whenGrid.appendChild(dateNote); }
    qtyGrid.classList.remove('grid-cols-2');
    // Quantity and event share one row
    qtyGrid.classList.add('bd-qrow');
    var evBox = g1.querySelector('[data-f="bd-event"]'), evList = g1.querySelector('#bd-events');
    qtyGrid.appendChild(evBox); qtyGrid.appendChild(evList);
    var contact = g5.querySelector('#bd-contact');
    contact.appendChild(nameBox); contact.appendChild(waBox); pinBox.classList.add('bd-full'); contact.appendChild(pinBox);

    var anchor = qtyGrid.nextSibling;
    [g1, g3, g6, g7, g4, g5].forEach(function (g) { form.insertBefore(g, anchor); });
    assameseNames(g1);
    wholeCards();
    // Catalogue style filters and sort are not used: hide the whole row
    (function hideFilters() {
      var g = document.querySelector('[aria-label="Filter designs by style"]');
      if (!g) return setTimeout(hideFilters, 500);
      var row = g.parentElement; if (row) row.style.display = 'none';
    })();
    // The inside picker's "decide later on WhatsApp" button is not used (inside design stays "Decide later" until they pick)
    Array.prototype.forEach.call(document.querySelectorAll('button'), function (b) { if (/decide later on whatsapp/i.test(b.textContent)) b.style.display = 'none'; });
    var qIn = document.getElementById('booking-quantity');
    var qBox = el('<div class="bd-qty">' + [100, 150, 200, 300, 500].map(function (n) { return '<button type="button" class="bd-chip" data-q="' + n + '">' + n + '</button>'; }).join('') + '</div>');
    qtyGrid.parentNode.insertBefore(qBox, qtyGrid.nextSibling);
    function markQty() { qBox.querySelectorAll('.bd-chip').forEach(function (c) { c.classList.toggle('on', String(c.dataset.q) === String(qIn.value)); }); }
    qBox.addEventListener('click', function (e) { var c = e.target.closest('[data-q]'); if (!c) return; qIn.value = c.dataset.q; if (window.updateTotalCalculator) window.updateTotalCalculator(); markQty(); });
    qIn.addEventListener('input', markQty); markQty();
    // The "Includes customisation…" list repeats the popup's Included box, so leave it out of the form
    Array.prototype.forEach.call(form.querySelectorAll('li'), function (li) { if (/Ready to distribute|Includes customisation/i.test(li.textContent)) { var ul = li.closest('ul'); if (ul) ul.style.display = 'none'; } });
    form.insertBefore(el('<p class="bd-intro">Fill these to get your first draft. Takes about 2 minutes, no payment now. Fields with <span class="bd-req">*</span> are needed.</p>'), form.firstChild);
    if (TEST) form.insertBefore(el('<p class="bd-test">Test copy: bookings here are not sent to the team.</p>'), form.firstChild);

    // Interactions
    g1.querySelectorAll('.bd-chip').forEach(function (b) {
      b.addEventListener('click', function () { g1.querySelectorAll('.bd-chip').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); clearBad(document.querySelector('[data-f="bd-side"]')); });
    });
    g3.querySelectorAll('#bd-for .bd-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        g3.querySelectorAll('#bd-for .bd-chip').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on');
        clearBad(document.querySelector('[data-f="bd-for"]'));
        var v = b.dataset.v;
        g3.querySelector('#bd-when-blocks').style.display = '';
        g3.querySelector('[data-blk="a"] .bd-sub').textContent = v === 'Reception only' ? 'Reception' : 'Wedding';
        if (v === 'Other event') { var evI = document.getElementById('bd-event'); if (evI && evI.dataset.auto) { evI.value = ''; delete evI.dataset.auto; } if (evI && !window.__bdSync) setTimeout(function () { evI.focus(); }, 50); }
        g3.querySelector('[data-blk="a"] .bd-sub').style.display = v === 'Both' ? '' : 'none';
        g3.querySelector('#bd-b-wrap').style.display = v === 'Both' ? '' : 'none';
        var ev = document.getElementById('bd-event');
        if (v !== 'Other event' && ev && (!ev.value || ev.dataset.auto)) { ev.value = v === 'Both' ? 'Wedding & Reception' : v === 'Reception only' ? 'Reception' : 'Wedding'; ev.dataset.auto = '1'; clearBad(ev.closest('.bd-f')); }
      });
    });
    var bd = g3.querySelector('#bd-b-date'); if (bd) bd.min = new Date().toISOString().slice(0, 10);
    // Default: one date, time, venue and location shown straight away, set to Wedding
    (function () { var w = g3.querySelector('#bd-for .bd-chip[data-v="Wedding"]'); if (w) { window.__bdSync = 1; w.click(); window.__bdSync = 0; } })();
    fetch(TEST ? '/meraki-cards-test/products.php' : '/meraki-cards/products.json').then(function (r) { return r.json(); }).then(function (j) {
      var arr = Array.isArray(j) ? j : (j.products || []);
      var p = arr.filter(function (x) { return /caricature/i.test(x.title || ''); })[0]; if (!p) return;
      var src = p.image || (p.images && p.images[0]) || ''; if (typeof src === 'object') src = src.url || '';
      if (src) { var im = g6.querySelector('#bd-cari-sample'); im.src = src; im.style.display = ''; }
    }).catch(function () {});
    var list = g7.querySelector('#bd-regards-list');
    function addMember(v) {
      var row = el('<div class="bd-member"><input type="text" class="form-input" placeholder="Name, e.g. Mr. & Mrs. Anil Das"><button type="button" aria-label="Remove name">×</button></div>');
      row.querySelector('input').value = v || '';
      row.querySelector('button').addEventListener('click', function () { row.remove(); if (!list.children.length) addMember(); });
      list.appendChild(row);
      return row.querySelector('input');
    }
    addMember(); addMember();
    g7.querySelector('#bd-add-member').addEventListener('click', function () { if (list.children.length < 20) addMember().focus(); });
    var cari = g6.querySelector('#bd-cari');
    cari.addEventListener('change', function () { cari.dataset.touched = '1'; g6.querySelector('#bd-cari-box').style.display = cari.checked ? '' : 'none'; });
    // Caricature designs: open the extras and tick caricature for them
    setInterval(function () {
      var t = (document.getElementById('booking-product-title') || {}).value || '';
      if (/caricature/i.test(t) && !cari.dataset.touched && !cari.checked) { cari.checked = true; g6.querySelector('#bd-cari-box').style.display = ''; }
    }, 1000);
    form.querySelectorAll('.bd-drop').forEach(function (d) {
      var kind = d.dataset.kind;
      var inp = document.createElement('input');
      inp.type = 'file'; inp.multiple = true; inp.style.display = 'none';
      inp.accept = kind === 'caricature' ? 'image/*' : 'image/*,application/pdf,.doc,.docx';
      d.after(inp);
      d.addEventListener('click', function () { inp.click(); });
      d.addEventListener('dragover', function (e) { e.preventDefault(); d.style.borderColor = '#b31237'; });
      d.addEventListener('dragleave', function () { d.style.borderColor = ''; });
      d.addEventListener('drop', function (e) { e.preventDefault(); d.style.borderColor = ''; addFiles(kind, e.dataTransfer.files); });
      inp.addEventListener('change', function () { addFiles(kind, inp.files); inp.value = ''; });
    });
    function syncFromEvent() {
      var ev = document.getElementById('bd-event'); if (!ev || ev.dataset.auto) return;
      var t = ev.value.trim().toLowerCase(); if (!t) return;
      var want = /wedding/.test(t) && /reception/.test(t) ? 'Both' : /^wedding$|^biya$|^bibah|^marriage$/.test(t) ? 'Wedding' : /^reception$/.test(t) ? 'Reception only' : 'Other event';
      var cur = document.querySelector('#bd-for .bd-chip.on');
      if (cur && cur.dataset.v === want) return;
      var b = document.querySelector('#bd-for .bd-chip[data-v="' + want + '"]'); if (!b) return;
      var keep = ev.value; window.__bdSync = 1; b.click(); window.__bdSync = 0; ev.value = keep; delete ev.dataset.auto;
    }
    document.getElementById('bd-event').addEventListener('change', syncFromEvent);
    document.getElementById('bd-event').addEventListener('blur', syncFromEvent);
    form.addEventListener('input', function (e) { if (e.target.id === 'bd-event') delete e.target.dataset.auto; clearBad(e.target.closest && e.target.closest('.bd-f')); });
    form.addEventListener('change', function (e) { clearBad(e.target.closest && e.target.closest('.bd-f')); });
  }

  // Design popup: one clear price line, one "included" box and three short steps
  function tidyDetails() {
    var d = document.getElementById('modal-main-details'), pb = document.getElementById('pb-wrap');
    if (!d || !pb || d.dataset.tidy) return !!(d && d.dataset.tidy);
    d.dataset.tidy = '1';
    var st = document.createElement('style');
    st.textContent = '.td-hide{display:none!important}' +
      '#modal-min-order{background:none!important;border:0!important;padding:0!important;margin-top:4px!important;font-weight:700!important;color:#5c4d54!important;font-size:12px!important}' +
      '.td-inc{margin-top:14px;border:1px solid #f0e6e9;border-radius:14px;background:#fffdfd;padding:12px 14px}' +
      '.td-inc h5,.pb-steps h5{margin:0 0 8px!important;font-size:10px!important;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#b31237!important}' +
      '.td-list{display:grid;grid-template-columns:1fr 1fr;gap:7px 12px;margin:0;padding:0;list-style:none}' +
      '.td-list li{display:flex;gap:7px;align-items:flex-start;font-size:12.5px;font-weight:700;color:#1a0510;line-height:1.3}' +
      '.td-list li:before{content:"\\2713";color:#16a34a;font-weight:900;flex:none}' +
      '.td-foot{margin-top:10px;padding-top:9px;border-top:1px dashed #f0e6e9;font-size:11.5px;color:#5c4d54;font-weight:600}' +
      '.pb-steps{border-color:#f0e6e9!important;border-radius:14px!important;padding:12px 14px 6px!important}' +
      '.pb-step{font-size:12.5px!important}';
    document.head.appendChild(st);
    // Hide the scattered lines that the new box replaces
    Array.prototype.forEach.call(d.querySelectorAll('span,p'), function (n) {
      var t = n.textContent.trim();
      if (/^Designing \| Printing \| Making \| Free Delivery$/i.test(t) && n.closest('.rounded-full')) n.closest('.rounded-full').classList.add('td-hide');
      if (/^Delivered within 7 days of approving your draft$/i.test(t) && n.tagName === 'P') n.classList.add('td-hide');
      if (/^No Extra Charges/i.test(t) && n.tagName === 'P') n.classList.add('td-hide');
    });
    var grid = pb.querySelector('.pb-grid'), proof = pb.querySelector('.pb-proof');
    if (grid) grid.classList.add('td-hide'); if (proof) proof.classList.add('td-hide');
    var inc = el('<div class="td-inc"><h5>Included in the price</h5><ul class="td-list">' +
      '<li>Front &amp; inside design</li><li>Free draft before printing</li><li>Printing &amp; making</li><li>Free home delivery</li></ul>' +
      '<p class="td-foot">No payment to book · No extra charges · 7,500+ orders delivered</p></div>');
    pb.insertBefore(inc, pb.firstChild);
    var steps = pb.querySelector('.pb-steps');
    if (steps) steps.innerHTML = '<h5>How it works</h5>' +
      '<div class="pb-step"><span class="pb-n">1</span><span><b>Book free.</b> Fill your card details. No payment now.</span></div>' +
      '<div class="pb-step"><span class="pb-n">2</span><span><b>Get your first draft</b> within 24 hours, ' + (ORDER_PAGE ? 'on your order page and WhatsApp' : 'on WhatsApp') + '.</span></div>' +
      '<div class="pb-step"><span class="pb-n">3</span><span><b>Approve it.</b> We print, make and deliver within 7 days.</span></div>';
    return true;
  }
  var tdTimer = setInterval(function () { if (tidyDetails()) clearInterval(tdTimer); }, 500);

  // Live only: keep every detail for the team. 1) a copy on our server, 2) the Hub database (Customer details tab).
  // Neither step can stop the booking; the sheet row is sent first, as before.
  function saveForTeam(orderId, payload, d, cariUrls, contentUrls) {
    var fields = {};
    Object.keys(d).forEach(function (k) { if (d[k]) fields[String(k).slice(0, 40)] = String(d[k]).slice(0, 600); });
    var files = cariUrls.concat(contentUrls).join('\n');
    if (files) fields['Files'] = files.slice(0, 600);
    try {
      fetch(BASE + 'booking-save.php', {method: 'POST', headers: {'Content-Type': 'application/json'}, keepalive: true,
        body: JSON.stringify({orderId: orderId, booking: payload, details: fields})}).catch(function () {});
    } catch (e) {}
    (async function () {
      try {
        var cfg = null;
        try { cfg = JSON.parse(localStorage.getItem('meraki-hub-fb') || 'null'); } catch (e) {}
        if (!cfg || !cfg.apiKey || !cfg.projectId) {
          var html = await fetch('/meraki-insiders/', {cache: 'no-store'}).then(function (r) { return r.text(); });
          var m = html.match(/firebaseConfig\s*=\s*\{([\s\S]*?)\}/); if (!m) return;
          cfg = {}; m[1].replace(/(\w+)\s*:\s*["'`]([^"'`]*)["'`]/g, function (_, k, v) { cfg[k] = v; });
          if (!cfg.apiKey || !cfg.projectId) return;
        }
        var auth = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + encodeURIComponent(cfg.apiKey),
          {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({returnSecureToken: true})}).then(function (r) { return r.json(); });
        if (!auth || !auth.idToken) return;
        var map = {}; Object.keys(fields).forEach(function (k) { map[k] = {stringValue: fields[k]}; });
        var id = 'wc-' + orderId.replace(/[^A-Z0-9-]/gi, '') + '-' + Date.now();
        var url = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(cfg.projectId) +
          '/databases/(default)/documents/artifacts/meraki-cards-insider/public/data/content?documentId=' + encodeURIComponent(id);
        var saved = await fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json', 'Authorization': 'Bearer ' + auth.idToken},
          body: JSON.stringify({fields: {orderId: {stringValue: orderId.toUpperCase().slice(0, 40)}, kind: {stringValue: 'card'},
            fields: {mapValue: {fields: map}}, text: {stringValue: ''}, createdAt: {stringValue: new Date().toISOString()}}})});
        if (saved.ok) { try { localStorage.setItem('meraki-content-' + orderId + '-saved', '1'); } catch (e) {} } // the order page won't save it again
      } catch (e) { /* the server copy and the sheet row still have the booking */ }
    })();
  }

  function addFiles(kind, list) {
    Array.prototype.forEach.call(list, function (f) {
      if (files[kind].length >= 8) return;
      if (f.size > 15 * 1024 * 1024) { var mm = document.getElementById('booking-message'); if (mm) { mm.textContent = f.name + ' is larger than 15 MB, so it was left out.'; mm.className = 'text-center text-xs mt-1 text-red-500 font-bold'; } return; }
      files[kind].push(f);
    });
    renderFiles(kind);
  }
  function renderFiles(kind) {
    var box = document.querySelector('.bd-files[data-for="' + kind + '"]');
    box.innerHTML = '';
    files[kind].forEach(function (f, i) {
      var chip = document.createElement('div'); chip.className = 'bd-file';
      if (/^image\//.test(f.type)) { var im = document.createElement('img'); im.src = URL.createObjectURL(f); chip.appendChild(im); }
      chip.appendChild(document.createTextNode(f.name.length > 22 ? f.name.slice(0, 20) + '…' : f.name));
      var x = document.createElement('b'); x.textContent = '×'; x.title = 'Remove';
      x.addEventListener('click', function () { files[kind].splice(i, 1); renderFiles(kind); });
      chip.appendChild(x); box.appendChild(chip);
    });
  }

  // Assamese spelling of the names, made from what the customer types in English (rough draft, editable)
  function assameseNames(g1) {
    var ids = ['bd-bride', 'bd-groom', 'bd-bride-parents', 'bd-groom-parents'], last = {}, t = 0;
    var url = TEST ? '/meraki-cards-test/assamese.php' : '/meraki-cards/assamese.php';
    ids.forEach(function (id) {
      var w = g1.querySelector('[data-f="' + id + '"]'); if (!w) return;
      var row = el('<div class="bd-as"><span>অসমীয়া</span><input type="text" data-for="' + id + '" placeholder="Assamese appears after you type" autocomplete="off"></div>');
      var msg = w.querySelector('.bd-msg'); w.insertBefore(row, msg);
      row.querySelector('input').addEventListener('input', function () { this.dataset.edited = this.value ? '1' : ''; });
      var en = document.getElementById(id);
      en.addEventListener('blur', function () { clearTimeout(t); t = setTimeout(run, 250); });
      en.addEventListener('input', function () { clearTimeout(t); t = setTimeout(run, 1400); });
    });
    var note = el('<p class="bd-as-note bd-full">The Assamese spelling is filled in for you. Check it and correct it if needed.</p>');
    var grid = g1.querySelector('.bd-grid'); if (grid) grid.appendChild(note);
    // Family address, optional: bride's under the bride's parents, groom's under the groom's parents
    [['bd-bride-parents', 'bd-bride-addr', "Bride's family address", 'e.g. Ward 5, Jorhat, Assam'],
     ['bd-groom-parents', 'bd-groom-addr', "Groom's family address", 'e.g. Lachit Nagar, Guwahati']].forEach(function (x) {
      var w = g1.querySelector('[data-f="' + x[0] + '"]'); if (!w || document.getElementById(x[1])) return;
      var box = el('<div style="margin-top:8px"><label class="form-label" for="' + x[1] + '">' + x[2] + ' <span class="bd-opt">(optional)</span></label><input type="text" id="' + x[1] + '" class="form-input" autocomplete="off"></div>');
      box.querySelector('input').placeholder = x[3];
      var msg = w.querySelector('.bd-msg'); if (msg) w.insertBefore(box, msg); else w.appendChild(box);
    });
    function run() {
      var send = {};
      ids.forEach(function (id) {
        var v = (document.getElementById(id) || {}).value || ''; v = v.trim();
        var box = document.querySelector('.bd-as input[data-for="' + id + '"]');
        if (!box || box.dataset.edited) return;
        if (!v) { box.value = ''; last[id] = ''; return; }
        if (last[id] !== v) send[id.replace('bd-', '')] = v;
      });
      var keys = Object.keys(send); if (!keys.length) return;
      keys.forEach(function (k) { var b = document.querySelector('.bd-as input[data-for="bd-' + k + '"]'); if (b) b.parentNode.classList.add('busy'); });
      fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({names: send})})
        .then(function (r) { return r.json(); })
        .then(function (j) {
          keys.forEach(function (k) {
            var b = document.querySelector('.bd-as input[data-for="bd-' + k + '"]'); if (!b) return;
            b.parentNode.classList.remove('busy');
            var a = j && j.ok && j.names ? j.names[k] : '';
            if (a && !b.dataset.edited) { b.value = a; last['bd-' + k] = send[k]; }
            else if (!b.value) b.placeholder = 'Type the Assamese here, or leave it to us';
          });
        })
        .catch(function () { keys.forEach(function (k) { var b = document.querySelector('.bd-as input[data-for="bd-' + k + '"]'); if (b) { b.parentNode.classList.remove('busy'); if (!b.value) b.placeholder = 'Type the Assamese here, or leave it to us'; } }); });
    }
  }

  // The whole Cover and Inside boxes open their pickers, not only the Change / Choose words
  function pickerButtons() {
    return Array.prototype.filter.call(document.querySelectorAll('#booking-main-view button'), function (b) { return /^(change|choose)$/i.test(b.textContent.trim()); });
  }
  function cardOf(b, all) {
    var n = b;
    for (var i = 0; i < 6 && n.parentElement; i++) {
      var p = n.parentElement;
      if (all.length > 1 && all.every(function (x) { return p.contains(x); })) return n;
      n = p;
    }
    return b.parentElement && b.parentElement.parentElement;
  }
  function wholeCards() {
    var all = pickerButtons();
    all.forEach(function (b) { var c = cardOf(b, all); if (c) c.style.cursor = 'pointer'; });
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('button, a, input, label')) return;
    var all = pickerButtons();
    for (var i = 0; i < all.length; i++) { var c = cardOf(all[i], all); if (c && c.contains(e.target)) { all[i].click(); return; } }
  });

  // Design pickers: first tap opens a big view with swipe and zoom, "Choose this design" picks it
  function pickerGrid(view) {
    var best = null, bestN = 0;
    Array.prototype.forEach.call(view.querySelectorAll('div'), function (d) {
      var n = 0; for (var i = 0; i < d.children.length; i++) if (d.children[i].querySelector('img')) n++;
      if (n > bestN) { bestN = n; best = d; }
    });
    return bestN >= 3 ? best : null;
  }
  function pickerViews() {
    return Array.prototype.filter.call(document.querySelectorAll('h3'), function (h) { return /^select (a cover|card inside)$/i.test(h.textContent.trim()); })
      .map(function (h) { var v = h; while (v.parentElement && !v.querySelector('button')) v = v.parentElement; while (v.parentElement && !/back to form/i.test(v.textContent.slice(0, 40))) v = v.parentElement; return v; });
  }
  function bigImg(tile) {
    var imgs = tile.querySelectorAll('img'), best = imgs[0];
    Array.prototype.forEach.call(imgs, function (im) { if ((im.naturalWidth || 0) > (best.naturalWidth || 0)) best = im; });
    return best ? (best.currentSrc || best.src) : '';
  }
  var zvPicking = false;
  function openViewer(tiles, idx, isInside) {
    var box = document.createElement('div'); box.className = 'bd-zv';
    box.innerHTML = '<button class="bd-zv-x" aria-label="Close">×</button><button class="bd-zv-nav bd-zv-prev" aria-label="Previous">‹</button><img alt=""><button class="bd-zv-nav bd-zv-next" aria-label="Next">›</button><div class="bd-zv-t"></div><div class="bd-zv-p"></div><div class="bd-zv-c"></div><button class="bd-zv-go">Choose this design</button>';
    document.body.appendChild(box);
    var img = box.querySelector('img');
    function show(i) {
      idx = (i + tiles.length) % tiles.length;
      var t = tiles[idx], ps = t.querySelectorAll('p');
      img.classList.remove('bd-zoomed'); img.src = bigImg(t);
      box.querySelector('.bd-zv-t').textContent = ps[0] ? ps[0].textContent : (isInside ? 'Inside design ' + (idx + 1) : '');
      box.querySelector('.bd-zv-p').textContent = ps[1] ? ps[1].textContent + ' / card' : (isInside ? 'Included' : '');
      box.querySelector('.bd-zv-c').textContent = (idx + 1) + ' of ' + tiles.length + ' · swipe or use the arrows · tap the picture to zoom';
    }
    function close() { document.removeEventListener('keydown', key); box.remove(); }
    function key(e) { if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(idx - 1); else if (e.key === 'ArrowRight') show(idx + 1); }
    document.addEventListener('keydown', key);
    box.querySelector('.bd-zv-x').onclick = close;
    box.querySelector('.bd-zv-prev').onclick = function () { show(idx - 1); };
    box.querySelector('.bd-zv-next').onclick = function () { show(idx + 1); };
    img.onclick = function () { img.classList.toggle('bd-zoomed'); };
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    box.querySelector('.bd-zv-go').onclick = function () { var t = tiles[idx]; close(); zvPicking = true; try { t.click(); } finally { zvPicking = false; } };
    var sx = null;
    box.addEventListener('touchstart', function (e) { if (e.touches.length === 1) sx = e.touches[0].clientX; }, {passive: true});
    box.addEventListener('touchend', function (e) { if (sx === null || img.classList.contains('bd-zoomed')) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1)); });
    show(idx);
  }
  document.addEventListener('click', function (e) {
    if (zvPicking || e.target.closest('.bd-zv')) return;
    var views = pickerViews();
    for (var v = 0; v < views.length; v++) {
      var grid = pickerGrid(views[v]); if (!grid || !grid.contains(e.target)) continue;
      var tiles = Array.prototype.filter.call(grid.children, function (c) { return c.querySelector('img'); });
      for (var i = 0; i < tiles.length; i++) if (tiles[i].contains(e.target)) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        openViewer(tiles, i, /inside/i.test(views[v].textContent.slice(0, 60)));
        return;
      }
    }
  }, true);

  function clearBad(w) {
    if (!w) return; w.classList.remove('bd-bad');
    var m = document.getElementById('booking-message'), left = document.querySelectorAll('.bd-bad').length;
    if (m && /missing, marked in red/.test(m.textContent)) m.textContent = left ? (left === 1 ? 'One detail is missing, marked in red.' : left + ' details are missing, marked in red.') : '';
  }
  function setBad(key, msg) { var w = document.querySelector('[data-f="' + key + '"]'); if (!w) return null; w.classList.add('bd-bad'); w.querySelector('.bd-msg').textContent = msg; return w; }
  function val(id) { var n = document.getElementById(id); return n ? n.value.trim() : ''; }

  async function upload(kind) {
    if (!files[kind].length) return [];
    var fd = new FormData(); fd.append('kind', kind);
    files[kind].forEach(function (f) { fd.append('files[]', f, f.name); });
    var r = await fetch(UPLOAD, {method: 'POST', body: fd});
    var j = await r.json().catch(function () { return {ok: false}; });
    if (!j.ok) throw new Error(j.error || 'Upload failed');
    return j.files || [];
  }

  // Replaces the page's submitBooking: checks the new fields, uploads files, then shows the result.
  window.submitBooking = async function (e) {
    e.preventDefault();
    var form = e.target;
    var bad = [];
    function need(ok, key, msg) { if (!ok) { var w = setBad(key, msg); if (w) bad.push(w); } }
    var phone = String(form.whatsapp.value || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    need(val('bd-event'), 'bd-event', 'Please enter the event, e.g. Engagement.');
    need(document.querySelector('#bd-side .bd-chip.on'), 'bd-side', 'Please pick who is inviting.');
    need(val('bd-bride'), 'bd-bride', 'Please enter the bride\'s name.');
    need(val('bd-groom'), 'bd-groom', 'Please enter the groom\'s name.');
    var inv = (document.querySelector('#bd-for .bd-chip.on') || {dataset: {}}).dataset.v || '';
    need(inv, 'bd-for', 'Please pick what the invitation is for.');
    if (inv) {
      var la = inv === 'Both' ? 'wedding ' : '';
      need(form.date.value, 'date', 'Please pick the ' + la + 'date.');
      need(val('bd-a-time'), 'bd-a-time', 'Please enter the ' + la + 'time.');
      need(val('bd-a-venue'), 'bd-a-venue', 'Please enter the ' + la + 'venue.');
      if (inv === 'Both') {
        need(val('bd-b-date'), 'bd-b-date', 'Please pick the reception date.');
        need(val('bd-b-time'), 'bd-b-time', 'Please enter the reception time.');
        need(val('bd-b-venue'), 'bd-b-venue', 'Please enter the reception venue.');
      }
    }
    need(String(form.name.value || '').trim(), 'name', 'Please enter your name.');
    need(/^[6-9]\d{9}$/.test(phone), 'whatsapp', 'Please enter a 10-digit WhatsApp number.');
    need(/^\d{6}$/.test(String(form.pincode.value || '').trim()), 'pincode', 'Please enter a 6-digit pincode.');
    var q = parseInt(form.quantity.value, 10);
    if (!(q >= 100)) { form.quantity.value = 100; if (window.updateTotalCalculator) window.updateTotalCalculator(); }
    var m = document.getElementById('booking-message');
    if (bad.length) {
      bad[0].scrollIntoView({behavior: 'smooth', block: 'center'});
      var fi = bad[0].querySelector('input,textarea,button'); if (fi) setTimeout(function () { fi.focus({preventScroll: true}); }, 350);
      m.textContent = bad.length === 1 ? 'One detail is missing, marked in red.' : bad.length + ' details are missing, marked in red.';
      m.className = 'text-center text-xs mt-1 min-h-[1rem] text-red-500 font-bold';
      return;
    }
    m.textContent = '';
    form.whatsapp.value = phone;
    var btn = document.getElementById('booking-submit-btn');
    btn.disabled = true; btn.textContent = files.caricature.length || files.content.length ? 'Uploading photos…' : 'Booking…';
    var orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    var cariUrls = [], contentUrls = [];
    try { cariUrls = await upload('caricature'); contentUrls = await upload('content'); }
    catch (err) {
      btn.disabled = false; btn.innerHTML = 'Request Free Draft';
      var mm = document.getElementById('booking-message'); mm.textContent = err.message + ' You can also book without files and send them on WhatsApp.'; mm.className = 'text-center text-xs mt-1 text-red-500 font-bold';
      return;
    }
    var side = (document.querySelector('#bd-side .bd-chip.on') || {}).dataset; side = side ? side.v : '';
    var d = {
      'Event': val('bd-event'), 'Invite from': side,
      'Bride': val('bd-bride'), "Bride's parents": val('bd-bride-parents'),
      'Groom': val('bd-groom'), "Groom's parents": val('bd-groom-parents'),
      'Invitation for': inv
    };
    [['bd-bride', 'Bride (Assamese)'], ['bd-groom', 'Groom (Assamese)'], ['bd-bride-parents', "Bride's parents (Assamese)"], ['bd-groom-parents', "Groom's parents (Assamese)"]].forEach(function (p) {
      var a = document.querySelector('.bd-as input[data-for="' + p[0] + '"]'); if (a && a.value.trim() && val(p[0])) d[p[1]] = a.value.trim();
    });
    var nice = function (v) { var p = String(v || '').split('-'); var mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return p.length === 3 ? (+p[2]) + ' ' + mo[+p[1] - 1] + ' ' + p[0] : v; };
    var pa = inv === 'Both' ? 'Wedding ' : '';
    d[pa + (pa ? 'date' : 'Date')] = nice(form.date.value); d[pa + (pa ? 'time' : 'Time')] = val('bd-a-time');
    d[pa + (pa ? 'venue' : 'Venue')] = val('bd-a-venue'); d[pa + (pa ? 'location' : 'Location')] = val('bd-a-location');
    if (inv === 'Both') { d['Reception date'] = nice(val('bd-b-date')); d['Reception time'] = val('bd-b-time'); d['Reception venue'] = val('bd-b-venue'); d['Reception location'] = val('bd-b-location'); }
    Object.assign(d, {
      "Bride's family address": ((document.getElementById('bd-bride-addr') || {}).value || '').trim(),
      "Groom's family address": ((document.getElementById('bd-groom-addr') || {}).value || '').trim(),
      'Regards': Array.prototype.map.call(document.querySelectorAll('#bd-regards-list input'), function (i) { return i.value.trim(); }).filter(Boolean).join(', '),
      'Caricature': document.getElementById('bd-cari').checked ? 'Yes' + (cariUrls.length ? ' (' + cariUrls.length + (cariUrls.length === 1 ? ' photo)' : ' photos)') : ' (photos to follow)') : 'No',
      'Notes': val('bd-notes')
    });
    var payload = {
      orderId: orderId,
      productId: document.getElementById('booking-product-id').value,
      productName: document.getElementById('booking-product-title').value,
      customerName: form.name.value, whatsapp: form.whatsapp.value, quantity: form.quantity.value,
      weddingDate: form.date.value, pincode: form.pincode.value,
      coverImageUrl: document.getElementById('booking-product-image-input').value,
      insideCardUrl: document.getElementById('booking-inside-design-url').value,
      details: d, caricaturePhotos: cariUrls, contentFiles: contentUrls
    };
    if (inv !== 'Other event') delete d['Invitation for'];
    var lines = Object.keys(d).filter(function (k) { return d[k]; }).map(function (k) { return '*' + k + ':* ' + d[k]; });
    if (d['Location']) { /* keep */ }
    var text = 'Hi The Meraki! I just booked on your website.\n*Order:* ' + orderId + '\n*Design:* ' + payload.productName +
      '\n*Quantity:* ' + payload.quantity + ' cards\n*Name:* ' + payload.customerName + '\n*Pincode:* ' + payload.pincode + '\n\n' + lines.join('\n') +
      (cariUrls.length ? '\n\n*Caricature photos:*\n' + cariUrls.join('\n') : '') + (contentUrls.length ? '\n\n*Written content files:*\n' + contentUrls.join('\n') : '');

    if (!TEST) {
      // Live: same sheet as today, plus the details. (Turned on only when the new panel goes live.)
      try {
        await fetch('https://script.google.com/macros/s/AKfycbwYp3gwlPWyjsPm8VL_e0xivDtnYD6pykeS7lObQG4BPsC-qbir1L1Yr1d9Y_6QM_5JSw/exec',
          {method: 'POST', mode: 'no-cors', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(Object.assign({}, payload, {details: lines.join(' | ').replace(/\*/g, ''), caricaturePhotos: cariUrls.join(' '), contentFiles: contentUrls.join(' ')}))});
      } catch (err2) { /* the WhatsApp message below still carries everything */ }
      saveForTeam(orderId, payload, d, cariUrls, contentUrls);
    } else {
      console.log('[TEST] booking not sent. Payload:', payload);
    }

    // Hand the details to the order page (same site), so they show there and reach the Hub.
    try {
      var hubVals = Object.assign({}, d, {"Files": cariUrls.concat(contentUrls).join('\n')});
      localStorage.setItem('meraki-content-' + orderId, JSON.stringify(hubVals));
      localStorage.setItem('meraki-booked-' + orderId, new Date().toISOString());
      localStorage.setItem('meraki-welcome-' + orderId, String(form.whatsapp.value || ''));
      // Test copy only: keep the order itself too, so the Hub test copy can show it without touching real data.
      if (TEST) localStorage.setItem('meraki-testorder-' + orderId, JSON.stringify({customer: payload.customerName, phone: payload.whatsapp,
        product: payload.productName, qty: payload.quantity, pincode: payload.pincode, date: payload.weddingDate, event: d['Event'] || 'Wedding',
        cover: payload.coverImageUrl, bookedAt: new Date().toISOString()}));
    } catch (err3) {}

    // Success screen (reuses the page's own)
    document.getElementById('success-order-id').innerText = orderId;
    document.getElementById('success-product-name').innerText = payload.productName;
    document.getElementById('success-quantity').innerText = payload.quantity;
    try {
      var sq = document.getElementById('success-quantity').parentNode, box = sq.parentNode;
      box.querySelectorAll('.bd-sum').forEach(function (x) { x.remove(); });
      var tot = '', mm2 = (form.textContent || '').match(/(\d+)\s*[×x]\s*₹\s*([\d,]+)/);
      if (mm2) tot = '₹' + (parseInt(mm2[1], 10) * parseInt(mm2[2].replace(/,/g, ''), 10)).toLocaleString('en-IN');
      [['Event date', d['Date'] || d['Wedding date'] || ''], ['Total', tot ? tot + ' (pay after you approve the design)' : '']].forEach(function (r) {
        if (!r[1]) return; var row = sq.cloneNode(true); row.classList.add('bd-sum');
        row.children[0].textContent = r[0] + ':'; row.children[1].removeAttribute('id'); row.children[1].textContent = r[1]; box.appendChild(row);
      });
    } catch (e4) {}
    if (TEST) try {
      var hubA = document.getElementById('bd-hub-test') || document.createElement('a');
      hubA.id = 'bd-hub-test'; hubA.href = '/meraki-hub-test/preview.html?details&local=' + encodeURIComponent(orderId); hubA.target = '_blank';
      hubA.textContent = 'Test copy: see this order in the Hub test →';
      hubA.style.cssText = 'display:block;margin:10px auto 0;font-size:12px;color:#7A1F2B;text-align:center;text-decoration:underline';
      document.getElementById('booking-success-container').appendChild(hubA);
    } catch (e5) {}
    var wa = document.getElementById('success-wa-btn');
    if (wa) wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
    var succ = document.getElementById('booking-success-container');
    var h3 = succ.querySelector('h3');
    if (h3 && h3.nextElementSibling && h3.nextElementSibling.tagName === 'P') h3.nextElementSibling.style.display = 'none';
    Array.prototype.forEach.call(succ.querySelectorAll('h4'), function (h) { if (/what happens next/i.test(h.textContent)) h.parentNode.style.display = 'none'; });
    if (wa) {
      // The details already reach the team with the booking, so no WhatsApp step here
      wa.style.display = 'none';
      var waNote = wa.nextElementSibling; if (waNote && waNote.tagName === 'P') waNote.style.display = 'none';
    }
    var extra = succ.querySelector('#bd-success-extra');
    if (!extra) { extra = document.createElement('div'); extra.id = 'bd-success-extra'; extra.style.cssText = 'width:100%;display:flex;flex-direction:column;gap:8px;margin-bottom:12px'; }
    if (TEST && h3) { var tb = succ.querySelector('#bd-test-note') || el('<p class="bd-test" id="bd-test-note" style="width:100%;margin-bottom:12px">Test copy: this booking was not sent to the team.</p>'); h3.after(tb); }
    extra.innerHTML = ORDER_PAGE
      ? '<p style="font-size:13px;color:#3d2c33;margin:0">Your first draft will be ready on your order page within 24 hours. We\'ll message you on WhatsApp when it\'s there.</p>' +
        '<a href="' + HUB + '?order=' + encodeURIComponent(orderId) + '&k=card" style="display:block;background:#1a0510;color:#fff;border-radius:12px;padding:12px;font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;text-decoration:none">Open your order page</a>'
      : '<p style="font-size:13px;color:#3d2c33;margin:0">We have all your details. Your first draft will come on WhatsApp within 24 hours.</p>';
    var anchorEl = (wa && wa.nextElementSibling && wa.nextElementSibling.tagName === 'P') ? wa.nextElementSibling : wa;
    if (anchorEl) anchorEl.after(extra); else succ.appendChild(extra);
    document.getElementById('booking-main-view').classList.add('hidden');
    succ.classList.remove('hidden'); succ.classList.add('flex');
    if (window.lucide) window.lucide.createIcons();
    btn.disabled = false; btn.innerHTML = 'Request Free Draft';
  };


  // ---- Modern hero (replaces the top section) ----
  function modernHero() {
    var sec = document.getElementById('home'); if (!sec || sec.dataset.mh) return; sec.dataset.mh = '1';
    var st = document.createElement('style');
    st.textContent = [
      '#home.mh{display:block;text-align:left;padding:28px 18px 26px;min-height:0;overflow:visible}',
      '#home.mh>*:not(.mh-wrap){display:none!important}',
      '.mh-wrap{max-width:1160px;margin:0 auto;display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center}',
      '.mh-eyebrow{display:inline-flex;align-items:center;gap:8px;background:#fff;border:1px solid #f0dfe4;color:#8a0e2b;font-size:12px;font-weight:600;padding:7px 14px 7px 8px;border-radius:999px;box-shadow:0 2px 10px rgba(179,18,55,.06)}',
      '.mh-eyebrow b{background:#b31237;color:#fff;font-size:10px;letter-spacing:.08em;padding:3px 8px;border-radius:999px;text-transform:uppercase}',
      '.mh-h{font-family:inherit;font-size:clamp(38px,5.6vw,72px);line-height:1.02;letter-spacing:-.025em;color:#1a0510;margin:20px 0 16px;font-weight:600}',
      '.mh-h i{font-style:italic;font-weight:500;background:linear-gradient(90deg,#b31237,#e0553a 60%,#c77d2b);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:6px}',
      '.mh-p{font-size:17px;line-height:1.6;color:#5c4d54;max-width:470px;margin:0}',
      '.mh-cta{display:flex;gap:12px;margin-top:28px;flex-wrap:wrap}',
      '.mh-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:52px;padding:0 26px;border-radius:14px;font-weight:700;font-size:15px;cursor:pointer;transition:transform .15s,box-shadow .15s,background .15s;text-decoration:none;border:0}',
      '.mh-btn:active{transform:scale(.97)}',
      '.mh-pri{background:#b31237;color:#fff;box-shadow:0 10px 24px -8px rgba(179,18,55,.55)}.mh-pri:hover{background:#9a0f2f;transform:translateY(-1px)}',
      '.mh-sec{background:#fff;color:#1a0510;border:1px solid #e9dde1}.mh-sec:hover{border-color:#b31237;color:#b31237}',
      '.mh-wa{background:#fff;color:#1a0510;border:1px solid #e9dde1}.mh-wa svg{color:#25d366}',
      '.mh-stats{display:flex;gap:0;margin-top:34px;border-top:1px solid #f0e4e8;padding-top:22px;max-width:500px}',
      '.mh-stat{flex:1;padding-right:16px}.mh-stat+.mh-stat{padding-left:16px;border-left:1px solid #f0e4e8}',
      '.mh-stat strong{display:block;font-size:22px;color:#1a0510;letter-spacing:-.01em}.mh-stat span{font-size:12px;color:#8b7c83;line-height:1.35;display:block;margin-top:2px}',
      '.mh-stars{color:#e0a43a!important;letter-spacing:1px;font-size:11px;font-style:normal;display:block;margin-top:2px}',
      '.mh-art{position:relative;height:500px}',
      '.mh-art .mh-ph{position:absolute;border-radius:22px;overflow:hidden;background:#f6eef1;box-shadow:0 30px 60px -20px rgba(26,5,16,.35),0 0 0 6px #fff;transition:transform .5s cubic-bezier(.2,.8,.2,1)}',
      '.mh-art .mh-ph img{width:100%;height:100%;object-fit:cover;display:block}',
      '.mh-p1{width:58%;height:78%;left:21%;top:4%;z-index:3}',
      '.mh-p2{width:44%;height:58%;left:0;top:30%;transform:rotate(-7deg);z-index:2}',
      '.mh-p3{width:44%;height:58%;right:0;top:18%;transform:rotate(7deg);z-index:1}',
      '.mh-art:hover .mh-p2{transform:rotate(-10deg) translateX(-8px)}.mh-art:hover .mh-p3{transform:rotate(10deg) translateX(8px)}',
      '.mh-chip{position:absolute;z-index:4;background:#fff;border-radius:14px;padding:10px 14px;box-shadow:0 12px 30px -10px rgba(26,5,16,.3);font-size:12.5px;font-weight:600;color:#1a0510;display:flex;align-items:center;gap:8px;animation:mhFloat 4s ease-in-out infinite}',
      '.mh-chip i{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;font-style:normal;font-size:14px}',
      '.mh-c1{left:2%;bottom:6%}.mh-c1 i{background:#fdecef;color:#b31237}',
      '.mh-c2{right:0;top:2%;animation-delay:1.5s}.mh-c2 i{background:#eaf7ef;color:#1e9e55}',
      '.mh-chip small{display:block;font-weight:500;color:#8b7c83;font-size:11px}',
      '@keyframes mhFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}',
      '.mh-in{animation:mhIn .7s cubic-bezier(.2,.8,.2,1) both}.mh-d1{animation-delay:.08s}.mh-d2{animation-delay:.16s}.mh-d3{animation-delay:.24s}.mh-d4{animation-delay:.32s}',
      '@keyframes mhIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}',
      '@media (max-width:860px){.mh-wrap{grid-template-columns:1fr;gap:22px}.mh-art{height:300px;order:-1;margin:0 6px}.mh-h{margin:14px 0 10px}.mh-p{font-size:15px}',
      '.mh-cta{margin-top:20px}.mh-cta .mh-btn{flex:1;height:50px;padding:0 14px}.mh-wa{display:none}.mh-stats{margin-top:22px;padding-top:16px}.mh-stat strong{font-size:18px}',
      '.mh-chip{padding:8px 10px;font-size:11.5px}.mh-chip i{width:24px;height:24px}#home.mh{padding:14px 16px 18px}}'
    ].join('\n');
    document.head.appendChild(st);
    var wa = 'https://wa.me/916003659475?text=' + encodeURIComponent("Hi The Meraki! I'm interested in your wedding cards.");
    var waIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 2.5 1 3 .8 3.6.7.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>';
    var wrap = document.createElement('div'); wrap.className = 'mh-wrap';
    wrap.innerHTML =
      '<div>' +
        '<span class="mh-eyebrow mh-in"><b>Free</b> First draft before you pay</span>' +
        '<h1 class="mh-h mh-in mh-d1 font-serif">The Art of <i>Invitation</i></h1>' +
        '<p class="mh-p mh-in mh-d2">Assamese and modern wedding cards, designed for your story, printed and delivered free across India in 7 days.</p>' +
        '<div class="mh-cta mh-in mh-d3">' +
          '<button type="button" class="mh-btn mh-pri" data-mh="start">Get your free draft</button>' +
          '<button type="button" class="mh-btn mh-sec" data-mh="browse">Browse designs</button>' +
          '<a class="mh-btn mh-wa" target="_blank" rel="noopener" href="' + wa + '">' + waIcon + 'WhatsApp</a>' +
        '</div>' +
        '<div class="mh-stats mh-in mh-d4">' +
          '<div class="mh-stat"><strong>7,500+</strong><span>orders delivered <em class="mh-stars">★★★★★</em></span></div>' +
          '<div class="mh-stat"><strong>From ₹25</strong><span>per card, all-inclusive</span></div>' +
          '<div class="mh-stat"><strong>7 days</strong><span>free delivery, pan-India</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="mh-art mh-in mh-d2">' +
        '<div class="mh-ph mh-p2"><img alt="" loading="eager"></div>' +
        '<div class="mh-ph mh-p3"><img alt="" loading="eager"></div>' +
        '<div class="mh-ph mh-p1"><img alt="" loading="eager"></div>' +
        '<div class="mh-chip mh-c1"><i>✎</i><div>Free first draft<small>Pay only after you approve</small></div></div>' +
        '<div class="mh-chip mh-c2"><i>✓</i><div>Delivered in 7 days<small>Free, anywhere in India</small></div></div>' +
      '</div>';
    sec.classList.add('mh'); sec.appendChild(wrap);
    wrap.querySelector('[data-mh="start"]').onclick = function () {
      if (typeof window.startOrder === 'function') window.startOrder();
      else { var b = document.querySelector('button[onclick*="startOrder"]'); if (b) b.click(); }
    };
    wrap.querySelector('[data-mh="browse"]').onclick = function () { var c = document.getElementById('collections'); if (c) c.scrollIntoView({behavior: 'smooth'}); };
    // Pictures: the catalogue's own photos (fall back to whatever the catalogue shows)
    var want = ['Classic Assamese with caricatures', 'The Assamese Heritage', 'Royal Ribbon'];
    var slots = [wrap.querySelector('.mh-p1 img'), wrap.querySelector('.mh-p2 img'), wrap.querySelector('.mh-p3 img')];
    function fill(srcs) { srcs.slice(0, 3).forEach(function (u, i) { if (u) slots[i].src = u; }); }
    fetch(TEST ? '/meraki-cards-test/products.php' : 'products.json').then(function (r) { return r.json(); }).then(function (j) {
      var arr = Array.isArray(j) ? j : (j.products || []);
      function img(p) { var x = p && (p.image || (p.images && p.images[0])); return typeof x === 'object' && x ? x.url : x; }
      var picks = want.map(function (t) { return img(arr.filter(function (p) { return p.title === t; })[0]); });
      arr.forEach(function (p) { if (picks.filter(Boolean).length < 3 && picks.indexOf(img(p)) < 0) picks.push(img(p)); });
      fill(picks.filter(Boolean));
    }).catch(function () {
      fill(Array.prototype.slice.call(document.querySelectorAll('#collections img[alt]')).map(function (i) { return i.src; }));
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', modernHero); else modernHero();
  // The form is in the page from the start; build again in case it was re-rendered.
  setTimeout(build, 800);
})();
