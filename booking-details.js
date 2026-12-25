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
    '@keyframes bdIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
  ].join('');

  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function field(id, label, opts) {
    opts = opts || {};
    var lab = '<label class="form-label" for="' + id + '">' + label + (opts.optional ? ' <span class="bd-opt">(optional)</span>' : '') + '</label>';
    var input = opts.long
      ? '<textarea id="' + id + '" rows="2" class="form-input" style="resize:vertical" placeholder="' + esc(opts.ph) + '"></textarea>'
      : '<input id="' + id + '" type="' + (opts.type || 'text') + '" class="form-input" placeholder="' + esc(opts.ph) + '"' + (opts.list ? ' list="' + opts.list + '"' : '') + (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : '') + '>';
    return '<div class="' + (opts.full ? 'bd-full' : '') + '">' + lab + input + '</div>';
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
    if (dateLabel) dateLabel.textContent = 'Event date';
    nameBox.querySelector('label').textContent = 'Your name';
    // The old "share details later in the WhatsApp group" note is replaced by the form itself
    Array.prototype.forEach.call(form.querySelectorAll('.bg-green-50'), function (n) { if (/written content/i.test(n.textContent)) n.style.display = 'none'; });

    var g1 = el('<div class="bd-group"><p class="bd-h"><span>1</span> Event &amp; invitation</p><div class="bd-grid">' +
      field('bd-event', 'Event name', {ph: 'e.g. Wedding', list: 'bd-events'}) +
      '<datalist id="bd-events"><option>Wedding</option><option>Wedding &amp; Reception</option><option>Reception</option><option>Engagement</option><option>Juroon</option><option>Biya</option></datalist>' +
      '<div class="bd-full"><span class="form-label">Invitation from</span><div class="bd-chips" id="bd-side">' +
      ['Groom\'s side', 'Bride\'s side', 'Both families', 'Others'].map(function (s, i) { return '<button type="button" class="bd-chip' + (i === 0 ? ' on' : '') + '" data-v="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') +
      '</div></div></div></div>');
    var g2 = el('<div class="bd-group"><p class="bd-h"><span>2</span> Names on the card</p><div class="bd-grid">' +
      field('bd-bride', 'Bride\'s name', {ph: 'As it should appear'}) +
      field('bd-groom', 'Groom\'s name', {ph: 'As it should appear'}) +
      field('bd-bride-parents', 'Bride\'s parents', {ph: 'e.g. Mr. & Mrs. Anil Das', optional: true}) +
      field('bd-groom-parents', 'Groom\'s parents', {ph: 'e.g. Mr. & Mrs. Rakesh Bora', optional: true}) +
      '</div></div>');
    var g3 = el('<div class="bd-group"><p class="bd-h"><span>3</span> When &amp; where</p><div class="bd-grid" id="bd-when"></div></div>');
    var g4 = el('<div class="bd-group"><p class="bd-h"><span>4</span> Regards, photos &amp; notes</p><div class="bd-grid">' +
      '<div class="bd-full"><span class="form-label">Regards / compliments from <span class="bd-opt">(optional)</span></span>' +
      '<div id="bd-regards-list" class="bd-members"></div>' +
      '<button type="button" id="bd-add-member" class="bd-add">+ Add member</button></div>' +
      field('bd-location', 'Venue location link (for the QR code)', {ph: 'Paste a Google Maps link', optional: true, full: true, type: 'url', inputmode: 'url'}) +
      '<div class="bd-full"><label class="bd-toggle"><input type="checkbox" id="bd-cari"> I want a caricature of the bride &amp; groom</label>' +
      '<div id="bd-cari-box" style="display:none;margin-top:8px"><div class="bd-drop" data-kind="caricature">Upload clear photos of the bride &amp; groom<br><small style="color:#a0959a">Front-facing photos work best · up to 8</small></div><div class="bd-files" data-for="caricature"></div></div></div>' +
      field('bd-notes', 'Special notes', {ph: 'A verse, blessing line, extra functions, RSVP names, anything else', optional: true, long: true, full: true}) +
      '<div class="bd-full"><span class="form-label">Written content as a file <span class="bd-opt">(optional)</span></span>' +
      '<div class="bd-drop" data-kind="content">Upload a photo, PDF or Word file of your written content</div><div class="bd-files" data-for="content"></div></div>' +
      '</div></div>');
    var g5 = el('<div class="bd-group"><p class="bd-h"><span>5</span> Your contact &amp; delivery</p><div class="bd-grid" id="bd-contact"></div></div>');

    // Order: designs (already at top) → quantity + date → groups 1-5 → info and total
    var whenGrid = g3.querySelector('#bd-when');
    // Move the event date into "When & where", keep quantity on its own row
    var dateBox = form.querySelector('input[name="date"]').closest('div');
    whenGrid.appendChild(dateBox);
    whenGrid.insertAdjacentHTML('beforeend', field('bd-time', 'Time', {ph: 'e.g. 7 PM onwards'}) + field('bd-venue', 'Venue', {ph: 'Hall / hotel name, town', full: true}));
    if (dateNote) whenGrid.appendChild(Object.assign(dateNote, {}));
    if (dateNote) dateNote.classList.add('bd-full');
    qtyGrid.classList.remove('grid-cols-2');
    var contact = g5.querySelector('#bd-contact');
    contact.appendChild(nameBox); contact.appendChild(waBox); pinBox.classList.add('bd-full'); contact.appendChild(pinBox);

    var anchor = qtyGrid.nextSibling;
    [g1, g2, g3, g4, g5].forEach(function (g) { form.insertBefore(g, anchor); });
    if (TEST) form.insertBefore(el('<p class="bd-test">Test copy: bookings here are not sent to the team.</p>'), form.firstChild);

    // Interactions
    g1.querySelectorAll('.bd-chip').forEach(function (b) {
      b.addEventListener('click', function () { g1.querySelectorAll('.bd-chip').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); });
    });
    var list = g4.querySelector('#bd-regards-list');
    function addMember(v) {
      var row = el('<div class="bd-member"><input type="text" class="form-input" placeholder="Name, e.g. Mr. & Mrs. Anil Das"><button type="button" aria-label="Remove name">×</button></div>');
      row.querySelector('input').value = v || '';
      row.querySelector('button').addEventListener('click', function () { row.remove(); if (!list.children.length) addMember(); });
      list.appendChild(row);
      return row.querySelector('input');
    }
    addMember(); addMember();
    g4.querySelector('#bd-add-member').addEventListener('click', function () { if (list.children.length < 20) addMember().focus(); });
    var cari = g4.querySelector('#bd-cari');
    cari.addEventListener('change', function () { g4.querySelector('#bd-cari-box').style.display = cari.checked ? '' : 'none'; });
    g4.querySelectorAll('.bd-drop').forEach(function (d) {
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
    form.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.remove('bd-err'); });
  }

  function addFiles(kind, list) {
    Array.prototype.forEach.call(list, function (f) {
      if (files[kind].length >= 8) return;
      if (f.size > 15 * 1024 * 1024) { alert(f.name + ' is larger than 15 MB.'); return; }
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
    var need = [['bd-event', 'event name'], ['bd-bride', 'bride\'s name'], ['bd-groom', 'groom\'s name'], ['bd-time', 'time'], ['bd-venue', 'venue']];
    var missing = need.filter(function (n) { return !val(n[0]); });
    if (missing.length) {
      missing.forEach(function (n) { document.getElementById(n[0]).classList.add('bd-err'); });
      var first = document.getElementById(missing[0][0]); first.focus(); first.scrollIntoView({behavior: 'smooth', block: 'center'});
      var m = document.getElementById('booking-message');
      m.textContent = 'Please fill in: ' + missing.map(function (n) { return n[1]; }).join(', ') + '.';
      m.className = 'text-center text-xs mt-1 min-h-[1rem] text-red-500 font-bold';
      return;
    }
    if (document.getElementById('bd-cari').checked && !files.caricature.length) {
      if (!confirm('You asked for a caricature but added no photos. Book anyway and send photos on WhatsApp later?')) return;
    }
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
      'Date': form.date.value, 'Time': val('bd-time'), 'Venue': val('bd-venue'),
      'Regards': Array.prototype.map.call(document.querySelectorAll('#bd-regards-list input'), function (i) { return i.value.trim(); }).filter(Boolean).join(', '), 'Location': val('bd-location'),
      'Caricature': document.getElementById('bd-cari').checked ? 'Yes' + (cariUrls.length ? ' (' + cariUrls.length + ' photos)' : ' (photos to follow)') : 'No',
      'Notes': val('bd-notes')
    };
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
      var hubVals = {"Event": d['Event'], "Invite from": d['Invite from'], "Bride": d['Bride'], "Bride's parents": d["Bride's parents"], "Groom": d['Groom'], "Groom's parents": d["Groom's parents"],
        "Date": d['Date'], "Time": d['Time'], "Venue": d['Venue'], "Regards": d['Regards'], "Location": d['Location'], "Caricature": d['Caricature'], "Notes": d['Notes'],
        "Files": cariUrls.concat(contentUrls).join('\n')};
      localStorage.setItem('meraki-content-' + orderId, JSON.stringify(hubVals));
      localStorage.setItem('meraki-booked-' + orderId, new Date().toISOString());
      localStorage.setItem('meraki-welcome-' + orderId, String(form.whatsapp.value || ''));
    } catch (err3) {}

    // Success screen (reuses the page's own)
    document.getElementById('success-order-id').innerText = orderId;
    document.getElementById('success-product-name').innerText = payload.productName;
    document.getElementById('success-quantity').innerText = payload.quantity;
    var wa = document.getElementById('success-wa-btn');
    if (wa) wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
    var succ = document.getElementById('booking-success-container');
    var extra = succ.querySelector('#bd-success-extra');
    if (!extra) { extra = document.createElement('div'); extra.id = 'bd-success-extra'; extra.style.cssText = 'width:100%;display:flex;flex-direction:column;gap:8px;margin-bottom:14px'; succ.querySelector('h3').parentNode.insertBefore(extra, succ.querySelector('h3').nextSibling.nextSibling); }
    extra.innerHTML = (TEST ? '<p class="bd-test">Test copy: this booking was not sent to the team.</p>' : '') +
      '<a href="' + HUB + '?order=' + encodeURIComponent(orderId) + '&k=card" style="display:block;background:#1a0510;color:#fff;border-radius:12px;padding:12px;font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;text-decoration:none">Open your order page</a>' +
      '<p style="font-size:12px;color:#5c4d54;margin:0">Your first draft will be live there within 24 hours. Tap the WhatsApp button below to send us your details too.</p>';
    document.getElementById('booking-main-view').classList.add('hidden');
    succ.classList.remove('hidden'); succ.classList.add('flex');
    if (window.lucide) window.lucide.createIcons();
    btn.disabled = false; btn.innerHTML = 'Request Free Draft';
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  // The form is in the page from the start; build again in case it was re-rendered.
  setTimeout(build, 800);
})();
