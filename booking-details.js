/* The Meraki Event: complete booking panel (TEST COPY).
   Adds every detail needed for the first draft to the card booking form: event, whose side,
   names and parents, date, time, venue, regards, location link for the QR, caricature photos,
   written content as a file, special notes. In this test copy nothing is sent to the sheet. */
(function () {
  'use strict';
  var TEST = location.pathname.indexOf('-test') !== -1;
  var HUB = TEST ? '/meraki-hub-test/' : '/meraki-hub/';
  var UPLOAD = '/meraki-cards-test/booking-files.php';
  var WA = '916003659475';

  var css = [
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
    fetch('/meraki-cards-test/products.php').then(function (r) { return r.json(); }).then(function (j) {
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
      '<div class="pb-step"><span class="pb-n">2</span><span><b>Get your first draft</b> within 24 hours, on your order page and WhatsApp.</span></div>' +
      '<div class="pb-step"><span class="pb-n">3</span><span><b>Approve it.</b> We print, make and deliver within 7 days.</span></div>';
    return true;
  }
  var tdTimer = setInterval(function () { if (tidyDetails()) clearInterval(tdTimer); }, 500);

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
    var nice = function (v) { var p = String(v || '').split('-'); var mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return p.length === 3 ? (+p[2]) + ' ' + mo[+p[1] - 1] + ' ' + p[0] : v; };
    var pa = inv === 'Both' ? 'Wedding ' : '';
    d[pa + (pa ? 'date' : 'Date')] = nice(form.date.value); d[pa + (pa ? 'time' : 'Time')] = val('bd-a-time');
    d[pa + (pa ? 'venue' : 'Venue')] = val('bd-a-venue'); d[pa + (pa ? 'location' : 'Location')] = val('bd-a-location');
    if (inv === 'Both') { d['Reception date'] = nice(val('bd-b-date')); d['Reception time'] = val('bd-b-time'); d['Reception venue'] = val('bd-b-venue'); d['Reception location'] = val('bd-b-location'); }
    Object.assign(d, {
      'Regards': Array.prototype.map.call(document.querySelectorAll('#bd-regards-list input'), function (i) { return i.value.trim(); }).filter(Boolean).join(', '),
      'Caricature': document.getElementById('bd-cari').checked ? 'Yes' + (cariUrls.length ? ' (' + cariUrls.length + ' photos)' : ' (photos to follow)') : 'No',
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
    } else {
      console.log('[TEST] booking not sent. Payload:', payload);
    }

    // Hand the details to the order page (same site), so they show there and reach the Hub.
    try {
      var hubVals = Object.assign({}, d, {"Files": cariUrls.concat(contentUrls).join('\n')});
      localStorage.setItem('meraki-content-' + orderId, JSON.stringify(hubVals));
      localStorage.setItem('meraki-booked-' + orderId, new Date().toISOString());
      localStorage.setItem('meraki-welcome-' + orderId, String(form.whatsapp.value || ''));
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
    extra.innerHTML = '<p style="font-size:13px;color:#3d2c33;margin:0">Your first draft will be ready on your order page within 24 hours. We\'ll message you on WhatsApp when it\'s there.</p>' +
      '<a href="' + HUB + '?order=' + encodeURIComponent(orderId) + '&k=card" style="display:block;background:#1a0510;color:#fff;border-radius:12px;padding:12px;font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;text-decoration:none">Open your order page</a>';
    var anchorEl = (wa && wa.nextElementSibling && wa.nextElementSibling.tagName === 'P') ? wa.nextElementSibling : wa;
    if (anchorEl) anchorEl.after(extra); else succ.appendChild(extra);
    document.getElementById('booking-main-view').classList.add('hidden');
    succ.classList.remove('hidden'); succ.classList.add('flex');
    if (window.lucide) window.lucide.createIcons();
    btn.disabled = false; btn.innerHTML = 'Request Free Draft';
  };


  // ---- Meru, the flying guide: a small envelope with wings that flies beside the part of the form the customer is on ----
  function guide() {
    var form = document.getElementById('booking-form');
    if (!form || !form.dataset.bd || document.getElementById('bd-guide')) return;
    if (sessionStorage.getItem('bd-guide-off')) return;
    var gcss = '#bd-guide{position:fixed;right:14px;top:120px;z-index:9999;display:none;align-items:flex-start;gap:6px;flex-direction:row-reverse;transition:top .7s cubic-bezier(.34,1.4,.64,1),opacity .3s;pointer-events:none}' +
      '#bd-guide .m{width:60px;height:53px;flex:none;pointer-events:auto;cursor:pointer;animation:bdBob 2.4s ease-in-out infinite;filter:drop-shadow(0 4px 6px rgba(80,10,30,.25))}' +
      '#bd-guide .w1{transform-origin:14px 26px;animation:bdFlapL .35s ease-in-out infinite alternate}' +
      '#bd-guide .w2{transform-origin:50px 26px;animation:bdFlapR .35s ease-in-out infinite alternate}' +
      '#bd-guide .b{max-width:210px;background:#1a0510;color:#fff;font:600 12.5px/1.35 system-ui,sans-serif;padding:9px 26px 9px 11px;border-radius:14px 4px 14px 14px;margin-top:6px;opacity:0;transform:translateX(8px) scale(.96);transition:opacity .25s,transform .25s;pointer-events:none;position:relative;box-shadow:0 6px 16px rgba(26,5,16,.25)}' +
      '#bd-guide .b.on{opacity:1;transform:none}#bd-guide .b.on .x{pointer-events:auto}' +
      '#bd-guide .x{position:absolute;top:4px;right:6px;background:none;border:0;color:#f3c6d3;font-size:15px;line-height:1;cursor:pointer;padding:2px}' +
      '#bd-guide.fly .m{animation:bdBob .5s ease-in-out infinite}' +
      '@keyframes bdBob{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-6px) rotate(3deg)}}' +
      '@keyframes bdFlapL{from{transform:rotate(18deg)}to{transform:rotate(-22deg)}}' +
      '@keyframes bdFlapR{from{transform:rotate(-18deg)}to{transform:rotate(22deg)}}' +
      '@media (prefers-reduced-motion:reduce){#bd-guide,#bd-guide .m,#bd-guide .w1,#bd-guide .w2{animation:none!important;transition:none!important}}';
    var st = document.createElement('style'); st.textContent = gcss; document.head.appendChild(st);
    var g = document.createElement('div'); g.id = 'bd-guide'; g.setAttribute('aria-live', 'polite');
    g.innerHTML = '<svg class="m" viewBox="0 0 64 56" role="img" aria-label="Meru, your booking guide">' +
      '<path class="w1" d="M14 26 C2 14 0 30 4 36 C8 40 13 34 14 30Z" fill="#fde7ee" stroke="#8b1538" stroke-width="2"/>' +
      '<path class="w2" d="M50 26 C62 14 64 30 60 36 C56 40 51 34 50 30Z" fill="#fde7ee" stroke="#8b1538" stroke-width="2"/>' +
      '<rect x="12" y="14" width="40" height="30" rx="7" fill="#fff8f0" stroke="#8b1538" stroke-width="2.5"/>' +
      '<path d="M13 18 L32 33 L51 18" fill="none" stroke="#8b1538" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<circle cx="24" cy="23" r="2.3" fill="#1a0510"/><circle cx="40" cy="23" r="2.3" fill="#1a0510"/>' +
      '<circle cx="20" cy="31" r="2.4" fill="#f7a8bc" opacity=".8"/><circle cx="44" cy="31" r="2.4" fill="#f7a8bc" opacity=".8"/>' +
      '<path d="M32 40 C29 37 26.5 35 28.5 33 C30 31.8 31.5 32.6 32 33.8 C32.5 32.6 34 31.8 35.5 33 C37.5 35 35 37 32 40Z" fill="#c8102e"/>' +
      '</svg><div class="b"><span class="t"></span><button type="button" class="x" aria-label="Hide guide">×</button></div>';
    document.body.appendChild(g);
    var bubble = g.querySelector('.b'), text = g.querySelector('.t'), hideT = 0, current = null, seen = {}, flyT = 0;
    var groups = [form.querySelector('.bd-qrow')].concat(Array.prototype.slice.call(form.querySelectorAll('.bd-group')));
    var tips = [
      'Hi, I\'m Meru! Start with how many cards you need. 100 is the minimum.',
      'Write the names exactly as you want them printed on the card.',
      'Pick Wedding, Reception or Both. Paste a Google Maps link and we\'ll add a QR code.',
      'Want the two of you drawn on the front? Tick it and add your photos.',
      'Add the family names for the regards. Tap + Add member for more.',
      'Any special line, change or written content? Add it here, or skip it.',
      'Last step! Your WhatsApp number is where we send your first draft.'
    ];
    function say(msg, ms) {
      text.textContent = msg; bubble.classList.add('on');
      clearTimeout(hideT); hideT = setTimeout(function () { bubble.classList.remove('on'); }, ms || 5500);
    }
    function shown(n) { if (!n) return false; var r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; }
    // Only when the form itself is in front (not while the cover or inside picker is open)
    function onTop() {
      var mv = document.getElementById('booking-main-view') || form, r = form.getBoundingClientRect();
      var y = Math.min(Math.max(r.top + 40, innerHeight * 0.45), innerHeight - 160), hit = document.elementFromPoint(innerWidth / 2, y);
      return !!hit && mv.contains(hit);
    }
    function flyTo(n) {
      if (!n) return;
      var r = n.getBoundingClientRect();
      var top = Math.max(70, Math.min(innerHeight - 190, r.top + 2));
      if (Math.abs(parseFloat(g.style.top || 0) - top) > 4) { g.classList.add('fly'); clearTimeout(flyT); flyT = setTimeout(function () { g.classList.remove('fly'); }, 700); }
      g.style.top = top + 'px';
    }
    function pick(i, force) {
      if (i < 0) return;
      current = i; flyTo(groups[i]);
      if (force || !seen[i]) { seen[i] = 1; say(tips[i] || ''); }
    }
    function nearest() {
      var best = -1, bestD = 1e9;
      groups.forEach(function (n, i) { if (!n) return; var r = n.getBoundingClientRect(); if (r.height === 0) return; var d = Math.abs(r.top - innerHeight * 0.28); if (r.top < innerHeight * 0.75 && d < bestD) { bestD = d; best = i; } });
      return best;
    }
    var succ = document.getElementById('booking-success-container'), done = false;
    function tick() {
      if (succ && shown(succ) && !succ.classList.contains('hidden')) {
        g.style.display = 'flex';
        if (!done) { done = true; flyTo(succ.querySelector('h3') || succ); say('All done! Your first draft will be ready within 24 hours. 🎉', 8000); }
        return;
      }
      done = false;
      if (!shown(form) || !onTop()) { g.style.display = 'none'; if (!shown(form)) { seen = {}; current = null; } return; }
      if (g.style.display !== 'flex') { g.style.display = 'flex'; pick(0, true); return; }
      if (current !== null) flyTo(groups[current]);
    }
    form.addEventListener('focusin', function (e) {
      for (var i = 0; i < groups.length; i++) if (groups[i] && groups[i].contains(e.target)) { pick(i); return; }
    });
    var scT = 0;
    document.addEventListener('scroll', function () {
      if (g.style.display !== 'flex') return;
      if (current !== null) flyTo(groups[current]);
      clearTimeout(scT); scT = setTimeout(function () { var i = nearest(); if (i >= 0 && i !== current && !form.contains(document.activeElement)) pick(i); }, 350);
    }, true);
    addEventListener('resize', tick);
    g.querySelector('.m').addEventListener('click', function () { if (current !== null) say(tips[current] || '', 6500); });
    g.querySelector('.x').addEventListener('click', function () { sessionStorage.setItem('bd-guide-off', '1'); g.remove(); });
    var msg = document.getElementById('booking-message');
    if (msg) new MutationObserver(function () {
      if (/missing, marked in red/.test(msg.textContent)) {
        var bad = form.querySelector('.bd-bad');
        for (var i = 0; i < groups.length; i++) if (groups[i] && bad && groups[i].contains(bad)) { current = i; break; }
        setTimeout(function () { if (current !== null) flyTo(groups[current]); say('A few boxes still need you. I\'ve marked them in red.', 6000); }, 450);
      }
    }).observe(msg, {childList: true, characterData: true, subtree: true});
    setInterval(tick, 600); tick();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  setTimeout(guide, 1200);
  // The form is in the page from the start; build again in case it was re-rendered.
  setTimeout(build, 800);
})();
