/* IRL Online: Hero screen (sheet, perks, trophies, bag, shop, season). */
'use strict';

function heroSheet() {
  const li = levelInfo(S.hero.xp), rk = rankFor(S.hero.rating), c = DATA.classes[S.profile.classId] || DATA.classes.custom;
  const levels = DATA.statOrder.map(s => ({ label: DATA.stats[s].short, v: statLevel(S.hero.statXP[s]), color: DATA.stats[s].color }));
  const ctr = S.counters;
  const pet = activePet();
  const titles = [autoTitle()].concat(S.hero.titles);
  return `<section class="char-card">
      ${portrait('xl')}
      <div class="cc-txt"><h1>${esc(S.profile.name)}</h1>
        <label class="title-pick"><span class="sr-only">Title</span><select id="title-sel" data-change="title">${titles.map(t => `<option ${t === heroTitle() ? 'selected' : ''} value="${esc(t === autoTitle() ? '' : t)}">${esc(t)}</option>`).join('')}</select></label>
        <div class="cc-tags"><span class="tag">${c.icon} ${c.name}</span><span class="tag" style="--rc:${rk.color}"><span class="rk-gem" style="--rc:${rk.color}"></span>${rk.full}</span><span class="tag">Level ${li.level}</span></div>
      </div>
    </section>
    <section class="panel">${secH('Stats', '<span class="muted">Each stat levels from its own quests</span>')}
      <div class="stats-split"><div class="radar-wrap">${chartRadar(levels)}</div>
      <div class="stat-rows">${DATA.statOrder.map(s => { const st = DATA.stats[s], inf = statInfo(S.hero.statXP[s]); return `<div class="stat-row" style="--c:${st.color}"><span class="sr-ic">${st.icon}</span><div class="sr-main"><div class="sr-top"><b>${st.name}</b><span>Lv ${inf.level}</span></div>${bar(inf.pct, 'stat')}<span class="muted small">${st.blurb}, ${fmt(S.hero.statXP[s])} XP</span></div></div>`; }).join('')}</div></div>
    </section>
    <section class="panel">${secH('Companion', S.pets.length ? `<span class="muted">${S.pets.length} pet${S.pets.length > 1 ? 's' : ''}</span>` : '')}
      ${pet ? (() => { const d = petDef(pet.species); return `<div class="pet-card"><span class="pet-ic">${d.icon}</span><div><b>${esc(pet.name)}</b> ${rarityTag(d.rarity)}<p class="muted">Level ${petLevel(pet)}, +${(petBonus(d.bonus) * 100).toFixed(1)}% ${DATA.petBonusName[d.bonus]}</p>${bar(((pet.xp || 0) - 20 * Math.pow(petLevel(pet) - 1, 2)) / (20 * Math.pow(petLevel(pet), 2) - 20 * Math.pow(petLevel(pet) - 1, 2)), 'pet')}</div><button class="btn sm ghost" data-act="pet-rename" data-id="${pet.id}">Rename</button></div>`; })() : `<p class="muted">No companion yet. Eggs drop from chests and loot. They hatch as you complete quests.</p>`}
      ${S.pets.length > 1 ? `<div class="pet-grid">${S.pets.map(p => { const d = petDef(p.species); return `<button class="pet-slot ${p.id === S.hero.activePet ? 'on' : ''} r-${d.rarity}" data-act="pet-active" data-id="${p.id}" aria-label="${esc(p.name)}"><span>${d.icon}</span><small>Lv ${petLevel(p)}</small></button>`; }).join('')}</div>` : ''}
      ${S.eggs.length ? `<h3 class="mini-h">Incubating</h3><div class="egg-list">${S.eggs.map(e => `<div class="egg r-${e.rarity}"><span>🥚</span><div><b>${DATA.rarity[e.rarity].name} egg</b>${bar(e.progress / e.need, 'egg')}<span class="muted small">${e.need - e.progress} quests to hatch</span></div></div>`).join('')}</div>` : ''}
    </section>
    <section class="panel">${secH('Lifetime', '')}
      <div class="kv-grid">${[['⚔️', 'Quests', ctr.quests], ['🔥', 'Best streak', S.hero.bestStreak + ' d'], ['💧', 'Cups of water', ctr.water], ['👟', 'Steps', ctr.steps], ['🕯️', 'Focus hours', (ctr.focusMin / 60).toFixed(1)], ['🏅', 'Wins logged', ctr.wins], ['🎁', 'Chests opened', ctr.chests], ['💥', 'Critical hits', ctr.crits], ['🤝', 'Interactions', ctr.interactions], ['☠️', 'Bosses', ctr.bosses], ['🌟', 'S-rank days', ctr.sDays], ['🪙', 'Gold earned', ctr.goldEarned]].map(([i, l, v]) => `<div class="kv"><span>${i}</span><b>${typeof v === 'number' ? fmt(v) : v}</b><small>${l}</small></div>`).join('')}</div>
    </section>`;
}

