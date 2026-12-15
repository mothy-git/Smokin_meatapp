/* Cooking several meats for the one meal: sharing a smoker, sharing the oven, and spotting clashes. */

/* How much room each cut takes. Anything not listed is 2. */
const ROOM = {brisket:3, turkey:3, "cooked-ham":3, "fresh-ham":3,
  "beef-cheeks":1, "short-ribs":1, "tri-tip":1, picanha:1, "pork-tenderloin":1, "pork-chops":1, "lamb-rack":1, sausage:1, trout:1, kangaroo:1, venison:1};
const FITS = {pellet:8, snake:4, small:3, side:3};
const PITS = [107, 113, 121, 135, 150, 163, 177];
/* Hotter smoker, shorter cook. Worked out from the low and hot versions of the same cuts in methods.js. */
const speed = (from, to) => Math.exp(-.0135 * (to - from));

/* What a method looks like when it has to share: one steady temp, no turning it up or down for one meat. */
function steady(cut, way, smoker) {
  const m = methodFor(cut, way, smoker), own = cut.methods.find(x => x.id === m.wayId);
  if (own.weber) Object.assign(m, own.weber);
  delete m.first; delete m.late;
  return m;
}
/* The temp that moves everyone the least. Timed methods like 3-2-1 can't move far. Null means they don't go together. */
function sharePit(ms) {
  const far = m => m.wrapAfter && !m.flex ? 15 : 20;
  /* Poultry needs to get hot quickly, so nothing under 121. */
  const ok = PITS.filter(c => (c >= 121 || ms.every(m => m.safe !== "poultry")) && ms.every(m => Math.abs(c - m.pit) <= far(m)));
  return ok.sort((a, b) => ms.reduce((s, m) => s + Math.abs(a - m.pit) - Math.abs(b - m.pit), 0) || a - b)[0] ?? null;
}
const overlap = (a, b) => a.from < b.to && b.from < a.to;
/* Split into bunches that are going at the same time. */
function bunch(list) {
  const out = [];
  for (const x of [...list].sort((a, b) => a.from - b.from)) {
    const last = out[out.length - 1];
    if (last && last.some(y => overlap(x, y))) last.push(x); else out.push([x]);
  }
  return out;
}
const cutOf = key => CUTS.find(c => c.key === key);
const listOf = a => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;
const lower = s => s[0].toLowerCase() + s.slice(1);
const the = s => `the ${lower(s)}`;

function planAll(meats, serve) {
  const make = (x, share) => makePlan(cutOf(x.key), x.way, x.smoker, x.kg, serve, {oven:x.oven, cool:x.cool, heat:x.heat, off:new Date(x.off)}, share);
  const share = meats.map(() => ({}));
  let plans = meats.map((x, i) => make(x, share[i]));
  if (meats.length === 1) return {plans, fires:[{smoker:plans[0].smoker, plans}], warns:[]};

  /* Same smoker at the same time means same temp. */
  for (const smoker of Object.keys(SMOKERS)) {
    const on = plans.map((p, i) => ({i, from:p.light, to:p.off})).filter(x => plans[x.i].smoker === smoker);
    for (const b of bunch(on)) if (b.length > 1) {
      const pit = sharePit(b.map(x => steady(cutOf(meats[x.i].key), meats[x.i].way, smoker)));
      if (pit) b.forEach(x => share[x.i].pit = pit);
    }
  }
  /* Same gear for reheating means same temp, and the gentlest one wins. */
  const gear = p => p.cool && (p.cool.heat === "smoker" ? p.smoker : p.cool.heat);
  for (const g of new Set(plans.map(gear).filter(Boolean))) {
    const on = plans.map((p, i) => i).filter(i => gear(plans[i]) === g);
    if (on.length > 1) { const c = Math.min(...on.map(i => plans[i].cool.h.c)); on.forEach(i => share[i].heat = c); }
  }
  plans = meats.map((x, i) => make(x, share[i]));
  /* One oven, so one resting temp. */
  const holds = plans.filter(p => p.hold);
  if (holds.length > 1) { const t = Math.min(...holds.map(p => p.hold.temp)); holds.forEach(p => p.hold.temp = t); }

  /* Same cut twice? Number them so you can tell them apart. */
  plans.forEach((p, i) => {
    const same = plans.filter(q => q.cut.key === p.cut.key);
    const name = p.m.name.replace(/ \(.*\)/, "");
    p.who = same.length > 1 ? `${name} ${same.indexOf(p) + 1}` : name; p.i = i;
  });

  /* One fire per bunch. The longest cook decides how it's built. */
  const fires = [];
  for (const smoker of Object.keys(SMOKERS))
    for (const b of bunch(plans.filter(p => p.smoker === smoker).map(p => ({p, from:p.light, to:p.off})))) {
      const ps = b.map(x => x.p), long = ps.reduce((a, p) => p.off - p.on > a.off - a.on ? p : a);
      const whole = (Math.max(...ps.map(p => p.off)) - Math.min(...ps.map(p => p.on))) / HOUR;
      if (smoker === "weber") { const f = weberFire(long.m, whole); ps.forEach(p => p.fire = f); }
      const end = Math.max(...ps.map(p => p.off));
      ps.forEach(p => p.last = +p.off === end);
      fires.push({smoker, plans:ps, lead:{...long, max:Math.max(whole, long.max)}, light:new Date(Math.min(...ps.map(p => p.light)))});
    }
  fires.sort((a, b) => a.light - b.light);
  return {plans, fires, warns:clashes(meats, plans, fires)};
}

