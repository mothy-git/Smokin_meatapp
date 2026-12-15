/* Resting overnight, cooling down and reheating.
   Meat stays above 60°C, or gets cooled to 21°C within 2 hours and 5°C within 4 more. */
const LIMIT = {hot:60, fridgeDays:4, freezeDays:90};
/* Overnight rest: 12 hours at most. 70°C for a short one, 65°C for longer so it doesn't go too soft. */
const HOLD = {short:70, long:65, shortHours:8, maxHours:12, thenCool:10};
/* No fire going while everyone's asleep. */
const SLEEP = {from:24, to:5};

/* How each cut gets cooled and reheated. Cuts not listed are "big". */
const KIND = {
  "beef-back-ribs":"ribs", "st-louis":"ribs", "baby-back":"ribs", "spare-ribs":"ribs", "lamb-ribs":"ribs",
  chuck:"pulled", "pork-butt":"pulled", "lamb-shoulder":"pulled", "goat-shoulder":"pulled",
  "tri-tip":"rare", picanha:"rare", "rib-roast":"rare", "lamb-leg":"rare", "lamb-rack":"rare",
  "cooked-ham":"pulled", "pork-loin":"roast", "pork-tenderloin":"roast", "fresh-ham":"roast", "turkey-breast":"roast", meatloaf:"roast", venison:"roast", kangaroo:"roast",
  "pork-chops":"pieces", "pork-steak":"pieces", "chicken-thighs":"pieces", wings:"pieces", sausage:"pieces",
  "whole-chicken":"bird", turkey:"bird", duck:"bird", salmon:"fish", trout:"fish"
};
function kindOf(m) {
  const k = KIND[m.key] || "big";
  if (m.key === "cooked-ham" && m.done < 88) return "roast";
  return k === "rare" && m.done >= 88 ? (m.key === "lamb-leg" ? "pulled" : "big") : k;
}
/* Only the big soft cuts get better with a night in the oven. */
const canHold = m => ["big", "pulled"].includes(kindOf(m)) && m.done >= 88 && m.key !== "pork-belly";

const ICE = "Sink the bags in an esky that's half ice, half water.";
const COOL = {
  big:   {hours:4, how:m => `Don't slice it. ${m.key === "brisket" ? "Split the point from the flat, then cut" : "Cut"} anything thicker than 6 cm in half. Bag it with its juices, press the air out and seal it. ${ICE}`},
  pulled:{hours:2, how:() => `Pull it now and mix the juices back in. Pack it into zip-lock bags and press them flat, about 3 cm thick. ${ICE}`},
  ribs:  {hours:2, how:() => `Cut each rack in half. Double-bag them so the bones don't poke through, and press the air out. ${ICE}`},
  roast: {hours:4, how:() => `Don't slice it. Cut anything thicker than 6 cm in half. Bag it with its juices, press the air out and seal it. ${ICE}`},
  rare:  {hours:4, how:() => `Don't slice it. Cut anything thicker than 6 cm in half. Bag it, press the air out and seal it. ${ICE}`},
  bird:  {hours:2, how:() => `Take the meat off in big pieces with the skin on. Don't cool it whole, it takes too long. Bag it in a single layer and press the air out. ${ICE}`},
  pieces:{hours:.5, tray:true, how:() => "Spread them out on a cold tray, not touching."},
  fish:  {hours:.5, tray:true, how:() => "Break it into big pieces and spread them out on a cold tray."}
};

/* c = oven, bath or smoker temp   time = hours   to = temp in the middle */
const REHEAT = {
  big:{to:70,
    oven:  {c:120, time:[1.5,2.5], how:"Put it in a tray with its juices, or a splash of beef stock. Cover it tight with foil."},
    bath:  {c:70, time:[3,4], how:"Leave it sealed in the bag and drop it in. Pat it dry when it comes out."},
    smoker:{c:120, time:[2,3], how:"Wrap it in foil with its juices. Open the foil for the last 15 minutes to firm the bark up."}},
  pulled:{to:70,
    oven:  {c:150, time:[.75,1.25], how:"Tip it into a tray with its juices and a splash of apple juice or stock. Cover it tight with foil. Stir it halfway."},
    bath:  {c:70, time:[1,1.75], how:"Leave it sealed in the bag and drop it in. Fluff it up with a fork when it comes out."},
    smoker:{c:120, time:[1.25,2], how:"Tip it into a tray with its juices and a splash of apple juice or stock. Cover it with foil. Stir it halfway."}},
  ribs:{to:70,
    oven:  {c:120, time:[.75,1.25], how:"Wrap them in foil with a splash of apple juice. Then open the foil, brush on some sauce and give them 10 minutes at 200°C."},
    bath:  {c:70, time:[1,1.5], how:"Leave them sealed in the bag and drop them in. Then sauce them and give them 5 to 10 minutes in a hot oven or on the grill."},
    smoker:{c:120, time:[1,1.5], how:"Wrap them in foil with a splash of apple juice. Open the foil and sauce them for the last 15 minutes."}},
  roast:{to:65,
    oven:  {c:120, time:[1,1.75], how:"Put it in a tray with a good splash of stock and cover it tight with foil. It's lean, so take it out as soon as it's hot."},
    bath:  {c:66, time:[3,4], how:"Leave it sealed in the bag and drop it in. Best pick for lean meat, because it can't dry out."},
    smoker:{c:120, time:[1.25,2], how:"Wrap it in foil with a splash of stock. It's lean, so take it off as soon as it's hot."}},
  rare:{to:60,
    oven:  {c:120, time:[.75,1.5], how:"Put it in a tray with a splash of stock and cover it with foil. Give it a quick sear in a hot pan at the end."},
    bath:  {c:61, time:[3,4], how:"Leave it sealed in the bag and drop it in. Pat it dry and give it a quick sear at the end. This keeps it the pinkest."}},
  bird:{to:74,
    oven:  {c:160, time:[.5,.9], how:"Put it in a tray with a splash of stock and cover it with foil. Take the foil off and turn it up to 200°C for the last 10 minutes to crisp the skin."},
    smoker:{c:160, time:[.5,1], how:"Put it in a tray with a splash of stock and cover it with foil. Take the foil off for the last 15 minutes."}},
  pieces:{to:74,
    oven:  {c:180, time:[.25,.5], how:"Spread them on a rack or tray, uncovered. Turn them once. Sauce them at the end."},
    smoker:{c:180, time:[.3,.6], how:"Straight on the grill. Turn them once. Sauce them at the end."}},
  fish:{to:60,
    oven:  {c:135, time:[.25,.4], how:"Put it in a tray with a splash of water and cover it with foil. It's also great cold, straight from the fridge."}}
};
const GEAR = {
  oven:  {name:"Oven", blurb:"Easiest. Covered, with the juices."},
  bath:  {name:"Sous vide", blurb:"Juiciest, and hard to overdo. Needs a sous vide stick."},
  smoker:{name:"Back on the smoker", blurb:"Best outside. It won't add much more smoke."}
};