function perksView() {
  const L = levelInfo(S.hero.xp).level;
  return `<div class="sp-banner"><b>${S.hero.sp}</b><span>skill point${S.hero.sp === 1 ? '' : 's'} to spend. You earn one every level.</span></div>
    <div class="perk-branches">${DATA.perkBranches.map(br => `<section class="perk-branch"><h3 class="mini-h">${br}</h3>${DATA.perks.filter(p => p.branch === br).map(p => {
      const r = perk(p.id), locked = L < p.lvl, maxed = r >= p.max;
      return `<div class="perk ${maxed ? 'maxed' : ''} ${locked ? 'locked' : ''}"><span class="pk-ic">${p.icon}</span><div class="pk-main"><div class="pk-top"><b>${p.name}</b><span class="pk-ranks">${Array.from({ length: p.max }, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join('')}</span></div><p>${esc(p.desc(Math.max(1, maxed ? r : r + 1)))}</p>${locked ? `<span class="muted small">Unlocks at level ${p.lvl}</span>` : ''}</div>${!maxed && !locked ? `<button class="btn sm ${S.hero.sp > 0 ? 'gold' : ''}" data-act="perk-buy" data-id="${p.id}" ${S.hero.sp > 0 ? '' : 'disabled'}>Learn</button>` : maxed ? '<span class="added">Max</span>' : ''}</div>`;
    }).join('')}</section>`).join('')}</div>`;
}

function trophiesView() {
  const got = Object.keys(S.achievements).length;
  return `<section class="sec">${secH('Legend trophies', `<span class="muted">${Object.values(S.trophies).filter(Boolean).length}/${DATA.legends.length}</span>`)}
      <div class="trophy-shelf">${DATA.legends.map(l => { const t = S.trophies[l.id] || 0; return `<button class="trophy" data-act="legend-open" data-id="${l.id}">${medal(l, t, 64)}<span>${esc(l.name.replace(/^The /, ''))}</span><small>${t ? DATA.tiers[t - 1].name : 'Locked'}</small></button>`; }).join('')}</div></section>
    <section class="sec">${secH('Achievements', `<span class="muted">${got}/${DATA.achievements.length}</span>`)}
      <div class="ach-grid">${DATA.achievements.map(a => { const at = S.achievements[a.id]; return `<div class="ach ${at ? 'got' : ''}"><span class="ach-ic">${at ? a.icon : '🔒'}</span><div><b>${esc(a.name)}</b><p>${esc(a.desc)}</p>${at ? `<span class="muted small">${prettyDate(dateKey(new Date(at)), 'short')}, +${a.gems} gems</span>` : `<span class="muted small">+${a.gems} gems</span>`}</div></div>`; }).join('')}</div></section>`;
}

function bagView() {
  const ids = Object.keys(S.inventory).filter(id => S.inventory[id] > 0 && DATA.items[id]);
  ids.sort((a, b) => DATA.rarityOrder.indexOf(DATA.items[b].rarity) - DATA.rarityOrder.indexOf(DATA.items[a].rarity));
  const slots = ids.map(id => { const it = DATA.items[id]; return `<button class="slot r-${it.rarity}" data-act="item-open" data-id="${id}" aria-label="${esc(it.name)}, ${S.inventory[id]}"><span>${it.icon}</span>${S.inventory[id] > 1 ? `<b class="slot-n">${S.inventory[id]}</b>` : ''}</button>`; });
  const eggs = S.eggs.map(e => `<div class="slot r-${e.rarity}" title="${DATA.rarity[e.rarity].name} egg"><span>🥚</span><b class="slot-n">${e.progress}/${e.need}</b></div>`);
  const fill = Math.max(0, 20 - slots.length - eggs.length);
  return `<p class="muted">Tap an item to see what it does. Chests open with a bang.</p><div class="bag">${slots.join('')}${eggs.join('')}${'<div class="slot empty"></div>'.repeat(fill)}</div>`;
}