/* Anything that needs the same gear at a different temp. */
function clashes(meats, plans, fires) {
  const out = [], uses = [], said = new Set();
  for (const p of plans) {
    uses.push({gear:p.smoker, what:"cook", p, from:p.light, to:p.off, c:p.m.pit});
    if (p.hold) uses.push({gear:"oven", what:"rest", p, from:p.hold.into, to:p.hold.out, c:p.hold.temp});
    if (p.cool) uses.push({gear:p.cool.heat === "smoker" ? p.smoker : p.cool.heat, what:"heat", p, from:p.cool.preheat, to:p.serve, c:p.cool.h.c});
  }
  uses.forEach((a, i) => uses.slice(i + 1).forEach(b => {
    if (a.gear !== b.gear || a.p === b.p || Math.abs(a.c - b.c) <= 5 || !overlap(a, b)) return;
    const kind = [a.what, b.what].sort().join(), key = kind + [a.p.i, b.p.i].sort(); if (said.has(key)) return; said.add(key);
    if (kind === "cook,cook") out.push(`<b>${cap(the(a.p.who))} and ${the(b.p.who)} can't share the ${short(a.gear)}.</b> One wants ${T(a.c)} and the other wants ${T(b.c)}. ${fixFor(meats, a.p, b.p)}`);
    else {
      const heat = a.what === "heat" ? a : b, other = heat === a ? b : a, place = a.gear === "oven" ? "oven" : short(a.gear);
      const swap = Object.keys(GEAR).filter(g => REHEAT[heat.p.cool.kind][g] && g !== heat.p.cool.heat).map(g => g === "bath" ? "sous vide" : g === "smoker" ? "the smoker" : "the oven");
      out.push(`<b>The ${place}'s busy.</b> It's at ${T(other.c)} for ${the(other.p.who)} until ${clock(other.to)}, but ${the(heat.p.who)} needs it at ${T(heat.c)} from ${clock(heat.from)}. ${swap.length ? `Reheat ${the(heat.p.who)} with ${swap.join(" or ")} instead.` : "Try a different eating time."}`);
    }
  }));
  for (const f of fires) if (f.plans.length > 1) {
    const room = f.plans.reduce((s, p) => s + (ROOM[p.cut.key] || 2), 0);
    if (room > FITS[f.smoker === "weber" ? f.plans[0].fire : "pellet"]) out.push(`<b>That's a lot for the ${short(f.smoker)}.</b> Sit it all on there cold the night before and check the lid shuts. If it's tight, move one to the ${short(f.smoker === "weber" ? "pellet" : "weber")}.`);
  }
  return out;
}
const short = s => s === "weber" ? "Weber" : "Woodwind";

/* Find the smallest change that lets two meats cook: another method, or the other smoker. */
function fixFor(meats, a, b) {
  const tips = [], works = ms => Object.keys(SMOKERS).every(s => { const on = ms.filter(x => x.smoker === s); return on.length < 2 || sharePit(on.map(x => steady(cutOf(x.key), x.way, s))); });
  for (const p of [b, a]) {
    const way = p.cut.methods.find(w => w.id !== p.m.wayId && works(meats.map((x, i) => i === p.i ? {...x, way:w.id} : x)));
    if (way) { tips.push(`pick <b>${esc(way.name)}</b> for ${the(p.who)}`); break; }
  }
  for (const p of [b, a]) {
    const to = p.smoker === "weber" ? "pellet" : "weber";
    if (works(meats.map((x, i) => i === p.i ? {...x, smoker:to} : x))) { tips.push(`put ${the(p.who)} on the ${short(to)}`); break; }
  }
  return tips.length ? `${cap(tips.join(", or "))}.` : "Cook one of them earlier, then cool it and reheat it.";
}

/* Everyone's steps in one list, in time order. Shared jobs only show up once. */
function runSheet(all) {
  const before = [], timed = [], notes = [], seen = {};
  for (const f of all.fires) {
    const names = f.plans.map(p => lower(p.who)), web = f.smoker === "weber";
    /* Already going from the last lot? Then it's a change of temp, not a cold start. */
    const before1 = all.fires.find(g => g !== f && g.smoker === f.smoker && Math.abs(f.light - Math.max(...g.plans.map(p => p.off))) <= HOUR);
    timed.push({when:f.light, who:f.plans, t:web ? `${before1 ? "Top up the Weber" : "Light the Weber"}` : `${before1 ? "Change the Woodwind to" : "Start the Woodwind at"} ${T(f.plans[0].m.pit)}`, d:`${web ? `Aim for ${T(f.plans[0].m.pit)}. ` : ""}Follow the setup above.${f.plans.length > 1 ? ` It's for the ${listOf(names)}.` : ""}`});
  }
  for (const p of all.plans) for (const s of steps(p)) {
    if (s.stage || s.k === "light" || s.k === "eat") continue;
    if (s.k === "before") { before.push({...s, who:[p]}); continue; }
    if (!(s.when instanceof Date)) { notes.push(`<b>${cap(the(p.who))} will keep you up past midnight.</b> ${s.d}`); continue; }
    if (s.k === "heat") {
      const key = p.cool.heat === "smoker" ? p.smoker : p.cool.heat, had = seen[key];
      if (had) { had.who.push(p); if (s.when < had.when) had.when = s.when; continue; }
      timed.push(seen[key] = {...s, who:[p]}); continue;
    }
    timed.push({...s, who:[p]});
  }
  timed.sort((a, b) => a.when - b.when);
  const slice = all.plans.filter(p => sliceLate(p)).map(p => lower(p.who));
  timed.push({when:all.plans[0].serve, who:[], t:"Eat", d:slice.length ? `Slice the ${listOf(slice)} just before you eat, not before.` : ""});
  return {before, timed, notes};
}
