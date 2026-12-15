"use strict";
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const HOUR = 3600000, MIN = 60000;
const SMOKERS = {pellet:"Woodwind Pro 36", weber:"Weber kettle"};
/* Same key the old app used, so cooks saved before the rename still show up. */
const STORE = "bullSmokeCooks", PREF = "timsPitSmoker";

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

/* ---------- the maths ---------- */
function methodFor(cut, id, smoker) {
  const {methods, ...base} = cut, way = methods.find(x => x.id === id) || methods[0];
  const m = {...base, ...way, name:cut.name, way:way.name, wayId:way.id};
  if (smoker === "weber") { Object.assign(m, way.weber || {}); delete m.first; delete m.late; }
  return m;
}
function cookTime(m, kg) {
  if (m.time) return m.time;
  const b = m.base || 0;
  return m.perKg.map(x => Math.max(.5, Math.round((b + x * kg) * 4) / 4));
}
/* snake = SnakePit, long cooks up to 150   small = short and low   side = short or hotter */
function weberFire(m, max) { return m.pit > 150 ? "side" : max > 2 ? "snake" : m.pit > 135 ? "side" : "small"; }
/* How far round to lay the snake. Generous, because running out is worse than leftovers. */
const snakeFor = max => max > 9 ? {deg:310, words:"almost all the way round, leaving a hand-width gap"} : max > 6 ? {deg:240, words:"two-thirds of the way round"} : {deg:180, words:"half the way round"};

const step5 = (t, f = Math.round) => new Date(f(t / (5 * MIN)) * 5 * MIN);
/* Nobody wants a 4am job. Small hours get pushed to a civil time the same morning. */
const notBefore = (h, d) => { const x = new Date(d); if (x.getHours() < h) x.setHours(h, 0, 0, 0); return x; };
/* Same idea for thawing, but earlier: the night before. */
const eveningBefore = d => { const x = new Date(d); if (x.getHours() < 8) { x.setDate(x.getDate() - 1); x.setHours(20, 0, 0, 0); } return x; };
const asleep = d => d.getHours() < SLEEP.to;
/* Would the smoker be going in the small hours? */
const overnightFire = p => asleep(p.light) || asleep(p.off) || p.light.toDateString() !== p.off.toDateString();
const daysApart = (a, b) => Math.round((new Date(b).setHours(0,0,0,0) - new Date(a).setHours(0,0,0,0)) / (24 * HOUR));

/* later = {oven, cool, heat, off}. With a normal cook we work back from when you eat.
   With an overnight rest or a reheat we work back from when you want it off the smoker. */
function makePlan(cut, way, smoker, kg, serve, later = {}, share = {}) {
  const m = share.pit ? steady(cut, way, smoker) : methodFor(cut, way, smoker);
  let [min, max] = cookTime(m, kg);
  /* Sharing a smoker: cook at the shared temp and stretch or shrink the time to suit. */
  if (share.pit && share.pit !== m.pit) {
    const f = speed(m.pit, share.pit);
    [min, max] = [min, max].map(x => Math.max(.25, Math.round(x * f * 4) / 4));
    if (m.wrapAfter) m.wrapAfter = Math.round(m.wrapAfter * f * 4) / 4;
    m.usual = m.pit; m.pit = share.pit;
  }
  const hold = !!later.oven && canHold(m), cool = !!later.cool;
  if (hold) m.done = Math.max(90, m.done - 4);
  const spare = max > 6 ? 1 : max > 3 ? .5 : .25;
  const warm = smoker === "weber" ? .75 : .5;
  const off = hold || cool ? later.off : step5(serve - m.rest * HOUR, Math.floor);
  const on = step5(off - (max + spare) * HOUR, Math.floor);
  const p = {cut, smoker, m, kg, min, max, serve, on, warm, spare, light: new Date(+on - warm * HOUR), check: step5(+on + min * HOUR),
    off, fire: smoker === "weber" ? weberFire(m, max) : null, hold:null, cool:null, problem:""};
  if (hold) {
    const into = new Date(+off + .5 * HOUR), last = new Date(+into + HOLD.maxHours * HOUR);
    const out = cool ? new Date(Math.min(last, notBefore(7, new Date(+into + HOLD.thenCool * HOUR)))) : new Date(serve - .5 * HOUR);
    const hours = (out - into) / HOUR;
    p.hold = {into, out, hours, temp: hours > HOLD.shortHours ? HOLD.long : HOLD.short};
    if (hours < 1) p.problem = "That's too soon after it comes off the smoker. Pick a later time, or use a normal rest.";
    else if (hours > HOLD.maxHours) {
      const offBy = new Date(serve - (HOLD.maxHours + 1) * HOUR);
      const sameNight = offBy.toDateString() === off.toDateString();
      p.problem = `That's more than ${HOLD.maxHours} hours in the oven. ${sameNight ? `Take it off the smoker at ${clock(offBy)}, or eat` : "Eat"} by ${clock(new Date(+last + .5 * HOUR))}. For a later meal, say yes to cooling it down and reheating.`;
    }
  }
  if (cool) {
    const kind = kindOf(m), c = COOL[kind], heats = REHEAT[kind], heat = heats[later.heat] ? later.heat : "oven";
    let h = heats[heat];
    if (share.heat && share.heat !== h.c) {
      h = {...h, c:share.heat, time: heat === "bath" ? h.time : h.time.map(x => Math.round(x * Math.exp(.015 * (h.c - share.heat)) * 4) / 4)};
      if (kind === "pieces") h.how += " Turn the heat up to 200°C for the last few minutes to crisp them.";
    }
    const start = p.hold ? p.hold.out : new Date(+off + Math.min(m.rest, 1) * HOUR), cold = new Date(+start + c.hours * HOUR);
    const days = daysApart(start, serve), lead = heat === "smoker" ? warm : .5;
    const go = step5(serve - (h.time[1] + (h.time[1] > 1.5 ? .5 : .25) + .25) * HOUR, Math.floor);
    /* A water bath only ever creeps up to its own temp, so aim a few degrees under. */
    const aim = kind === "pieces" && m.safe !== "poultry" ? 71 : kind === "roast" && m.safe === "poultry" && heat !== "bath" ? 74 : heats.to;
    p.cool = {kind, c, start, cold, days, freeze: days > LIMIT.fridgeDays, heat, h, to: heat === "bath" ? Math.max(LIMIT.hot, Math.min(aim, h.c - 4)) : aim,
      preheat: new Date(go - lead * HOUR), go, check: step5(+go + h.time[0] * HOUR), thaw: eveningBefore(step5(go - 30 * HOUR))};
    if (p.cool.preheat < cold) p.problem = `It won't be cold and reheated by then. The earliest is about ${clock(new Date(+serve + (cold - p.cool.preheat)))} ${day(new Date(+serve + (cold - p.cool.preheat)))}.`;
    else if (days > LIMIT.freezeDays) p.problem = "That's more than 3 months away, which is too long even in the freezer.";
  }
  return p;
}