function shopView() {
  const rewards = S.rewards;
  const cos = (kind, map, owned, cur) => Object.entries(map).map(([id, c]) => { const has = owned.includes(id); return `<div class="cos ${cur === id ? 'on' : ''}">${kind === 'theme' ? `<span class="swatch">${c.swatch.map(x => `<i style="background:${x}"></i>`).join('')}</span>` : `<span class="portrait sm frame-${id}"><span class="ava">${esc(S.profile.avatar)}</span></span>`}<b>${c.name}</b>${has ? (cur === id ? '<span class="added">Equipped</span>' : `<button class="btn sm" data-act="cos-equip" data-k="${kind}" data-id="${id}">Equip</button>`) : `<button class="btn sm" data-act="cos-buy" data-k="${kind}" data-id="${id}">${c.gemPrice ? gemTxt(c.gemPrice) : goldTxt(perk('merchant') ? Math.round(c.price * 0.9) : c.price)}</button>`}</div>`; }).join('');
  return `<section class="sec">${secH('Real-life rewards', '<button class="btn sm" data-act="reward-new">' + ICON.plus + 'Add</button>', 'Spend gold on things you actually enjoy. Earn it first, then enjoy it guilt-free.')}
      <div class="rewards">${rewards.map(r => `<div class="reward"><span class="rw-ic">${esc(r.icon || '🎁')}</span><div class="rw-main"><b>${esc(r.name)}</b>${r.claimed ? `<span class="muted small">Claimed ${r.claimed}x</span>` : ''}</div><button class="btn sm ${S.hero.gold >= r.cost ? 'gold' : ''}" data-act="reward-claim" data-id="${r.id}">${goldTxt(perk('merchant') ? Math.round(r.cost * 0.9) : r.cost)}</button><button class="icon-btn sm" data-act="reward-edit" data-id="${r.id}" aria-label="Edit reward">${ICON.more}</button></div>`).join('') || '<p class="muted">Add rewards you want to earn.</p>'}</div></section>
    <section class="sec">${secH('Items', '')}<div class="shop-grid">${DATA.shopItems.map(id => { const it = DATA.items[id]; return `<div class="shop-item r-${it.rarity}"><span class="si-ic">${it.icon}</span><div class="si-main"><b>${it.name}</b><p>${esc(it.desc)}</p>${S.inventory[id] ? `<span class="muted small">You have ${S.inventory[id]}</span>` : ''}</div><button class="btn sm" data-act="shop-buy" data-id="${id}">${priceTag(it)}</button></div>`; }).join('')}</div></section>
    <section class="sec">${secH('Themes', '')}<div class="cos-grid">${cos('theme', DATA.themes, S.hero.themes, S.settings.theme)}</div></section>
    <section class="sec">${secH('Portrait frames', '')}<div class="cos-grid">${cos('frame', DATA.frames, S.hero.frames, S.settings.frame)}</div></section>`;
}

