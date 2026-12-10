/* IRL Online: World screen (party, codex, gallery, wardrobe, schedule, toolkit). */
'use strict';

/* ================= Party ================= */
function hearts(p) { const L = Math.min(10, personLevel(p)); return `<span class="hearts" aria-label="Bond level ${personLevel(p)}">${'♥'.repeat(Math.min(5, Math.ceil(L / 2)))}<span class="h-off">${'♥'.repeat(Math.max(0, 5 - Math.ceil(L / 2)))}</span></span>`; }
function partyView() {
  const reach = peopleToReach().slice(0, 4); const bdays = upcomingBirthdays(21);
  const order = { cold: 0, fading: 1, new: 2, ok: 3, strong: 4 };
  const list = S.people.slice().sort((a, b) => order[bondState(a).key] - order[bondState(b).key] || a.name.localeCompare(b.name));
  return `<div class="btn-row"><button class="btn gold" data-act="person-new">${ICON.plus}Add someone</button></div>
    ${bdays.length ? `<section class="panel bday">${bdays.map(b => `<button class="bday-row" data-act="person-open" data-id="${b.p.id}"><span>🎂</span><b>${esc(b.p.name)}</b><span class="muted">${b.in === 0 ? 'Birthday today!' : 'Birthday ' + relDay(b.k).toLowerCase()}</span></button>`).join('')}</section>` : ''}
    ${reach.length ? `<section class="sec">${secH('Reach out', '', 'These bonds are fading. A two-line text keeps them alive.')}<div class="reach">${reach.map(p => `<div class="reach-card"><span class="p-ava">${esc(p.emoji || '🙂')}</span><div><b>${esc(p.name)}</b><span class="muted small">${Math.floor(bondState(p).days)} days since you talked</span></div><button class="btn sm gold" data-act="person-log" data-id="${p.id}" data-t="text">Texted</button></div>`).join('')}</div></section>` : ''}
    <section class="sec">${secH('Your party', `<span class="muted">${S.people.length}</span>`)}
    ${list.length ? `<div class="people">${list.map(p => { const b = bondState(p); return `<button class="person b-${b.key}" data-act="person-open" data-id="${p.id}">${p.photo ? photoImg(p.photo, 'p-photo', p.name) : `<span class="p-ava">${esc(p.emoji || '🙂')}</span>`}<span class="p-main"><b>${esc(p.name)}</b><span class="muted small">${esc(p.relation)}${p.log.length ? ', ' + ago(lastTalk(p)) : ''}</span></span><span class="p-side">${hearts(p)}<span class="bond">${b.label}</span></span></button>`; }).join('')}</div>` : empty('🫂', 'Your party is empty', 'Add the people you talk to. Keep notes on what matters to them, and the game reminds you before a bond fades.')}</section>`;
}
function personForm(p) {
  return `<div class="field-row"><div class="field" style="flex:0 0 5.5rem"><label for="pp-e">Emoji</label><input id="pp-e" type="text" maxlength="4" value="${esc(p.emoji || '🙂')}"></div><div class="field"><label for="pp-n">Name</label><input id="pp-n" type="text" maxlength="60" value="${esc(p.name || '')}" autofocus></div></div>
    <div class="field"><label for="pp-r">Relationship</label><select id="pp-r">${DATA.relations.map(r => `<option ${r === (p.relation || 'Friend') ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
    <div class="field-row"><div class="field"><label for="pp-b">Birthday</label><input id="pp-b" type="date" value="${p.birthday ? '2000-' + p.birthday : ''}"></div><div class="field"><label for="pp-c">Check in every</label><select id="pp-c">${[[3, '3 days'], [7, 'week'], [14, '2 weeks'], [30, 'month'], [90, '3 months'], [365, 'year']].map(([d, l]) => `<option value="${d}" ${d === (p.cadence || 14) ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
    <div class="field"><label for="pp-notes">Notes</label><textarea id="pp-notes" rows="3" placeholder="How you met, what they're into, what's going on in their life">${esc(p.notes || '')}</textarea></div>`;
}
function readPerson(p) {
  p.emoji = val('pp-e').trim() || '🙂'; p.name = val('pp-n').trim() || p.name || 'Friend'; p.relation = val('pp-r');
  const b = val('pp-b'); p.birthday = b ? b.slice(5) : ''; p.cadence = +val('pp-c') || 14; p.notes = val('pp-notes'); p.u = Date.now(); return p;
}
function personBody(p) {
  const b = bondState(p);
  return `<div class="person-detail"><div class="pd-head">${p.photo ? photoImg(p.photo, 'pd-photo', p.name) : `<span class="pd-ava">${esc(p.emoji || '🙂')}</span>`}<div><h3>${esc(p.name)}</h3><span class="muted">${esc(p.relation)}${p.birthday ? ', birthday ' + MONTHS[+p.birthday.slice(0, 2) - 1].slice(0, 3) + ' ' + (+p.birthday.slice(3)) : ''}</span><div>${hearts(p)} <span class="bond b-${b.key}">${b.label}</span> <span class="muted small">Bond level ${personLevel(p)}</span></div></div></div>
    ${heartPerson(p) ? `<div class="pd-heart"><span>${ic('heart')}On your Heart path</span><div class="chips"><button class="chip" data-act="heart-date" data-id="${p.id}">💘 Went on a date</button><button class="chip" data-act="heart-plan" data-id="${p.id}">📅 Made plans</button></div></div>` : ''}
    <h3 class="mini-h">Log an interaction</h3><div class="field"><input id="pi-note" type="text" maxlength="200" placeholder="What did you talk about? (optional)" aria-label="Interaction note"></div>
    <div class="chips big">${Object.entries(DATA.interactionTypes).map(([id, t]) => `<button class="chip" data-act="person-log" data-id="${p.id}" data-t="${id}">${t.icon} ${t.name}</button>`).join('')}</div>
    <h3 class="mini-h">Notes</h3><textarea id="pd-notes" class="autosave" data-person="${p.id}" rows="4" placeholder="Things to remember about ${esc(p.name)}">${esc(p.notes || '')}</textarea>
    <h3 class="mini-h">Facts to remember</h3><ul class="facts">${(p.facts || []).map((f, i) => `<li><span>${esc(f)}</span><button class="icon-btn sm" data-act="fact-del" data-id="${p.id}" data-i="${i}" aria-label="Remove">${ICON.close}</button></li>`).join('')}</ul>
    <div class="field-inline"><input id="pf-new" type="text" maxlength="140" placeholder="Allergic to cats, starts a new job in March..." aria-label="New fact"><button class="btn sm" data-act="fact-add" data-id="${p.id}">Add</button></div>
    <h3 class="mini-h">Gift ideas</h3><ul class="facts">${(p.gifts || []).map((f, i) => `<li><span>🎁 ${esc(f)}</span><button class="icon-btn sm" data-act="gift-del" data-id="${p.id}" data-i="${i}" aria-label="Remove">${ICON.close}</button></li>`).join('')}</ul>
    <div class="field-inline"><input id="pg-new" type="text" maxlength="140" placeholder="Gift idea" aria-label="New gift idea"><button class="btn sm" data-act="gift-add" data-id="${p.id}">Add</button></div>
    ${p.log.length ? `<h3 class="mini-h">History</h3><ol class="history">${p.log.slice(0, 40).map(l => `<li><span>${(DATA.interactionTypes[l.type] || {}).icon || '💬'}</span><div><b>${(DATA.interactionTypes[l.type] || {}).name || 'Talked'}</b>${l.note ? ` <span>${esc(l.note)}</span>` : ''}<small>${prettyDate(dateKey(new Date(l.at)), 'short')}</small></div></li>`).join('')}</ol>` : ''}</div>`;
}
ACT['person-new'] = (el) => openSheet({ title: el && el.dataset.rel ? '💘 Add someone' : '🫂 Add to your party', body: personForm(el && el.dataset.rel ? { relation: el.dataset.rel, emoji: '🙂' } : {}), foot: '<button class="btn gold wide" data-act="person-save">Add</button>' });
/* People on your Heart path: anyone marked Crush, Dating or Partner */
function heartPerson(p) { return ['Crush', 'Dating', 'Partner'].includes(p.relation); }
function heartLog(el, e, rep, type, note) {
  const p = S.people.find(x => x.id === el.dataset.id); if (!p) return;
  logInteraction(p.id, type, note, originOf(el, e));
  if (typeof heartRep === 'function') heartRep(rep, 1, originOf(el, e));
  toast({ text: (rep === 'date' ? 'Date logged with ' : 'Plans made with ') + p.name + '. That is a Heart rep.', icon: rep === 'date' ? '💘' : '📅', kind: 'good' });
  if (SHEETS.length && document.querySelector('.person-detail')) updateSheetBody(personBody(p)); else render();
}
ACT['heart-date'] = (el, e) => heartLog(el, e, 'date', 'irl', 'Date');
ACT['heart-plan'] = (el, e) => heartLog(el, e, 'plan', 'text', 'Made plans'); 
ACT['person-save'] = (el) => {
  if (!val('pp-n').trim()) { toast({ text: 'Add a name.', kind: 'bad' }); return; }
  if (el.dataset.id) { const p = S.people.find(x => x.id === el.dataset.id); if (p) readPerson(p); save(); closeSheet(); ACT['person-open']({ dataset: { id: p.id } }); }
  else { const p = addPerson(readPerson({})); closeSheet(); toast({ text: p.name + ' joined your party.', icon: p.emoji, kind: 'good' }); }
  render();
};
ACT['person-open'] = (el) => {
  const p = S.people.find(x => x.id === el.dataset.id); if (!p) return; closeSheet(true);
  openSheet({ title: esc(p.name), body: personBody(p), foot: `<button class="btn ghost" data-act="person-del" data-id="${p.id}">${ICON.trash}</button><label class="btn ghost">${ICON.cam}<input type="file" accept="image/*" hidden data-change="person-photo" data-id="${p.id}"></label><button class="btn" data-act="person-edit" data-id="${p.id}">Edit</button>` });
};
ACT['person-edit'] = (el) => { const p = S.people.find(x => x.id === el.dataset.id); closeSheet(); openSheet({ title: '✏️ Edit', body: personForm(p), foot: `<button class="btn gold wide" data-act="person-save" data-id="${p.id}">Save</button>` }); };
ACT['person-del'] = (el) => { const p = S.people.find(x => x.id === el.dataset.id); confirmSheet('Remove ' + p.name + '?', 'Their notes and history will be deleted.', 'Remove', () => { S.people = S.people.filter(x => x.id !== p.id); S.deleted[p.id] = Date.now(); save(); closeSheet(true); render(); }, true); };
ACT['person-log'] = (el, e) => {
  const note = (document.getElementById('pi-note') || {}).value || '';
  logInteraction(el.dataset.id, el.dataset.t, note, originOf(el, e));
  if (document.getElementById('pi-note')) { const p = S.people.find(x => x.id === el.dataset.id); updateSheetBody(personBody(p)); }
};
ACT['fact-add'] = (el) => { const p = S.people.find(x => x.id === el.dataset.id); const v = val('pf-new').trim(); if (!v) return; p.facts = p.facts || []; p.facts.push(v); p.u = Date.now(); save(); updateSheetBody(personBody(p)); };
ACT['fact-del'] = (el) => { const p = S.people.find(x => x.id === el.dataset.id); p.facts.splice(+el.dataset.i, 1); p.u = Date.now(); save(); updateSheetBody(personBody(p)); };
ACT['gift-add'] = (el) => { const p = S.people.find(x => x.id === el.dataset.id); const v = val('pg-new').trim(); if (!v) return; p.gifts = p.gifts || []; p.gifts.push(v); p.u = Date.now(); save(); updateSheetBody(personBody(p)); };
ACT['gift-del'] = (el) => { const p = S.people.find(x => x.id === el.dataset.id); p.gifts.splice(+el.dataset.i, 1); p.u = Date.now(); save(); updateSheetBody(personBody(p)); };

/* ================= Codex (notes, journal, inbox) ================= */
function codexView() {
  const qy = UI.codexQ.toLowerCase();
  const notes = S.notes.filter(n => !qy || (n.title + ' ' + n.body + ' ' + (n.tags || []).join(' ')).toLowerCase().includes(qy)).sort((a, b) => (b.pinned - a.pinned) || (b.u - a.u));
  return `<section class="panel inbox">${secH('🧠 Brain dump', S.inbox.length ? `<span class="muted">${S.inbox.length} to sort</span>` : '', 'Get it out of your head. Sort it later.')}
      <form class="quick-add" data-form="dump"><input id="dump-in" type="text" maxlength="300" placeholder="Anything on your mind..." aria-label="Brain dump" autocomplete="off"><button class="btn gold" type="submit">Dump</button></form>
      ${S.inbox.length ? `<ul class="inbox-list">${S.inbox.map(i => `<li><span>${esc(i.text)}</span><div class="inbox-acts"><button class="btn sm" data-act="inbox-quest" data-id="${i.id}" title="Make it a quest">⚔️ Quest</button><button class="btn sm" data-act="inbox-note" data-id="${i.id}" title="Save as note">📝 Note</button><button class="icon-btn sm" data-act="inbox-del" data-id="${i.id}" aria-label="Delete">${ICON.close}</button></div></li>`).join('')}</ul>` : ''}</section>
    <div class="btn-row"><button class="btn gold" data-act="note-new">${ICON.plus}New note</button><button class="btn" data-act="note-new" data-kind="journal">📓 Journal today</button></div>
    <div class="field"><input id="codex-q" type="search" placeholder="Search your codex" value="${esc(UI.codexQ)}" aria-label="Search notes"></div>
    ${notes.length ? `<div class="notes-grid">${notes.map(n => `<button class="note-card k-${n.kind || 'note'}" data-act="note-open" data-id="${n.id}">${n.pinned ? '<span class="pin">📌</span>' : ''}<b>${esc(n.title || 'Untitled')}</b><p>${esc((n.body || '').slice(0, 160))}</p><span class="muted small">${n.kind === 'journal' ? '📓 ' : n.kind === 'reframe' ? '🔄 ' : n.kind === 'review' ? '🔥 ' : ''}${ago(n.u)}${(n.photos || []).length ? ', ' + n.photos.length + ' photo' + (n.photos.length > 1 ? 's' : '') : ''}${(n.tags || []).length ? ', #' + n.tags.join(' #') : ''}</span></button>`).join('')}</div>` : empty('📜', qy ? 'No matches' : 'Your codex is empty', qy ? 'Try another word.' : 'Notes, journal entries, reframes and weekly reviews all live here.')}`;
}
function noteForm(n) {
  return `<div class="field"><input id="nt-title" type="text" maxlength="120" value="${esc(n.title || '')}" placeholder="Title" aria-label="Title"></div>
    <div class="field"><textarea id="nt-body" rows="10" placeholder="Write anything..." aria-label="Note">${esc(n.body || '')}</textarea></div>
    <div class="field"><label for="nt-tags">Tags (comma separated)</label><input id="nt-tags" type="text" maxlength="120" value="${esc((n.tags || []).join(', '))}"></div>
    <label class="toggle"><input type="checkbox" id="nt-pin" ${n.pinned ? 'checked' : ''}><span>Pin to the top</span></label>
    ${(n.photos || []).length ? `<div class="photo-strip">${n.photos.map(id => photoImg(id, 'thumb')).join('')}</div>` : ''}`;
}
ACT['note-new'] = (el) => {
  const journal = el && el.dataset.kind === 'journal';
  const n = { title: journal ? 'Journal, ' + prettyDate(today()) : '', body: journal ? 'Today I...\n\nWhat went well:\n\nWhat was hard:\n\nTomorrow I want to:' : '', kind: journal ? 'journal' : 'note', tags: journal ? ['journal'] : [] };
  openSheet({ title: journal ? '📓 Journal' : '📝 New note', body: noteForm(n), foot: `<label class="btn ghost">${ICON.cam}<input type="file" accept="image/*" hidden id="nt-photo"></label><button class="btn gold wide" data-act="note-save" data-kind="${n.kind}">Save</button>` });
};
ACT['note-open'] = (el) => { const n = S.notes.find(x => x.id === el.dataset.id); if (!n) return; openSheet({ title: '📝 ' + esc(n.title || 'Note'), body: noteForm(n), foot: `<button class="btn ghost" data-act="note-del" data-id="${n.id}">${ICON.trash}</button><label class="btn ghost">${ICON.cam}<input type="file" accept="image/*" hidden id="nt-photo"></label><button class="btn gold wide" data-act="note-save" data-id="${n.id}">Save</button>` }); };
ACT['note-save'] = async (el, e) => {
  let n = el.dataset.id ? S.notes.find(x => x.id === el.dataset.id) : null; const isNew = !n;
  if (!n) n = { id: 'n_' + uid(), kind: el.dataset.kind || 'note', photos: [], createdAt: Date.now() };
  n.title = val('nt-title').trim(); n.body = val('nt-body'); n.tags = val('nt-tags').split(',').map(s => s.trim().replace(/^#/, '')).filter(Boolean); n.pinned = $('#nt-pin').checked; n.u = Date.now();
  const f = document.getElementById('nt-photo'); if (f && f.files && f.files[0]) n.photos.push(await savePhoto(f.files[0], 'memory', n.title));
  if (!n.title && !n.body.trim()) { closeSheet(); return; }
  if (isNew) {
    S.notes.unshift(n);
    if (n.kind === 'journal' && !dayRec(today()).tools.journal) { dayRec(today()).tools.journal = 1; addTag('journal', 1); award({ base: 15, stat: 'spi', src: 'tool', origin: originOf(el, e), label: 'Journal' }); }
  }
  save(); closeSheet(); render();
};
ACT['note-del'] = (el) => { confirmSheet('Delete note?', 'This cannot be undone.', 'Delete', () => { S.notes = S.notes.filter(x => x.id !== el.dataset.id); S.deleted[el.dataset.id] = Date.now(); save(); closeSheet(true); render(); }, true); };
ACT['inbox-del'] = (el) => { S.inbox = S.inbox.filter(x => x.id !== el.dataset.id); save(); render(); };
ACT['inbox-quest'] = (el, e) => { const it = S.inbox.find(x => x.id === el.dataset.id); if (!it) return; addTodo({ name: it.text.slice(0, 140), stat: guessStat(it.text) }); S.inbox = S.inbox.filter(x => x !== it); S.counters.triaged++; award({ base: 3, stat: 'dis', src: 'triage', noLoot: true, noCombo: true, origin: originOf(el, e), label: 'Sorted' }); save(); render(); };
ACT['inbox-note'] = (el, e) => { const it = S.inbox.find(x => x.id === el.dataset.id); if (!it) return; S.notes.unshift({ id: 'n_' + uid(), kind: 'note', title: it.text.slice(0, 60), body: it.text, tags: [], photos: [], pinned: false, createdAt: Date.now(), u: Date.now() }); S.inbox = S.inbox.filter(x => x !== it); S.counters.triaged++; award({ base: 3, stat: 'dis', src: 'triage', noLoot: true, noCombo: true, origin: originOf(el, e), label: 'Sorted' }); save(); render(); };
function dumpText(text) {
  const lines = String(text).split(/\n|;/).map(s => s.trim()).filter(Boolean); if (!lines.length) return 0;
  lines.forEach(t => S.inbox.unshift({ id: 'i_' + uid(), text: t, at: Date.now() }));
  const rec = dayRec(today()); if (!rec.tools.dump) { rec.tools.dump = 1; S.counters.tools++; award({ base: 10, stat: 'spi', src: 'tool', noLoot: true, label: 'Brain dump' }); }
  save(); return lines.length;
}

/* ================= Gallery ================= */
const PHOTO_KINDS = { all: 'All', memory: 'Memories', proof: 'Proof', meal: 'Meals', outfit: 'Outfits', progress: 'Progress', schedule: 'Schedules' };
function galleryView() {
  const k = UI.galleryKind; const list = S.photos.filter(p => k === 'all' || p.kind === k);
  const byDay = {}; list.forEach(p => { (byDay[p.day] = byDay[p.day] || []).push(p); });
  return `<div class="btn-row"><label class="btn gold">${ICON.cam}Take a photo<input type="file" accept="image/*" capture="environment" hidden data-change="photo-add"></label><span class="muted small">Photos stay on this device.</span></div>
    <div class="chips">${Object.entries(PHOTO_KINDS).map(([id, l]) => `<button class="chip ${k === id ? 'on' : ''}" data-act="gal-kind" data-k="${id}">${l}</button>`).join('')}</div>
    ${list.length ? Object.keys(byDay).sort().reverse().map(d => `<h3 class="mini-h">${relDay(d)}</h3><div class="gallery">${byDay[d].map(p => `<button class="g-cell" data-act="photo-open" data-id="${p.id}" aria-label="${esc(p.caption || 'Photo')}">${photoImg(p.id, '', p.caption)}</button>`).join('')}</div>`).join('') : empty('📸', 'No photos yet', 'Snap proof of a quest, an outfit, a meal, or anything worth remembering. Every photo pays a little XP.')}`;
}
ACT['gal-kind'] = el => { UI.galleryKind = el.dataset.k; render(); };
ACT['photo-open'] = (el) => {
  const p = S.photos.find(x => x.id === el.dataset.id); if (!p) return;
  openSheet({ title: '📸 ' + relDay(p.day), cls: 'photo-sheet', body: `<div class="photo-full">${photoImg(p.id, '', p.caption)}</div><div class="field"><label for="ph-cap">Caption</label><input id="ph-cap" type="text" maxlength="140" value="${esc(p.caption || '')}"></div><div class="field"><label for="ph-kind">Album</label><select id="ph-kind">${Object.entries(PHOTO_KINDS).filter(([id]) => id !== 'all').map(([id, l]) => `<option value="${id}" ${p.kind === id ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`,
    foot: `<button class="btn ghost" data-act="photo-del" data-id="${p.id}">${ICON.trash}</button><button class="btn gold wide" data-act="photo-save" data-id="${p.id}">Save</button>` });
};
ACT['photo-save'] = (el) => { const p = S.photos.find(x => x.id === el.dataset.id); if (p) { p.caption = val('ph-cap'); p.kind = val('ph-kind'); p.u = Date.now(); save(); } closeSheet(); render(); };
ACT['photo-del'] = (el) => { confirmSheet('Delete photo?', S.settings.sync.on && S.settings.photoSync !== false ? 'It will be removed from this device and your synced devices.' : 'It will be removed from this device.', 'Delete', async () => { const id = el.dataset.id; S.photos = S.photos.filter(x => x.id !== id); S.deleted[id] = Date.now(); try { await PhotoDB.del(id); } catch (e) { /* ignore */ } save(); closeSheet(true); render(); }, true); };

/* ================= Wardrobe & laundry ================= */
function wardrobeView() {
  const tmr = addDays(today(), 1); const plan = S.loadouts.find(l => l.id === S.outfitPlan[tmr]); const todayL = S.loadouts.find(l => l.id === S.outfitPlan[today()]);
  const since = S.laundry.last ? daysBetween(S.laundry.last, today()) : null; const run = S.laundry.run;
  let lau;
  if (run) { const st = LAUNDRY_STAGES[run.stage]; const left = run.endsAt ? Math.max(0, run.endsAt - Date.now()) : 0; lau = `<div class="laundry-run"><div class="l-stages">${LAUNDRY_STAGES.map((s, i) => `<span class="${i < run.stage ? 'done' : i === run.stage ? 'on' : ''}">${s.icon} ${s.name}</span>`).join('')}</div><p class="lead">${run.endsAt ? (left > 0 ? Math.ceil(left / 60000) + ' minutes left. I will remind you.' : 'Done! ' + st.next + '.') : st.next + '.'}</p><div class="btn-row"><button class="btn gold" data-act="laundry-next">${run.stage === 0 ? 'Moved it to the dryer' : run.stage === 1 ? 'Took it out' : 'Folded and put away'}</button><button class="btn ghost" data-act="laundry-cancel">Cancel</button></div></div>`; }
  else lau = `<p class="lead">${since == null ? 'No laundry logged yet.' : since === 0 ? 'Laundry done today. Fresh.' : since + ' days since your last load.'}</p><div class="basket">${bar(since == null ? 0.5 : Math.min(1, since / 8), since != null && since >= 7 ? 'boss' : 'season')}<span class="muted small">Basket ${since == null ? '?' : Math.min(100, Math.round(since / 8 * 100)) + '%'} full</span></div><button class="btn gold" data-act="laundry-start">🫧 Start a load (${S.settings.laundryWash} min timer)</button>`;
  return `<section class="panel loadout-pick">${secH("Tomorrow's loadout", '', 'Pick it tonight so morning-you has zero decisions to make.')}
      ${plan ? `<div class="lo-chosen">${plan.photo ? photoImg(plan.photo, 'lo-img', plan.name) : '<span class="lo-ph">👕</span>'}<div><b>${esc(plan.name)}</b><span class="muted small">Set for ${prettyDate(tmr, 'short')}</span></div><button class="btn sm" data-act="lo-pick">Change</button></div>` : `<button class="btn gold" data-act="lo-pick">👔 Pick tomorrow's outfit</button>`}
      ${todayL ? `<p class="muted small">Today you're wearing: ${esc(todayL.name)}</p>` : ''}</section>
    <section class="sec">${secH('Loadouts', '<button class="btn sm" data-act="lo-new">' + ICON.plus + 'New</button>', 'Save outfits you like with a photo. No more standing in front of the closet.')}
      ${S.loadouts.length ? `<div class="loadouts">${S.loadouts.map(l => `<button class="lo-card" data-act="lo-open" data-id="${l.id}">${l.photo ? photoImg(l.photo, 'lo-img', l.name) : '<span class="lo-ph">👕</span>'}<b>${esc(l.name)}</b><span class="muted small">${(l.tags || []).join(', ')}${l.worn ? (l.tags && l.tags.length ? ', ' : '') + 'worn ' + l.worn + 'x' : ''}</span></button>`).join('')}</div>` : empty('👕', 'No loadouts yet', 'Snap a photo of an outfit you like and save it as a loadout.')}</section>
    <section class="panel laundry">${secH('🧺 Laundry station', '')}${lau}<p class="tiny-note">Washer ${S.settings.laundryWash} min, dryer ${S.settings.laundryDry} min. Change these in Settings.</p></section>`;
}
ACT['laundry-start'] = () => { laundryStart(); toast({ text: 'Washer timer started. I will ping you when it is time to move it.', icon: '🫧', kind: 'good' }); askNotify(); };
ACT['laundry-cancel'] = () => laundryCancel();
ACT['lo-new'] = () => openSheet({ title: '👕 New loadout', body: `<div class="field"><label for="lo-n">Name</label><input id="lo-n" type="text" maxlength="60" placeholder="Interview fit, gym, cozy Friday" autofocus></div><div class="field"><label for="lo-t">Tags</label><input id="lo-t" type="text" maxlength="80" placeholder="school, warm, formal"></div><label class="photo-pick">${ICON.cam}<span>Add a photo</span><input type="file" accept="image/*" capture="environment" id="lo-p" hidden></label>`, foot: '<button class="btn gold wide" data-act="lo-save">Save loadout</button>' });
ACT['lo-save'] = async (el) => {
  const name = val('lo-n').trim(); if (!name) { toast({ text: 'Name the loadout.', kind: 'bad' }); return; }
  const f = document.getElementById('lo-p'); let photo = null; if (f && f.files && f.files[0]) photo = await savePhoto(f.files[0], 'outfit', name);
  S.loadouts.unshift({ id: 'lo_' + uid(), name, tags: val('lo-t').split(',').map(s => s.trim()).filter(Boolean), photo, worn: 0, u: Date.now() });
  save(); closeSheet(); render();
};
ACT['lo-open'] = (el) => { const l = S.loadouts.find(x => x.id === el.dataset.id); if (!l) return; openSheet({ title: '👕 ' + esc(l.name), body: `${l.photo ? `<div class="photo-full">${photoImg(l.photo, '', l.name)}</div>` : ''}<p class="muted">${(l.tags || []).join(', ')}${l.worn ? ', worn ' + l.worn + ' times' : ''}</p>`, foot: `<button class="btn ghost" data-act="lo-del" data-id="${l.id}">${ICON.trash}</button><button class="btn gold wide" data-act="lo-set" data-id="${l.id}">Wear it tomorrow</button>` }); };
ACT['lo-del'] = (el) => { S.loadouts = S.loadouts.filter(x => x.id !== el.dataset.id); S.deleted[el.dataset.id] = Date.now(); save(); closeSheet(); render(); };
ACT['lo-pick'] = () => {
  if (!S.loadouts.length) { ACT['lo-new'](); return; }
  openSheet({ title: "👔 Tomorrow's outfit", body: `<div class="loadouts">${S.loadouts.map(l => `<button class="lo-card" data-act="lo-set" data-id="${l.id}">${l.photo ? photoImg(l.photo, 'lo-img', l.name) : '<span class="lo-ph">👕</span>'}<b>${esc(l.name)}</b></button>`).join('')}</div>`, foot: '<button class="btn wide" data-act="lo-set" data-id="">Something else (I laid it out)</button>' });
};
ACT['lo-set'] = (el, e) => {
  const id = el.dataset.id; const tmr = addDays(today(), 1);
  if (id) { S.outfitPlan[tmr] = id; const l = S.loadouts.find(x => x.id === id); if (l) { l.worn = (l.worn || 0) + 1; l.u = Date.now(); } }
  const q = questsForDay(today()).find(x => (x.tags || []).includes('outfit')); const rec = dayRec(today());
  closeSheet(true);
  if (q && !rec.done[q.id]) completeDaily(q.id, { origin: originOf(el, e) });
  else { save(); render(); toast({ text: 'Outfit set for tomorrow.', icon: '👔', kind: 'good' }); }
};

/* ================= Schedule ================= */
function scheduleView() {
  const days = [1, 2, 3, 4, 5, 6, 0];
  return `<p class="muted">Your weekly timetable. Blocks marked as quests show up on Today and count toward your score.</p>
    <div class="btn-row"><button class="btn gold" data-act="sch-new">${ICON.plus}Add block</button><button class="btn" data-act="sch-import">📥 Import</button></div>
    <div class="week">${days.map(d => { const list = S.schedule.filter(e => (e.days || []).includes(d)).sort((a, b) => hm(a.start) - hm(b.start)); return `<section class="wk-day ${weekday(today()) === d ? 'today' : ''} ${list.length ? '' : 'empty'}"><h3>${DAY_NAMES[d]}${S.settings.restDays.includes(d) ? ' <span class="qtag">town day</span>' : ''}</h3>${list.length ? list.map(e => `<button class="sch-row k-${e.kind || 'other'}" data-act="sch-edit" data-id="${e.id}"><span class="sch-t">${fmtTime(e.start)}<small>${fmtTime(e.end)}</small></span><span class="sch-main"><b>${esc(e.title)}</b>${e.location ? `<small>${esc(e.location)}</small>` : ''}</span>${e.quest ? '<span class="qtag">quest</span>' : ''}</button>`).join('') : '<p class="muted small">Free</p>'}</section>`; }).join('')}</div>`;
}
const SCH_KINDS = [['class', '🎓 Class'], ['work', '💼 Work'], ['study', '📚 Study'], ['gym', '🏋️ Gym'], ['meal', '🍽️ Meal'], ['other', '📍 Other']];
function schForm(e) {
  return `<div class="field"><label for="sc-t">Title</label><input id="sc-t" type="text" maxlength="80" value="${esc(e.title || '')}" placeholder="CSCI 3410 Algorithms" autofocus></div>
    <div class="field"><label>Type</label><div class="chips" id="sc-k">${SCH_KINDS.map(([id, l]) => `<button class="chip ${(e.kind || 'class') === id ? 'on' : ''}" data-act="pick-one" data-group="sc-k" data-v="${id}">${l}</button>`).join('')}</div></div>
    <div class="field"><label>Days</label><div class="chips days" id="sc-d">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="chip ${(e.days || []).includes(d) ? 'on' : ''}" data-act="toggle-chip" data-v="${d}">${DAY_SHORT[d]}</button>`).join('')}</div></div>
    <div class="field-row"><div class="field"><label for="sc-s">Starts</label><input id="sc-s" type="time" value="${e.start || '09:00'}"></div><div class="field"><label for="sc-e">Ends</label><input id="sc-e" type="time" value="${e.end || '10:00'}"></div></div>
    <div class="field"><label for="sc-l">Location</label><input id="sc-l" type="text" maxlength="80" value="${esc(e.location || '')}"></div>
    <label class="toggle"><input type="checkbox" id="sc-q" ${e.quest !== false ? 'checked' : ''}><span>Count it as a quest <small>Shows on Today with XP</small></span></label>`;
}
function readSch(e) { e.title = val('sc-t').trim() || 'Block'; e.kind = (document.querySelector('#sc-k .on') || { dataset: { v: 'other' } }).dataset.v; e.days = $$('#sc-d .chip.on').map(c => +c.dataset.v); e.start = val('sc-s'); e.end = val('sc-e'); e.location = val('sc-l').trim(); e.quest = $('#sc-q').checked; e.u = Date.now(); return e; }
ACT['sch-new'] = () => openSheet({ title: '📅 New block', body: schForm({ days: [1, 3, 5], quest: true }), foot: '<button class="btn gold wide" data-act="sch-save">Add</button>' });
ACT['sch-edit'] = (el) => { const e = S.schedule.find(x => x.id === el.dataset.id); if (!e) return; openSheet({ title: '📅 Edit block', body: schForm(e), foot: `<button class="btn ghost" data-act="sch-del" data-id="${e.id}">${ICON.trash}</button><button class="btn gold wide" data-act="sch-save" data-id="${e.id}">Save</button>` }); };
ACT['sch-save'] = (el) => {
  if (el.dataset.id) { const e = S.schedule.find(x => x.id === el.dataset.id); readSch(e); }
  else { const e = readSch({ id: 's_' + uid() }); if (!e.days.length) { toast({ text: 'Pick at least one day.', kind: 'bad' }); return; } S.schedule.push(e); }
  save(); closeSheet(); render();
};
ACT['sch-del'] = (el) => { S.schedule = S.schedule.filter(x => x.id !== el.dataset.id); S.deleted[el.dataset.id] = Date.now(); save(); closeSheet(); render(); };
ACT['sch-import'] = () => openSheet({ title: '📥 Import your schedule', body: `<div class="action-list">
    <label class="act-row ${BACKEND.ai ? 'gold' : ''}">📸 From a photo or screenshot${BACKEND.ai ? '' : ' <small class="muted">(needs the Cloudflare backend)</small>'}<input type="file" accept="image/*" hidden data-change="sch-photo"></label>
    <button class="act-row" data-act="sch-paste">📋 Paste it as text</button>
    <label class="act-row">📅 Calendar file (.ics from Google Calendar or your school portal)<input type="file" accept=".ics,text/calendar" hidden data-change="sch-ics"></label></div>
    <p class="muted small">Every import shows you a review screen first. Nothing is added until you confirm.</p>` });
ACT['sch-paste'] = () => { closeSheet(); openSheet({ title: '📋 Paste your schedule', body: `<p class="muted">One class or shift per line. Formats like these work:</p><pre class="example">MWF 10:00-10:50 CSCI 3410 Room 201\nTR 12:30-1:45 MATH 2600\nMon/Wed 2:00 PM - 3:15 PM Biology Lab\nSat 9-1 Work shift</pre><textarea id="sch-txt" rows="8" aria-label="Schedule text"></textarea>`, foot: '<button class="btn gold wide" data-act="sch-parse">Read it</button>' }); };
ACT['sch-parse'] = () => { const ev = parseScheduleText(val('sch-txt')); closeSheet(); reviewImport(ev, 'text'); };
function reviewImport(events, src) {
  if (!events.length) { toast({ text: 'Could not find any classes or shifts in that. Try the paste format, or add blocks by hand.', kind: 'bad', ms: 5000 }); return; }
  window._importEv = events;
  openSheet({ title: `📥 Review ${events.length} block${events.length > 1 ? 's' : ''}`, body: `<p class="muted">Uncheck anything that looks wrong. You can edit blocks after importing.</p><div class="import-list">${events.map((e, i) => `<label class="import-row"><input type="checkbox" checked data-i="${i}"><span><b>${esc(e.title)}</b><small>${(e.days || []).map(d => DAY_SHORT[d]).join(' ')}, ${fmtTime(e.start)} to ${fmtTime(e.end)}${e.location ? ', ' + esc(e.location) : ''}</small></span></label>`).join('')}</div>
    <label class="toggle"><input type="checkbox" id="imp-q" checked><span>Count them as quests</span></label>`, foot: `<button class="btn gold wide" data-act="sch-import-go" data-src="${src}">Import</button>` });
}
ACT['sch-import-go'] = () => {
  const ev = window._importEv || []; const q = $('#imp-q').checked; let n = 0;
  $$('.import-row input:checked').forEach(c => { const e = ev[+c.dataset.i]; if (!e) return; S.schedule.push({ id: 's_' + uid(), title: e.title, kind: e.kind || 'class', days: e.days, start: e.start, end: e.end, location: e.location || '', quest: q, u: Date.now() }); n++; });
  award({ base: 20, stat: 'dis', src: 'tool', noLoot: true, label: 'Schedule imported' });
  save(); closeSheet(true); go('world', 'schedule'); toast({ text: n + ' blocks added to your week.', icon: '📅', kind: 'good' });
};

/* ================= Toolkit ================= */
function toolkitView() {
  return `<p class="muted">Tools borrowed from CBT for adult ADHD and behavior science, turned into quick actions. Each one pays Spirit or Discipline XP once a day.</p>
    <div class="tools">${DATA.tools.map(t => `<button class="tool" data-act="tool" data-id="${t.id}"><span class="tool-ic">${t.icon}</span><b>${t.name}</b><span>${esc(t.desc)}</span>${dayRec(today()).tools[t.id] ? '<span class="added">Done today</span>' : ''}</button>`).join('')}</div>`;
}
function toolDone(id, extraTags, o) {
  const rec = dayRec(today()); const t = DATA.tools.find(x => x.id === id);
  (extraTags || []).forEach(tag => addTag(tag, 1));
  if (rec.tools[id]) { save(); return; }
  rec.tools[id] = 1; S.counters.tools++;
  award({ base: 12, stat: t ? t.stat : 'spi', src: 'tool', noLoot: true, origin: o, label: t ? t.name : 'Tool' });
  save();
}
ACT['tool'] = (el) => {
  const id = el.dataset.id; const t = DATA.tools.find(x => x.id === id); closeSheet(true);
  if (id === 'shatter') return ACT.shatter(el);
  if (id === 'woop') return ACT['goal-new']();
  if (id === 'dump') return openSheet({ title: '🧠 Brain dump', body: `<p class="muted">${esc(t.why)} One thought per line. Do not organize yet.</p><textarea id="bd-txt" rows="9" placeholder="email professor&#10;buy toothpaste&#10;that thing I said in 2019..." autofocus></textarea>`, foot: '<button class="btn gold wide" data-act="tool-dump">Empty my head</button>' });
  if (id === 'launch') return openSheet({ title: '🚀 Just start', body: `<p class="muted">${esc(t.why)} Promise yourself only two minutes. You can stop after.</p><div class="field"><label for="ln-t">The tiniest next step</label><input id="ln-t" type="text" maxlength="140" value="${esc(el.dataset.text || '')}" placeholder="Open the document"></div><div class="launch-ring" id="ln-ring" hidden><b id="ln-left">2:00</b></div>`, foot: '<button class="btn gold wide" id="ln-go" data-act="tool-launch">Start 2 minutes</button>' });
  if (id === 'breathe') return breatheSheet();
  if (id === 'ground') return groundSheet();
  if (id === 'halt') return openSheet({ title: '🛑 HALT check', body: `<p class="muted">${esc(t.why)} Tap what is true right now.</p><div class="halt">${[['h', '🍽️ Hungry', 'Eat something with protein. Even a snack counts.'], ['a', '😤 Angry or anxious', 'Two minutes of box breathing, or write the angry thought down.'], ['l', '🫥 Lonely', 'Text one person from your party. Low effort is fine.'], ['t', '😴 Tired', 'Water, daylight, or a 20-minute nap. Then the tiniest step.']].map(([k, l, fix]) => `<label class="halt-row"><input type="checkbox" data-fix="${esc(fix)}"><span><b>${l}</b><small>${esc(fix)}</small></span></label>`).join('')}</div>`, foot: '<button class="btn gold wide" data-act="tool-halt">Got it</button>' });
  if (id === 'ifthen') return openSheet({ title: '🔀 If-then plan', body: `<p class="muted">${esc(t.why)}</p><div class="field"><label for="it-q">For which quest?</label><select id="it-q">${S.dailies.filter(q => q.active !== false).map(q => `<option value="${q.id}">${q.icon} ${esc(q.name)}</option>`).join('')}</select></div><div class="field"><label for="it-if">If...</label><input id="it-if" type="text" maxlength="80" placeholder="it's 9 pm / I finish dinner / I get home"></div><div class="field"><label for="it-then">Then I will...</label><input id="it-then" type="text" maxlength="80" placeholder="lay out my outfit"></div>`, foot: '<button class="btn gold wide" data-act="tool-ifthen">Attach plan</button>' });
  if (id === 'reframe') return openSheet({ title: '🔄 Reframe a thought', body: `<p class="muted">${esc(t.why)}</p><div class="field"><label for="rf-s">What happened?</label><input id="rf-s" type="text" maxlength="200" placeholder="I missed my study block again"></div><div class="field"><label for="rf-t">The harsh thought</label><input id="rf-t" type="text" maxlength="200" placeholder="I'm lazy and I'll never get it together"></div><div class="field"><label for="rf-e">Evidence it's not the whole truth</label><textarea id="rf-e" rows="2" placeholder="I finished 4 quests today. I have ADHD, not a character flaw."></textarea></div><div class="field"><label for="rf-n">A fairer thought</label><input id="rf-n" type="text" maxlength="200" placeholder="I had a rough afternoon. I can do a 10-minute version tonight."></div>`, foot: '<button class="btn gold wide" data-act="tool-reframe">Save to codex</button>' });
  if (id === 'grateful') return openSheet({ title: '🙏 3 good things', body: `<p class="muted">${esc(t.why)}</p>${[1, 2, 3].map(n => `<div class="field"><label for="gr-${n}">Good thing ${n}</label><input id="gr-${n}" type="text" maxlength="160"></div>`).join('')}`, foot: '<button class="btn gold wide" data-act="tool-grateful">Save to journal</button>' });
  if (id === 'menu') return menuSheet();
  if (id === 'kind') return openSheet({ title: '🫶 Self-compassion break', body: `<div class="script"><p><b>1. Name it.</b> "This is a hard moment. I feel behind, and that hurts."</p><p><b>2. You're not alone.</b> "Everyone struggles. Brains like mine make some things harder, and millions of people deal with exactly this."</p><p><b>3. Be on your own side.</b> Put a hand on your chest and say: "May I be patient with myself. What is one small kind thing I can do next?"</p></div><p class="muted small">${esc(t.why)}</p>`, foot: '<button class="btn gold wide" data-act="tool-simple" data-id="kind">I took the break</button>' });
  if (id === 'campfire') return campfireSheet();
};
ACT['tool-dump'] = (el, e) => { const n = dumpText(val('bd-txt')); closeSheet(); if (n) { toast({ text: n + ' thoughts moved to your codex inbox. Head feels lighter, right?', icon: '🧠', kind: 'good' }); } render(); };
ACT['tool-simple'] = (el, e) => { toolDone(el.dataset.id, [], originOf(el, e)); closeSheet(); render(); };
ACT['tool-launch'] = (el, e) => {
  const ring = document.getElementById('ln-ring'); const btn = document.getElementById('ln-go'); if (!ring) return; ring.hidden = false; btn.disabled = true; btn.textContent = 'Go go go';
  const end = Date.now() + 120000; const o = originOf(el, e);
  const t = setInterval(() => { const left = Math.max(0, end - Date.now()); const lab = document.getElementById('ln-left'); if (!lab) { clearInterval(t); return; } const s = Math.ceil(left / 1000); lab.textContent = Math.floor(s / 60) + ':' + pad2(s % 60); ring.style.setProperty('--p', (1 - left / 120000).toFixed(3)); if (left <= 0) { clearInterval(t); SFX.level(); toolDone('launch', ['dreaded'], o); btn.disabled = false; btn.textContent = 'You started. Keep going?'; btn.onclick = () => { closeSheet(); ACT['focus-new']({ dataset: {} }); }; } }, 250);
};
ACT['tool-halt'] = (el, e) => { const checked = $$('.halt input:checked'); toolDone('halt', [], originOf(el, e)); closeSheet(); if (checked.length) toast({ text: 'First: ' + checked[0].dataset.fix, icon: '🛑', ms: 6000 }); render(); };
ACT['tool-ifthen'] = (el, e) => { const q = S.dailies.find(x => x.id === val('it-q')); const a = val('it-if').trim(), b = val('it-then').trim(); if (!q || !a || !b) { toast({ text: 'Fill in both parts.', kind: 'bad' }); return; } q.ifThen = 'If ' + a.replace(/^if\s+/i, '') + ', then I will ' + b.replace(/^(then\s+)?(i\s+will\s+)?/i, ''); q.u = Date.now(); toolDone('ifthen', [], originOf(el, e)); closeSheet(); render(); toast({ text: 'Plan attached to ' + q.name + '.', icon: '🔀', kind: 'good' }); };
ACT['tool-reframe'] = (el, e) => { const s = val('rf-s'), t = val('rf-t'), ev = val('rf-e'), n = val('rf-n'); if (!t.trim() || !n.trim()) { toast({ text: 'Write the harsh thought and a fairer one.', kind: 'bad' }); return; } S.notes.unshift({ id: 'n_' + uid(), kind: 'reframe', title: 'Reframe: ' + t.slice(0, 50), body: 'Situation: ' + s + '\nHarsh thought: ' + t + '\nEvidence: ' + ev + '\nFairer thought: ' + n, tags: ['reframe'], photos: [], pinned: false, createdAt: Date.now(), u: Date.now() }); toolDone('reframe', [], originOf(el, e)); closeSheet(); render(); };
ACT['tool-grateful'] = (el, e) => { const items = [1, 2, 3].map(n => val('gr-' + n).trim()).filter(Boolean); if (!items.length) return; S.notes.unshift({ id: 'n_' + uid(), kind: 'journal', title: '3 good things, ' + prettyDate(today(), 'short'), body: items.map((x, i) => (i + 1) + '. ' + x).join('\n'), tags: ['gratitude'], photos: [], pinned: false, createdAt: Date.now(), u: Date.now() }); toolDone('grateful', ['journal', 'gratitude'], originOf(el, e)); const q = questsForDay(today()).find(x => (x.tags || []).includes('gratitude')); if (q && !dayRec(today()).done[q.id]) completeDaily(q.id, {}); closeSheet(); render(); };
function breatheSheet() {
  openSheet({ title: '🫁 Box breathing', body: `<div class="breathe"><div class="b-box"><span class="b-dot" id="b-dot"></span><b id="b-phase">Ready</b><small id="b-count"></small></div><p class="muted small">In 4, hold 4, out 4, hold 4. Four rounds is about a minute.</p></div>`, foot: '<button class="btn gold wide" id="b-go">Begin</button>',
    mount: sh => {
      const go = sh.querySelector('#b-go'); go.onclick = () => {
        go.disabled = true; const phases = ['Breathe in', 'Hold', 'Breathe out', 'Hold']; let step = 0; const dot = sh.querySelector('#b-dot'), ph = sh.querySelector('#b-phase'), ct = sh.querySelector('#b-count');
        const run = () => { if (!document.body.contains(sh)) return; if (step >= 16) { ph.textContent = 'Done'; ct.textContent = 'Nice. Notice how you feel.'; dot.className = 'b-dot'; SFX.achieve(); const rec = dayRec(today()); if (rec.slip && !rec.cleanse.slip) cleanse('slip'); toolDone('breathe', ['breathe'], null); go.disabled = false; go.textContent = 'Close'; go.onclick = () => closeSheet(); return; } ph.textContent = phases[step % 4]; ct.textContent = 'Round ' + (Math.floor(step / 4) + 1) + ' of 4'; dot.className = 'b-dot s' + (step % 4); SFX.tick(); step++; setTimeout(run, 4000); };
        run();
      };
    } });
}
function groundSheet() {
  const steps = [['👀', '5 things you can see'], ['✋', '4 things you can touch'], ['👂', '3 things you can hear'], ['👃', '2 things you can smell'], ['👅', '1 thing you can taste']];
  openSheet({ title: '🖐️ 5-4-3-2-1 grounding', body: `<div class="ground" id="gd">${steps.map(([i, t], n) => `<div class="gd-step ${n === 0 ? 'on' : ''}" data-n="${n}"><span>${i}</span><b>${t}</b><input type="text" maxlength="160" placeholder="Name them, out loud or here" aria-label="${t}"></div>`).join('')}</div>`, foot: '<button class="btn gold wide" id="gd-next">Next</button>',
    mount: sh => { let n = 0; const btn = sh.querySelector('#gd-next'); btn.onclick = () => { const els = sh.querySelectorAll('.gd-step'); els[n].classList.remove('on'); els[n].classList.add('done'); n++; if (n >= els.length) { toolDone('ground', [], null); closeSheet(); toast({ text: 'Grounded. Welcome back to the present.', icon: '🖐️', kind: 'good' }); return; } els[n].classList.add('on'); SFX.tick(); if (n === els.length - 1) btn.textContent = 'Finish'; }; } });
}
function menuSheet() {
  const m = S.dopamine; const sec = (k, title, sub) => `<h3 class="mini-h">${title}</h3><p class="muted small">${sub}</p><ul class="facts">${m[k].map((x, i) => `<li><span>${esc(x)}</span><button class="icon-btn sm" data-act="menu-del" data-k="${k}" data-i="${i}" aria-label="Remove">${ICON.close}</button></li>`).join('')}</ul><div class="field-inline"><input id="mn-${k}" type="text" maxlength="80" placeholder="Add one" aria-label="Add to ${title}"><button class="btn sm" data-act="menu-add" data-k="${k}">Add</button></div>`;
  const body = `<button class="btn gold wide" data-act="menu-pick">🎲 Pick a quick boost for me</button>${sec('appetizers', '🥟 Appetizers', 'Quick boosts, 5 minutes or less.')}${sec('entrees', '🍲 Entrées', 'Bigger, deeply satisfying.')}${sec('sides', '🥗 Sides', 'Pair these with boring tasks.')}${sec('desserts', '🍰 Desserts', 'Fun but sticky. Set a timer first.')}`;
  if (SHEETS.length && SHEETS[SHEETS.length - 1].o.title === '🍱 Dopamine menu') updateSheetBody(body); else openSheet({ title: '🍱 Dopamine menu', body });
}
ACT['menu-add'] = (el) => { const k = el.dataset.k; const v = val('mn-' + k).trim(); if (!v) return; S.dopamine[k].push(v); save(); menuSheet(); };
ACT['menu-del'] = (el) => { S.dopamine[el.dataset.k].splice(+el.dataset.i, 1); save(); menuSheet(); };
ACT['menu-pick'] = (el, e) => { const a = S.dopamine.appetizers; if (!a.length) return; const p = pick(a); toolDone('menu', [], originOf(el, e)); toast({ text: 'Your boost: ' + p, icon: '🍱', kind: 'good', ms: 6000 }); };
function campfireSheet() {
  const t = today(); const ws = []; for (let i = 6; i >= 0; i--) { const k = addDays(t, -i); const r = S.days[k]; ws.push({ k, s: i === 0 ? computeScore(k).score : r && r.sealed ? r.score : null, rest: r ? r.rest : isRest(k), xp: r ? r.xp : 0, wins: r ? r.wins.length + Object.keys(r.done).length + r.todos.length : 0 }); }
  const act = ws.filter(w => !w.rest && w.s != null);
  openSheet({ title: '🔥 Weekly campfire', body: `<p class="muted">Sit down, look back, plan forward. About 5 minutes.</p>
    <div class="kv-grid">${[['📊', 'Avg score', act.length ? Math.round(avg(act.map(w => w.s))) : '-'], ['✨', 'XP this week', fmt(sum(ws.map(w => w.xp || 0)))], ['✅', 'Things done', sum(ws.map(w => w.wins))]].map(([i, l, v]) => `<div class="kv"><span>${i}</span><b>${v}</b><small>${l}</small></div>`).join('')}</div>
    <div class="field"><label for="cf-good">What went well this week?</label><textarea id="cf-good" rows="2"></textarea></div>
    <div class="field"><label for="cf-hard">What got in the way?</label><textarea id="cf-hard" rows="2"></textarea></div>
    <div class="field"><label for="cf-drop">Anything to drop or make smaller?</label><input id="cf-drop" type="text" maxlength="200"></div>
    <h3 class="mini-h">Top 3 quests for next week</h3>${[1, 2, 3].map(n => `<div class="field"><input id="cf-q${n}" type="text" maxlength="120" placeholder="Quest ${n}" aria-label="Quest ${n} for next week"></div>`).join('')}`,
    foot: '<button class="btn gold wide" data-act="tool-campfire">Close the week</button>' });
}
ACT['tool-campfire'] = (el, e) => {
  const qs = [1, 2, 3].map(n => val('cf-q' + n).trim()).filter(Boolean); const due = addDays(weekStart(today()), 7 + 4);
  qs.forEach(q => addTodo({ name: q, stat: guessStat(q), diff: 'medium', due }));
  S.notes.unshift({ id: 'n_' + uid(), kind: 'review', title: 'Campfire, week of ' + prettyDate(weekStart(today()), 'short'), body: 'Went well: ' + val('cf-good') + '\nGot in the way: ' + val('cf-hard') + '\nDrop or shrink: ' + val('cf-drop') + '\nNext week: ' + qs.join('; '), tags: ['review'], photos: [], pinned: false, createdAt: Date.now(), u: Date.now() });
  toolDone('campfire', ['review'], originOf(el, e));
  const q = weeklies().find(x => x.lib === 'review_week' || (x.tags || []).includes('review')); if (q && !dayRec(today()).done[q.id]) completeDaily(q.id, {});
  closeSheet(); render(); toast({ text: 'Week closed. ' + (qs.length ? qs.length + ' quests set for next week.' : 'Rest well.'), icon: '🔥', kind: 'good' });
};

VIEWS.world = function () {
  const sub = UI.sub.world;
  const body = sub === 'codex' ? codexView() : sub === 'gallery' ? galleryView() : sub === 'wardrobe' ? wardrobeView() : sub === 'schedule' ? scheduleView() : sub === 'toolkit' ? toolkitView() : partyView();
  return `<div class="view world"><header class="view-h"><h1>World</h1></header>${seg('world', [['party', 'Party'], ['codex', 'Codex' + (S.inbox.length ? ' (' + S.inbox.length + ')' : '')], ['gallery', 'Gallery'], ['wardrobe', 'Wardrobe'], ['schedule', 'Schedule'], ['toolkit', 'Toolkit']], sub)}<div class="sub-body">${body}</div></div>`;
};