/* ---------- words ---------- */
const T = c => `${Math.round(c)}°C`;
const clock = d => d.toLocaleTimeString("en-AU", {hour:"numeric", minute:"2-digit"}).replace(/\s/g, "").toLowerCase();
const day = d => d.toLocaleDateString("en-AU", {weekday:"short", day:"numeric", month:"short"});
function hrs(h) {
  const t = Math.round(h * 60), H = Math.floor(t / 60), M = t % 60;
  return [H && `${H} hr`, M && `${M} min`].filter(Boolean).join(" ") || "0 min";
}
function range(a, b) {
  if (b < 1) return `${Math.round(a * 60)}–${Math.round(b * 60)} min`;
  const n = x => String(Math.round(x * 4) / 4).replace(".25", "¼").replace(".5", "½").replace(".75", "¾").replace(/^0(?=[¼½¾])/, "");
  return n(a) === n(b) ? `${n(a)} hr` : `${n(a)}–${n(b)} hr`;
}
const cap = s => s[0].toUpperCase() + s.slice(1);

/* ---------- pictures ---------- */
const PIC = {
  snake: deg => {
    let b = "";
    const n = Math.round(deg / 10.6), rows = [86, 72];
    const at = (i, r) => { const a = (-90 + i * deg / n) * Math.PI / 180; return [110 + r * Math.cos(a), 110 + r * Math.sin(a)]; };
    for (let i = 0; i <= n; i++) for (const r of rows) {
      const [x, y] = at(i, r);
      b += `<rect x="${(x - 6).toFixed(1)}" y="${(y - 4.5).toFixed(1)}" width="12" height="9" rx="3" transform="rotate(${(-45 + i * deg / n).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" class="${i < 2 ? "lit" : "coal"}"/>`;
    }
    for (const i of [3, 6, 9]) { const [x, y] = at(i, 79); b += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.5" class="wood"/>`; }
    return svg("Looking down into the kettle: a snake of briquettes around the SnakePit ring, lit at one end with wood on top. The plate sits in the middle with a water tray on it, and the meat goes above that.",
      `<circle cx="110" cy="110" r="102" class="pot"/>${b}<circle cx="110" cy="110" r="57" class="plate"/><rect x="74" y="78" width="72" height="64" rx="9" class="pan"/><ellipse cx="110" cy="110" rx="27" ry="19" class="meat"/>`,
      [["lit","Lit coals"],["coal","Unlit briquettes"],["wood","Wood chunks"],["plate","SnakePit plate"],["pan","Water tray"],["meat","Meat"]]);
  },
  side: fire => {
    const pts = fire === "small"
      ? [[174,80],[160,88],[176,96],[162,104],[178,112],[164,120],[176,128],[160,136],[172,144],[188,104],[188,120]]
      : [[146,40],[160,52],[144,62],[172,64],[158,76],[144,88],[176,82],[188,94],[164,98],[148,110],[178,108],[192,116],[164,122],[148,134],[180,132],[166,146],[150,158],[174,156],[160,168],[146,180]];
    const c = pts.map(([x, y], i) => `<rect x="${x - 6}" y="${y - 4.5}" width="12" height="9" rx="3" transform="rotate(${i * 37 % 90} ${x} ${y})" class="lit"/>`).join("");
    const w = (fire === "small" ? [[168,96],[170,130]] : [[160,64],[170,112],[158,154]]).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.5" class="wood"/>`).join("");
    return svg("Looking down into the kettle: lit coals and wood on one side, drip tray and meat on the other, with the lid vent over the meat.",
      `<circle cx="110" cy="110" r="102" class="pot"/>${c}${w}<rect x="28" y="70" width="84" height="80" rx="9" class="pan"/><ellipse cx="72" cy="112" rx="30" ry="21" class="meat"/><circle cx="46" cy="84" r="10" class="vent"/><path d="M46 77v14M39 84h14" class="ventx"/>`,
      [["lit","Lit coals"],["wood","Wood chunks"],["pan","Drip tray"],["meat","Meat"],["vent","Lid vent"]]);
  }
};
const svg = (alt, body, key) => `<figure class="pic"><svg viewBox="0 0 220 220" role="img" aria-label="${alt}">${body}</svg><figcaption>${key.map(([c, t]) => `<span><i class="k-${c}"></i>${t}</span>`).join("")}</figcaption></figure>`;

/* ---------- how to set up each smoker ---------- */
function setup(p) {
  const {m, fire} = p;
  if (p.smoker === "pellet") {
    const start = m.first || m.pit, longCook = p.max > 3;
    return {pic:"", steps:[
      `Fill the hopper and empty the ash cup. Start it up with the lid open, then close the lid and set it to <b>${T(start)}</b>.`,
      start <= 121
        ? `Set the smoke number to <b>8</b>. Higher means more smoke, but the temp will wander a bit more. That's normal.`
        : `Set the smoke number to <b>3</b>. At this heat your smoke comes from the Smoke Box, not the pellets.`,
      `Turn the Smoke Box handle <b>upright</b> and slide the box out. Put in 2 bits of charcoal and 2 chunks of ${esc(m.wood.toLowerCase())}, each about the size of a briquette. Keep it below the rim.`,
      `Slide it shut. Turn the handle <b>flat</b> for about 10 minutes to light it, then <b>back upright</b> so it smokes.`,
      `Check the box every 10 to 30 minutes and top it up${m.wrap && longCook ? " until you wrap" : ""}. If it's gone out, turn the handle flat for another 10 minutes.`,
      `Leave both back vents open.`
    ], after:`When you're done, use Shutdown on the controller and let the fan finish. Don't just switch it off at the wall.`};
  }
  const ash = `Clean the ash out. Open the bottom and top vents all the way and take the lid off.`;
  if (fire === "snake") {
    const len = snakeFor(p.max), fat = m.pit > 135;
    return {pic:PIC.snake(len.deg), steps:[
      ash,
      `Sit the SnakePit ring on the charcoal grate. Lay briquettes around it <b>two rows deep${fat ? ", with a second layer on top" : ""}</b>, <b>${len.words}</b>.`,
      `Sit 3 chunks of ${esc(m.wood.toLowerCase())} on top, spaced out from the end you'll light.`,
      `Light <b>${fat ? "12 to 15" : "8 to 10"} briquettes</b>. When they're grey all over, put them at one end, touching the unlit ones.`,
      `Put the SnakePit plate on. Sit a foil tray of warm water in the middle of it. Top it up every 3 to 4 hours. If it dries out, the temp jumps.`,
      fat ? `Grill on, lid on, vents open. Let it climb to <b>${T(m.pit)}</b>, then use the top vent to hold it there.`
          : `Grill on, lid on. Give it 10 to 15 minutes. When it's close to <b>${T(m.pit)}</b>, close the top vent halfway.`
    ], after:WEBER_TEMP};
  }
  const small = fire === "small";
  return {pic:PIC.side(fire), steps:[
    ash,
    small ? `Light <b>10 to 12 briquettes</b>. When they're grey all over, put them on one side.`
          : `Light <b>half a chimney</b> of briquettes. When they're grey all over, tip them on one side, no more than two deep.`,
    m.pit > 155 ? `Put an empty foil tray on the other side to catch the drips.`
          : `Put a foil tray on the other side, three-quarters full of warm water.`,
    `Sit ${small ? 2 : 3} chunks of ${esc(m.wood.toLowerCase())} on the coals. No need to soak them.`,
    `No SnakePit for this one. Grill on, lid on, with the <b>top vent over the meat side</b>. That pulls the smoke across the meat. Let it settle at <b>${T(m.pit)}</b>.`,
    ...(p.max > 1 ? [`About once an hour, clear the ash off the bottom vents. If the temp's dropping, add a few briquettes that are already lit.`] : [])
  ], after:WEBER_TEMP};
}
const WEBER_TEMP = `<b>Too hot?</b> Close the top vent a bit more, but never all the way. <b>Too cold?</b> Open the top vent and clear the ash off the bottom ones. Use a probe at grill height, because the lid gauge reads wrong over the coals. Outside only, never in the garage.`;

/* ---------- the cook, step by step ---------- */
function steps(p) {
  const {m, smoker} = p, web = smoker === "weber", s = [];
  s.push({k:"before", when:"Before", t:"Get the meat ready", d:esc(m.prep)});
  s.push({k:"light", when:p.light, t:web ? "Light the Weber" : "Start the Woodwind", d:"Follow the setup above."});
  let on = web
    ? (p.fire === "snake" ? "In the middle, above the plate. The plate keeps the heat off it, so big cuts are fine."
                          : "On the side with no coals, under the top vent.")
    : "Bottom rack, in the middle, with a bit of space around it.";
  if (!web && m.key === "brisket") on += " Fat side down.";
  if (m.onNote) on += ` ${m.onNote}`;
  on += " Put a probe in the thickest part and shut the lid.";
  if (web && m.safe === "poultry") on += " Turn the lid a third of the way a few times during the cook. The spot under the vent runs hotter.";
  s.push({when:p.on, t:"Meat on", d:on});
  if (!web && m.first) s.push({when:new Date(+p.on + HOUR), t:`Turn it up to ${T(m.pit)}`, d:"The first hour was lower to get more smoke in."});
  if (m.mid) s.push({when:new Date(+p.on + m.mid.after * HOUR), t:m.mid.t, d:m.mid.d});
  if (m.wrap) {
    /* Nobody can say exactly when it'll be ready to wrap, so give a rough time. */
    const rough = new Date(Math.round((+p.on + (p.min + p.max) / 2 * .58 * HOUR) / (15 * MIN)) * 15 * MIN);
    const late = !web && m.late ? ` Then turn the smoker up to <b>${T(m.late)}</b>.` : "";
    const oven = web && p.max > 5 ? ` From here it won't take on much more smoke, so if you're low on coals, finish it in the oven at ${T(m.pit)}.` : "";
    const lead = m.wrapAfter ? "" : m.wrapAt ? `When it's about ${T(m.wrapAt)} inside and the bark looks right, ` : "";
    s.push({when:m.wrapAfter ? step5(+p.on + m.wrapAfter * HOUR) : rough, about:!m.wrapAfter, t:m.wrapT || "Wrap it", d:(lead ? lead + esc(m.wrap) : cap(esc(m.wrap))) + "." + late + oven});
  }
  if (m.sear) s.push({when:p.check, t:"Start checking, then sear", d:`At about ${T(m.sear)}, take it off and get some high heat going${web && p.fire !== "snake" ? " right over the coals" : " (a really hot pan works)"}. Sear all sides until it's ${T(m.done)}. ${esc(m.cue)}`});
  else if (p.hold) s.push({when:p.check, t:`Start checking at ${T(m.done)}`, d:"Take it off when it's nearly there: soft, with just a bit of grip on the probe. It keeps getting softer in the oven. If it's already like butter, that's fine too."});
  else s.push({when:p.check, t:`Start checking at ${T(m.done)}`, d:esc(m.cue)});
  if (p.hold || p.cool) return s.concat(laterSteps(p));
  s.push({when:p.off, t:"Off by now", d:`Rest it for ${hrs(m.rest)}. ${esc(m.restNote || "")}${p.max > 3 ? " Finished early? That's fine. Keep it wrapped and above 60°C." : ""}`.trim()});
  s.push({k:"eat", when:p.serve, t:"Eat", d:""});
  return s;
}

/* ---------- overnight rest, cooling down, reheating ---------- */
const sliceLate = p => !!p.cool && ["big", "roast", "rare"].includes(p.cool.kind);
function laterSteps(p) {
  const {m, hold, cool, smoker} = p, s = [], pulled = kindOf(m) === "pulled";
  if (hold) {
    s.push({when:p.off, t:"Off by now", d:`Open the wrap for 20 minutes so it stops cooking. Then wrap it tight in foil with a bit of its juice and sit it in a tray.${p.last === false ? "" : " Shut the smoker down."}`});
    s.push({stage:"Rest it in the oven"});
    s.push({when:hold.into, t:`Into the oven at ${T(hold.temp)}`, d:`Leave it for <b>${hrs(hold.hours)}</b>. Keep a probe in it. The meat should stay above ${LIMIT.hot}°C.`});
    s.push({when:hold.out, t:"Out of the oven", d:cool ? "Straight into cooling it down." : `${pulled ? "Pull it into its juices." : "Slice it just before you eat."} Went in early? Take it out at ${HOLD.maxHours} hours and keep it wrapped in towels in an esky. That's good for a couple of hours.`});
  } else {
    s.push({when:p.off, t:"Off by now", d:`Rest it for ${hrs(Math.min(m.rest, 1))}, then start cooling it. Don't leave it sitting on the bench. Finished early? Start cooling it early.`});
  }
  if (cool) {
    const {c, h, heat, to} = cool, big = c.hours > 2;
    s.push({stage:"Cool it down fast"});
    if (cool.cold.getHours() < 6 && !c.tray) s.push({when:"Heads up", t:"This keeps you up past midnight", d:canHold(m) ? "Pick the overnight oven rest as well, then cool it in the morning. Or take it off the smoker earlier." : "Take it off the smoker earlier if you can."});
    s.push({when:cool.start, t:c.tray ? "Onto a cold tray" : "Into an ice bath", d:c.how(m)});
    if (big) s.push({when:new Date(+cool.start + 2 * HOUR), t:"Check it's under 21°C", d:"Probe the thickest bit. Not there yet? Cut it smaller and add more ice."});
    s.push({when:cool.cold, t:cool.freeze ? "Into the freezer" : "Into the fridge", d:`${c.tray ? "Don't stack them until they're cold." : "It should be 5°C or colder in the middle. If it isn't, top up the ice and give it longer."} ${cool.freeze ? `It's ${cool.days} days until you eat it, so freeze it. Write the date on it.` : `Good for ${LIMIT.fridgeDays} days.`}`});
    s.push({stage:"Reheat it"});
    if (cool.freeze) s.push({when:cool.thaw, t:"Move it to the fridge to thaw", d:"Thaw it in the fridge, not on the bench."});
    const web = smoker === "weber";
    s.push({k:"heat", when:cool.preheat, t:heat === "oven" ? `Oven on to ${T(h.c)}` : heat === "bath" ? `Water bath on to ${T(h.c)}` : web ? `Light the Weber, aim for ${T(h.c)}` : `Woodwind on to ${T(h.c)}`,
      d:heat !== "smoker" ? "Leave the meat in the fridge until it's hot." : web ? `${h.c > 135 ? "Light half a chimney of briquettes" : "Light 10 to 12 briquettes"} and put them on one side. No wood needed.` : "No need for the Smoke Box."});
    s.push({when:cool.go, t:"Start reheating", d:`${web && heat === "smoker" ? "Put it on the side with no coals. " : ""}${h.how}`});
    s.push({when:cool.check, t:`Start checking at ${T(to)}`, d:`Probe the thickest bit. It should be steaming hot. Ready early? ${["big", "pulled", "ribs"].includes(cool.kind) ? "Keep it covered in the oven at 70°C." : "Cover it and eat sooner. This one dries out if it waits."} Only reheat what you'll eat.`});
  }
  s.push({k:"eat", when:p.serve, t:"Eat", d:sliceLate(p) ? "Slice it just before you eat, not before." : ""});
  return s;
}

/* ---------- show the plan ---------- */
let current = null;
function showPlan(scroll, opened) {
  keep();
  const serve = new Date($("serve").value), noServe = isNaN(serve);
  fieldError("serveField", noServe ? "Pick a day and time." : "");
  fieldError("weightField", ""); fieldError("offField", "");
  /* Something wrong with one of the meats? Bring that one up and say so there. */
  const wrong = (i, id, msg) => { if (i !== cur) loadMeat(i); fieldError(id, msg); };
  for (let i = 0; i < meats.length && !noServe; i++) {
    const x = meats[i], c = cutOf(x.key), off = new Date(x.off), isLater = x.cool || x.oven;
    if (c.kg && !(x.kg >= .3 && x.kg <= 15)) { wrong(i, "weightField", "Enter a weight between 0.3 and 15 kg."); break; }
    if (isLater && isNaN(off)) { wrong(i, "offField", "Pick a day and time."); break; }
    if (isLater && serve <= off) { wrong(i, "serveField", "You need to eat after it comes off the smoker."); break; }
  }
  let all = null;
  if (!document.querySelector(".field.bad")) {
    all = planAll(meats, serve);
    const i = all.plans.findIndex(p => p.problem);
    if (i >= 0) wrong(i, "serveField", `${meats.length > 1 ? `${all.plans[i].who}: ` : ""}${all.plans[i].problem}`);
  }
  const bad = document.querySelector(".field.bad:not([hidden]) input");
  if (bad) { $("plan").hidden = true; if (scroll) bad.focus(); return; }

  current = {all, serve};
  const now = new Date(), first = all.plans.reduce((a, p) => p.light < a.light ? p : a), late = !opened && first.light < now;
  const one = all.plans.length === 1;
  const warns = [...(late || opened ? [] : all.plans.map(p => sleepNote(p, all, now)).filter(Boolean)), ...all.warns,
    ...all.plans.filter(p => p.cool && p.cool.kind === "rare").map(p => `<b>Heads up:</b> reheating ${one ? "this" : the(p.who)} to 60°C takes it past medium-rare to about medium. It's best cooked on the day, or sliced cold.`)];
  $("plan").innerHTML = (one ? onePlan : manyPlan)(all, late ? lateBox(all, first, now) : "", warns) + `
    ${opened ? "" : `<button type="button" class="go" id="save">Save this cook</button>`}
    <p class="src">Times are a guide. Go by the probe, not the clock.</p>`;
  $("plan").hidden = false;
  if (!opened) $("save").onclick = saveCook;
  if (one) $("plan").querySelector("details").addEventListener("toggle", e => write("timsPitSetupClosed", !e.target.open));
  if (late) $("useSoonest").onclick = () => { moveBack(now - first.light); showPlan(false); $("plan").querySelector("h2").focus({preventScroll:true}); };
  if (scroll) { $("plan").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"}); $("plan").querySelector("h2").focus({preventScroll:true}); }
}

/* Too late to start? Offer to push it back. Reheated meats move when they come off, fresh ones move the meal. */
const isLate = x => x.cool || x.oven;
function moved(d, by) { return new Date(Math.ceil((+d + by) / (15 * MIN)) * 15 * MIN); }
function moveBack(by) {
  if (meats.some(x => !isLate(x))) $("serve").value = local(moved(new Date($("serve").value), by));
  meats.forEach(x => { if (isLate(x)) x.off = local(moved(new Date(x.off), by)); });
  loadMeat(cur);
}
function lateBox(all, first, now) {
  const by = now - first.light, x = meats[0];
  const then = all.plans.length > 1 ? `everything moves back by about ${hrs(Math.ceil(by / HOUR * 4) / 4)}`
    : `${isLate(x) ? "it can be off the smoker by" : "you can eat around"} <b>${(d => `${clock(d)} ${day(d)}`)(moved(isLate(x) ? new Date(x.off) : first.serve, by))}</b>`;
  return `<div class="late"><p>You'd have needed to start at ${clock(first.light)} ${day(first.light)}. Start now and ${then}.</p><button type="button" id="useSoonest">${all.plans.length > 1 ? "Move it back" : "Use that time"}</button></div>`;
}
/* No fire going overnight. Suggest another method if one fits in the day. */
function sleepNote(p, all, now) {
  if (!overnightFire(p)) return "";
  const x = meats[all.plans.indexOf(p)], later = {oven:x.oven, cool:x.cool, heat:x.heat, off:new Date(x.off)}, many = all.plans.length > 1;
  const other = p.cut.methods.map(w => makePlan(p.cut, w.id, p.smoker, p.kg, p.serve, later)).find(q => !q.problem && !overnightFire(q) && q.light > now);
  /* Just a bit too early? Say what time would fix it. */
  const wake = new Date(p.light); wake.setHours(SLEEP.to, 0, 0, 0);
  const later1 = moved(p.off, Math.max(0, wake - p.light)), near = p.light.toDateString() === p.off.toDateString() && later1.toDateString() === p.off.toDateString() && later1.getHours() < 23;
  const tips = [other && `${esc(other.m.way)} starts at ${clock(other.light)}.`, isLate(x) ? (near ? `take it off at ${clock(later1)} and you can start at ${clock(wake)}.` : "change when it comes off the smoker.") : canHold(p.m) ? "cook it the day before and pick the overnight oven rest." : "eat later in the day."].filter(Boolean);
  return `<b>${many ? `${cap(the(p.who))} would be on the smoker` : "The smoker would be going"} while you're asleep.</b> ${other ? `${tips[0]} Or ${tips[1]}` : cap(tips[0])}`;
}

/* ---------- drawing it ---------- */
const boxes = warns => warns.map(w => `<p class="warn">${w}</p>`).join("");
const setupBox = (p, title, open, extra = "") => { const s = setup(p); return `<details class="setup" ${open ? "open" : ""}><summary>${title}</summary>${extra}${s.pic}<ol>${s.steps.map(x => `<li>${x}</li>`).join("")}</ol><p class="after">${s.after}</p></details>`; };
const tag = p => `<span class="tag c${p.i % 6}">${esc(p.who)}</span>`;
function rows(list, tagged) {
  let lastDay = "";
  return list.map(s => {
    if (s.stage) { lastDay = ""; return `<li class="stage"><h3>${s.stage}</h3></li>`; }
    const timed = s.when instanceof Date, d = timed ? day(s.when) : "";
    const head = timed && d !== lastDay ? `<li class="day">${d}</li>` : "";
    if (timed) lastDay = d;
    return `${head}<li><time>${timed ? (s.about ? "~" : "") + clock(s.when) : s.when}</time><div>${tagged && s.who.length ? `<p class="tags">${s.who.map(tag).join("")}</p>` : ""}<h4>${s.t}</h4>${s.d ? `<p>${s.d}</p>` : ""}</div></li>`;
  }).join("");
}
function onePlan(all, lateHtml, warns) {
  const p = all.plans[0], {m, smoker, kg} = p, safe = SAFE[m.safe];
  return `
    <div class="head">
      <p>${esc(m.way)} on the ${SMOKERS[smoker]}${kg ? `, ${kg} kg` : ""}${p.hold ? ", overnight oven rest" : ""}${p.cool ? `, reheated ${day(p.serve)}` : ""}</p>
      <h2 tabindex="-1">${esc(m.name)}</h2>
      ${lateHtml || `<p class="start">${smoker === "weber" ? "Light it" : "Start it"} at <b>${clock(p.light)}</b> ${day(p.light)}</p>`}
    </div>
    <dl class="nums">
      <div><dt>Smoker</dt><dd>${T(m.pit)}</dd></div>
      <div><dt>Cook time</dt><dd>${range(p.min, p.max)}</dd></div>
      <div><dt>Done at</dt><dd>${T(m.done)}</dd></div>
    </dl>
    ${boxes(warns)}
    ${m.fits ? `<p class="fits">${esc(m.fits)}</p>` : ""}
    ${setupBox(p, `Set up the ${short(smoker)}`, !read("timsPitSetupClosed", false))}
    <h3>Your cook</h3>
    <ol class="line">${rows(steps(p))}</ol>
    <p class="safe"><b>Safe to eat from ${T(safe.c)}</b> ${safe.note}.${m.done < safe.c && !p.cool ? ` ${T(m.done)} is below that. It's how most people like it, but go to ${T(safe.c)} for little kids, older people, or anyone pregnant or unwell.` : ""}</p>`;
}
function manyPlan(all, lateHtml, warns) {
  const sheet = runSheet(all), f = all.fires[0];
  const safe = [...new Set(all.plans.map(p => p.m.safe))].map(k => `${T(SAFE[k].c)} for ${listOf(all.plans.filter(p => p.m.safe === k).map(p => lower(p.who)))}`);
  return `
    <div class="head">
      <p>${all.plans.length} meats, eating ${clock(all.plans[0].serve)} ${day(all.plans[0].serve)}</p>
      <h2 tabindex="-1">${esc(cap(listOf(all.plans.map(p => lower(p.who)))))}</h2>
      ${lateHtml || `<p class="start">${f.smoker === "weber" ? "Light the Weber" : "Start the Woodwind"} at <b>${clock(f.light)}</b> ${day(f.light)}</p>`}
    </div>
    ${boxes([...warns, ...sheet.notes])}
    <ul class="sum">${all.plans.map(p => `<li>${tag(p)}<p>${esc(p.m.way)} on the ${short(p.smoker)} at ${T(p.m.pit)}${p.m.usual ? ` <small>(usually ${T(p.m.usual)}, time changed to suit)</small>` : ""}</p>
      <dl><div><dt>On</dt><dd>${clock(p.on)}</dd></div><div><dt>Check from</dt><dd>${clock(p.check)}</dd></div><div><dt>Done at</dt><dd>${T(p.m.done)}</dd></div><div><dt>Off by</dt><dd>${clock(p.off)}</dd></div></dl></li>`).join("")}</ul>
    ${all.fires.map(x => setupBox(x.lead, `Set up the ${short(x.smoker)}${all.fires.filter(y => y.smoker === x.smoker).length > 1 ? ` for ${listOf(x.plans.map(p => lower(p.who)))}` : ""}`, false)).join("")}
    <h3>Get the meat ready</h3>
    <ul class="prep">${sheet.before.map(s => `<li>${tag(s.who[0])}<p>${s.d}</p></li>`).join("")}</ul>
    <h3>Run sheet</h3>
    <ol class="line">${rows(sheet.timed, true)}</ol>
    <p class="safe"><b>Safe to eat from</b> ${safe.join(", ")}.</p>`;
}
function fieldError(id, msg) {
  const f = $(id); let e = f.querySelector(".err");
  f.classList.toggle("bad", !!msg);
  if (!msg) return e && e.remove();
  if (!e) { e = document.createElement("p"); e.className = "err"; e.setAttribute("role", "alert"); f.append(e); }
  e.textContent = msg;
}

/* ---------- saved cooks ---------- */
function saveCook() {
  const {all, serve} = current, p = all.plans[0], items = read(STORE, []), many = all.plans.length > 1;
  items.unshift({id:Date.now(), date:new Date().toISOString(), key:p.cut.key, way:p.m.wayId, wayName:p.m.way, smoker:p.smoker,
    cut:many ? cap(listOf(all.plans.map(q => lower(q.who)))) : p.m.name, cooker:SMOKERS[p.smoker], kg:p.kg,
    pitC:p.m.pit, finishC:p.m.done, oven:!!p.hold, cool:!!p.cool, heat:p.cool ? p.cool.heat : "", off:p.off.toISOString(), serve:serve.toISOString(),
    start:new Date(Math.min(...all.plans.map(q => q.light))).toISOString(), note:"",
    meats:meats.map((x, i) => ({...x, name:all.plans[i].m.name, wayName:all.plans[i].m.way, pitC:all.plans[i].m.pit}))});
  if (!write(STORE, items)) return toast("Couldn't save. Your phone's storage may be full.");
  renderSaved(); toast("Saved. Find it in My cooks."); $("save").disabled = true; $("save").textContent = "Saved";
}
/* Cooks saved before the app did several meats only have the one, stored at the top level. */
const meatsIn = it => it.meats || [{key:it.key, way:it.way, kg:it.kg, smoker:it.smoker === "weber" ? "weber" : "pellet", oven:!!it.oven, cool:!!it.cool, heat:it.heat, off:it.off ? local(new Date(it.off)) : ""}];
function renderSaved() {
  const items = read(STORE, []);
  $("savedList").innerHTML = items.length ? items.map(x => {
    const known = meatsIn(x).every(y => cutOf(y.key)), many = meatsIn(x).length > 1, coming = known && x.way && x.off && new Date(x.serve) > Date.now() - 12 * HOUR;
    return `<article class="saved" data-id="${esc(x.id)}">
      <h3>${esc(x.cut)}</h3>
      ${many ? `<p>Eating ${day(new Date(x.serve))}</p><ul class="in">${x.meats.map(y => `<li>${esc(y.name)}: ${esc([lower(y.wayName), short(y.smoker), T(y.pitC), y.oven && "overnight rest", y.cool && "reheated"].filter(Boolean).join(", "))}</li>`).join("")}</ul>`
        : `<p>${esc([x.serve && day(new Date(x.serve)), x.wayName || x.method, x.cooker, x.kg && `${Number(x.kg).toFixed(1)} kg`, x.pitC && `smoker ${T(x.pitC)}`, x.oven && "overnight oven rest", x.cool && "cooled and reheated"].filter(Boolean).join(", "))}</p>`}
      <label for="n${esc(x.id)}">How did it go?</label>
      <textarea id="n${esc(x.id)}" rows="2" placeholder="What worked, what to change next time">${esc(x.note)}</textarea>
      <div class="row">${coming ? `<button type="button" data-act="open">Open plan</button>` : ""}${known ? `<button type="button" data-act="again">Cook it again</button>` : ""}<button type="button" data-act="delete">Delete</button></div>
    </article>`; }).join("") : `<p class="empty">Nothing saved yet. Plan a cook, tap Save, then write down how it went.</p>`;
}
$("savedList").addEventListener("input", e => {
  const card = e.target.closest(".saved"); if (!card) return;
  const items = read(STORE, []), it = items.find(x => String(x.id) === card.dataset.id);
  if (it) { it.note = e.target.value; if (!write(STORE, items)) toast("Couldn't save that note. Your phone's storage may be full."); }
});
$("savedList").addEventListener("click", e => {
  const act = e.target.dataset.act; if (!act) return;
  const id = e.target.closest(".saved").dataset.id, items = read(STORE, []), it = items.find(x => String(x.id) === id);
  if (act === "delete") {
    write(STORE, items.filter(x => String(x.id) !== id)); renderSaved();
    toast("Deleted.", () => { const a = read(STORE, []); a.splice(items.indexOf(it), 0, it); write(STORE, a); renderSaved(); });
  } else {
    const was = new Date(it.serve), open = act === "open";
    /* Cooking it again keeps the same gaps: if the brisket came off 3 days before, it still does. */
    const serve = open || !it.serve ? was : (d => { d.setDate(d.getDate() + 1 + Math.max(0, ...meatsIn(it).map(x => isLate(x) && x.off ? daysApart(new Date(x.off), was) : 0))); d.setHours(was.getHours(), was.getMinutes(), 0, 0); return d; })(new Date());
    meats = meatsIn(it).map(({key, way, kg, smoker, oven, cool, heat, off}) => ({key, way, kg, smoker, oven, cool, heat, off:off ? local(new Date(+new Date(off) + (serve - was))) : "", set:false}));
    if (!isNaN(serve)) $("serve").value = local(serve);
    served = $("serve").value; serveTouched = true;
    loadMeat(0); go("cook");
    if (open) showPlan(true, true); else { $("plan").hidden = true; toast("Pick when you want to eat."); }
  }
});

/* ---------- bits and pieces ---------- */
let toastT;
function toast(msg, undo) {
  const t = $("toast"); t.textContent = msg; t.className = "on";
  if (undo) { const b = document.createElement("button"); b.type = "button"; b.textContent = "Undo"; b.onclick = () => { undo(); t.className = ""; }; t.append(b); }
  clearTimeout(toastT); toastT = setTimeout(() => t.className = "", undo ? 6000 : 3000);
}
const local = d => new Date(d - d.getTimezoneOffset() * MIN).toISOString().slice(0, 16);
function go(id) {
  document.querySelectorAll(".view").forEach(v => v.hidden = v.id !== id);
  document.querySelectorAll(".tabs button").forEach(b => b.dataset.view === id ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  scrollTo(0, 0);
}
/* The form always shows one meat. The rest wait in this list. */
let meats = [], cur = 0, served = "";
function keep() {
  const later = laterPicked(), c = cutOf($("cut").value);
  meats[cur] = {key:c.key, way:picked("way"), kg:c.kg ? Number($("weight").value) : null, smoker:picked("smoker"), oven:later.oven, cool:later.cool, heat:picked("heat") || "oven", off:$("off").value, set:!!meats[cur]?.set};
}
function loadMeat(i) {
  const x = meats[cur = i];
  pick("smoker", x.smoker); $("cut").value = x.key; pickCut(x.way);
  if (x.kg) $("weight").value = x.kg;
  pick("rest", x.oven ? "oven" : "normal"); pick("cool", x.cool ? "yes" : "no");
  showWays(x.way); showLater(x.heat); if (x.off) $("off").value = x.off;
  fieldError("weightField", ""); fieldError("offField", "");
  showMeats();
}
function showMeats() {
  const many = meats.length > 1;
  $("meats").hidden = !many; $("sameMeal").hidden = !many;
  $("which").textContent = many ? "Which smoker for this one?" : "Which smoker?";
  $("go").textContent = many ? "Plan all of them" : "Plan my cook";
  $("meatList").innerHTML = many ? meats.map((x, i) => `<li class="${i === cur ? "now" : ""}"><button type="button" data-i="${i}" ${i === cur ? 'aria-current="true"' : ""}><b>${esc(cutOf(x.key).name)}</b><small>${short(x.smoker)}</small></button><button type="button" class="x" data-drop="${i}" aria-label="Remove ${esc(lower(cutOf(x.key).name))}">×</button></li>`).join("") : "";
}
$("meatList").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  keep();
  if (b.dataset.drop) {
    const i = Number(b.dataset.drop), was = meats.slice(), at = cur;
    meats.splice(i, 1); loadMeat(Math.min(i < cur ? cur - 1 : cur, meats.length - 1)); refresh();
    toast("Removed.", () => { meats = was; loadMeat(at); refresh(); });
  } else loadMeat(Number(b.dataset.i));
});
$("add").addEventListener("click", () => {
  keep();
  const last = meats[cur], n = s => meats.filter(x => x.smoker === s).length;
  const key = ["cooked-ham", "pork-butt", "whole-chicken", "brisket"].find(k => !meats.some(x => x.key === k)) || "sausage", c = cutOf(key);
  /* Same cook day as the last one, off by 6pm so it's dealt with before dinner. */
  const off = new Date(last.off); if (!isNaN(off) && off.getHours() >= 18) off.setHours(18, 0, 0, 0);
  meats.push({key, way:c.methods[0].id, kg:c.kg, smoker:n("weber") < n("pellet") ? "weber" : "pellet", oven:false, cool:last.cool, heat:last.heat, off:isNaN(off) ? "" : local(off), set:last.set});
  loadMeat(meats.length - 1); $("plan").hidden = true;
  scrollTo(0, 0); toast("Now pick the next meat.");
});
const picked = n => document.querySelector(`input[name=${n}]:checked`)?.value;
const pick = (n, v) => { const i = document.querySelector(`input[name=${n}][value="${v}"]`); if (i) i.checked = true; };
const chosen = () => methodFor(CUTS.find(x => x.key === $("cut").value), picked("way"), picked("smoker"));
function laterPicked() {
  return {oven: picked("rest") === "oven" && canHold(chosen()), cool: picked("cool") === "yes", heat: picked("heat"), off: new Date($("off").value)};
}
/* Only ask what matters for this cut. */
function showLater(heat = picked("heat")) {
  const m = chosen(), later = laterPicked(), heats = REHEAT[kindOf(m)], gear = Object.keys(GEAR).filter(g => heats[g]);
  $("restField").hidden = !canHold(m);
  $("normalRest").textContent = `${hrs(m.rest)}, then eat`;
  $("heatField").hidden = !later.cool;
  $("heats").innerHTML = gear.map(g => `<label><input type="radio" name="heat" value="${g}" ${g === (heats[heat] ? heat : "oven") ? "checked" : ""}><span><b>${g === "smoker" ? `Back on the ${picked("smoker") === "weber" ? "Weber" : "Woodwind"}` : GEAR[g].name}</b><em>${range(...heats[g].time)} at ${T(heats[g].c)}</em><small>${GEAR[g].blurb}</small></span></label>`).join("");
  const wasHidden = $("offField").hidden;
  $("offField").hidden = !(later.oven || later.cool);
  if (wasHidden && !$("offField").hidden) suggestOff();
}
/* Overnight: 9pm the night before, or later if that's needed to stay inside 12 hours in the oven.
   Cool and reheat: 6pm two days before. */
let serveTouched = false;
function suggestOff() {
  const serve = new Date($("serve").value), {oven, cool} = laterPicked(); if (isNaN(serve)) return;
  /* Dinner is too late for an overnight rest, so start from lunch unless you've already picked a time. */
  if (oven && !cool && !serveTouched && meats.length < 2) { serve.setHours(12, 0, 0, 0); served = $("serve").value = local(serve); }
  const d = new Date(serve);
  d.setDate(d.getDate() - (cool ? 2 : 1)); d.setHours(oven ? 21 : 18, 0, 0, 0);
  const tight = new Date(serve - (HOLD.maxHours + 1) * HOUR);
  $("off").value = local(oven && !cool && tight > d && !asleep(tight) ? tight : d);
}
function pickCut(id) {
  const c = CUTS.find(x => x.key === $("cut").value);
  $("weightField").hidden = !c.kg;
  if (c.kg) $("weight").value = c.kg;
  showWays(id || c.methods[0].id);
}
/* The method list shows time and temp for the smoker and weight picked above it. */
function showWays(id = picked("way")) {
  const c = CUTS.find(x => x.key === $("cut").value), smoker = picked("smoker");
  const kg = Number($("weight").value) || c.kg;
  if (!c.methods.some(x => x.id === id)) id = c.methods[0].id;
  $("ways").innerHTML = c.methods.map(x => {
    const m = methodFor(c, x.id, smoker);
    return `<label><input type="radio" name="way" value="${x.id}" ${x.id === id ? "checked" : ""}><span><b>${esc(x.name)}</b><em>${range(...cookTime(m, kg))} at ${T(m.pit)}</em><small>${esc(x.blurb)}</small></span></label>`;
  }).join("");
  showLater();
}
const refresh = () => { if (!$("plan").hidden || document.querySelector(".field.bad")) showPlan(false); };

$("cut").innerHTML = [...new Set(CUTS.map(c => c.group))].map(g => `<optgroup label="${esc(g)}">${CUTS.filter(c => c.group === g).map(c => `<option value="${c.key}">${esc(c.name)}</option>`).join("")}</optgroup>`).join("");
const t = new Date(); t.setDate(t.getDate() + 1); t.setHours(18, 0, 0, 0); $("serve").value = local(t);
const pref = read(PREF, "pellet");
document.querySelector(`input[name=smoker][value=${pref === "weber" ? "weber" : "pellet"}]`).checked = true;
served = $("serve").value; pickCut(); keep(); renderSaved();

$("form").addEventListener("submit", e => { e.preventDefault(); showPlan(true); });
$("cut").addEventListener("change", () => { pickCut(); refresh(); });
$("weight").addEventListener("input", () => showWays());
$("weight").addEventListener("change", refresh);
$("ways").addEventListener("change", () => { showLater(); refresh(); });
["restField", "coolField", "heatField"].forEach(id => $(id).addEventListener("change", () => {
  showLater(); if (id !== "heatField" && !meats[cur].set && !$("offField").hidden) suggestOff();
  refresh();
}));
$("off").addEventListener("change", () => { keep(); meats[cur].set = true; refresh(); });
$("serve").addEventListener("change", () => {
  serveTouched = true; keep();
  /* Moved the meal to another day? Cook days you haven't set yourself move with it. */
  const by = daysApart(new Date(served), new Date($("serve").value));
  if (by) meats.forEach(x => { if (!x.set && x.off && isLate(x)) { const d = new Date(x.off); d.setDate(d.getDate() + by); x.off = local(d); } });
  if (!isNaN(by)) { served = $("serve").value; if (isLate(meats[cur])) $("off").value = meats[cur].off; }
  refresh();
});
$("form").addEventListener("change", () => { keep(); showMeats(); });
document.querySelectorAll("input[name=smoker]").forEach(r => r.addEventListener("change", () => { write(PREF, r.value); showWays(); refresh(); }));
document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => go(b.dataset.view)));
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