function seasonView() {
  const s = ensureSeason(), tier = seasonTier(), into = s.xp - tier * SEASON_TIER_XP;
  const daysLeft = daysBetween(today(), dateKey(new Date(keyToDate(today()).getFullYear(), keyToDate(today()).getMonth() + 1, 1)));
  const rows = []; for (let n = 1; n <= SEASON_TIERS; n++) { const r = seasonReward(n); const got = s.claimed.includes(n), can = n <= tier && !got; rows.push(`<div class="tier ${got ? 'got' : ''} ${can ? 'can' : ''} ${n > tier ? 'locked' : ''} ${n % 10 === 0 ? 'big' : ''}"><span class="t-n">${n}</span><span class="t-r">${r.kind === 'gold' ? '🪙' : r.kind === 'gems' ? '💎' : DATA.items[r.v].icon} ${esc(r.label)}</span>${can ? `<button class="btn sm gold" data-act="season-claim" data-n="${n}">Claim</button>` : got ? '<span class="added">Claimed</span>' : `<span class="muted small">${fmt(n * SEASON_TIER_XP - s.xp)} XP</span>`}</div>`); }
  return `<section class="panel season-head"><span class="kicker">${daysLeft} days left</span><h2>${esc(seasonName(s.id))}</h2><p class="muted">Every XP you earn this month climbs the track. All rewards are free. Tier 30 gives a season title.</p>${tier < SEASON_TIERS ? bar(into / SEASON_TIER_XP, 'season') + `<p class="tiny-note">Tier ${tier}, ${fmt(SEASON_TIER_XP - into)} XP to the next</p>` : '<p class="tiny-note">Maxed.</p>'}${seasonClaimable() > 1 ? '<button class="btn gold" data-act="season-claim-all">Claim all</button>' : ''}</section>
    <div class="tier-track">${rows.join('')}</div>`;
}

VIEWS.hero = function () {
  const sub = UI.sub.hero;
  const body = sub === 'perks' ? perksView() : sub === 'trophies' ? trophiesView() : sub === 'bag' ? bagView() : sub === 'shop' ? shopView() : sub === 'season' ? seasonView() : heroSheet();
  const dotP = S.hero.sp > 0 ? ' •' : '', dotS = seasonClaimable() ? ' •' : '';
  return `<div class="view hero"><header class="view-h"><h1>Hero</h1><div class="purse-inline">${goldTxt(S.hero.gold)}${gemTxt(S.hero.gems)}</div></header>${seg('hero', [['sheet', 'Sheet'], ['perks', 'Perks' + dotP], ['trophies', 'Trophies'], ['bag', 'Bag'], ['shop', 'Shop'], ['season', 'Season' + dotS]], sub)}<div class="sub-body">${body}</div></div>`;
};

/* ================= Actions ================= */
ACT['perk-buy'] = (el) => { if (buyPerk(el.dataset.id)) { SFX.achieve(); FX.burst(originOf(el).x, originOf(el).y, '#FFC94A', 20); toast({ text: 'Perk learned: ' + DATA.perks.find(p => p.id === el.dataset.id).name, icon: '🌟', kind: 'good' }); } render(); };
ACT['pet-active'] = (el) => { S.hero.activePet = el.dataset.id; save(); render(); const p = activePet(); if (p) toast({ text: p.name + ' is now your companion.', icon: petDef(p.species).icon }); };
ACT['pet-rename'] = (el) => { const p = S.pets.find(x => x.id === el.dataset.id); if (!p) return; openSheet({ title: 'Rename companion', body: `<div class="field"><label for="pet-n">Name</label><input id="pet-n" type="text" maxlength="24" value="${esc(p.name)}" autofocus></div>`, foot: `<button class="btn gold wide" data-act="pet-rename-save" data-id="${p.id}">Save</button>` }); };
ACT['pet-rename-save'] = (el) => { const p = S.pets.find(x => x.id === el.dataset.id); if (p) { p.name = val('pet-n').trim() || p.name; p.u = Date.now(); save(); } closeSheet(); render(); };
ACT['item-open'] = (el) => {
  const id = el.dataset.id, it = DATA.items[id]; if (!it) return;
  openSheet({ title: `<span class="r-${it.rarity} rname">${it.icon} ${esc(it.name)}</span>`, body: `<div class="item-tip r-${it.rarity}">${rarityTag(it.rarity)}<p class="lead">${esc(it.desc)}</p>${it.flavor ? `<p class="flavor">"${esc(it.flavor)}"</p>` : ''}<p class="muted">You have ${S.inventory[id] || 0}.</p></div>`,
    foot: it.chest ? `<button class="btn gold wide" data-act="item-use" data-id="${id}">Open chest</button>` : it.use ? `<button class="btn gold wide" data-act="item-use" data-id="${id}">Use</button>` : `<p class="muted small">Used automatically when needed.</p>` });
};
ACT['item-use'] = (el) => { closeSheet(true); useItem(el.dataset.id); render(); };
ACT['shop-buy'] = (el) => {
  const id = el.dataset.id, it = DATA.items[id]; const r = buyItem(id);
  if (r === true) { SFX.coin(); toast({ text: 'Bought ' + it.name + '.', icon: it.icon, kind: 'good', action: it.chest || it.use ? { label: it.chest ? 'Open' : 'Use', fn: () => useItem(id) } : null }); }
  else toast({ text: r === 'gems' ? 'Not enough gems yet. Achievements and trophies pay gems.' : 'Not enough gold yet. Clear a few quests.', kind: 'bad' });
  render();
};
ACT['cos-buy'] = (el) => { const r = buyCosmetic(el.dataset.k, el.dataset.id); if (r === true) { SFX.rare(); ACT['cos-equip'](el); } else toast({ text: r === 'gems' ? 'Not enough gems.' : 'Not enough gold.', kind: 'bad' }); };
ACT['cos-equip'] = (el) => { if (el.dataset.k === 'theme') S.settings.theme = el.dataset.id; else S.settings.frame = el.dataset.id; save(); render(); };
ACT['reward-new'] = () => openSheet({ title: '🎁 New reward', body: rewardForm({}), foot: '<button class="btn gold wide" data-act="reward-save">Add reward</button>' });
ACT['reward-edit'] = (el) => { const r = S.rewards.find(x => x.id === el.dataset.id); if (!r) return; openSheet({ title: '✏️ Edit reward', body: rewardForm(r), foot: `<button class="btn ghost" data-act="reward-del" data-id="${r.id}">${ICON.trash}</button><button class="btn gold wide" data-act="reward-save" data-id="${r.id}">Save</button>` }); };
function rewardForm(r) { return `<div class="field"><label for="rw-n">Reward</label><input id="rw-n" type="text" maxlength="60" value="${esc(r.name || '')}" placeholder="One episode of my show" autofocus></div><div class="field-row"><div class="field"><label for="rw-i">Icon</label><input id="rw-i" type="text" maxlength="4" value="${esc(r.icon || '🎁')}"></div><div class="field"><label for="rw-c">Gold cost</label><input id="rw-c" type="number" min="1" inputmode="numeric" value="${r.cost || 100}"></div></div><p class="hint">A typical full day earns 150 to 300 gold. Price big treats accordingly.</p>`; }
ACT['reward-save'] = (el) => {
  const name = val('rw-n').trim(); if (!name) return;
  if (el.dataset.id) { const r = S.rewards.find(x => x.id === el.dataset.id); Object.assign(r, { name, icon: val('rw-i') || '🎁', cost: Math.max(1, num('rw-c', 100)), u: Date.now() }); }
  else S.rewards.push({ id: 'rw_' + uid(), name, icon: val('rw-i') || '🎁', cost: Math.max(1, num('rw-c', 100)), u: Date.now() });
  save(); closeSheet(); render();
};
ACT['reward-del'] = (el) => { S.rewards = S.rewards.filter(x => x.id !== el.dataset.id); S.deleted[el.dataset.id] = Date.now(); save(); closeSheet(); render(); };
ACT['reward-claim'] = (el, e) => {
  const r = S.rewards.find(x => x.id === el.dataset.id); const res = claimReward(el.dataset.id);
  if (res === true) { SFX.chest(); const o = originOf(el, e); FX.confetti(o.x, o.y, 60); toast({ text: 'Enjoy it: ' + r.name + '. You earned this.', icon: r.icon || '🎁', kind: 'good' }); }
  else toast({ text: 'Not enough gold yet. ' + fmt(r.cost - S.hero.gold) + ' to go.', kind: 'bad' });
  render();
};
ACT['season-claim'] = (el) => { const r = claimSeason(+el.dataset.n); if (r) { SFX.coin(); FX.burst(originOf(el).x, originOf(el).y, '#FFC94A', 16); toast({ text: 'Tier ' + el.dataset.n + ': ' + r.label, icon: '🏟️', kind: 'good' }); } render(); };
ACT['season-claim-all'] = () => { const s = ensureSeason(); let n = 0; for (let i = 1; i <= seasonTier(); i++) if (!s.claimed.includes(i) && claimSeason(i)) n++; SFX.chest(); FX.confetti(null, null, 60); toast({ text: 'Claimed ' + n + ' season rewards.', icon: '🏟️', kind: 'good' }); render(); };
