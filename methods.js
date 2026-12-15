/* Every cut has 2 or 3 methods. The first one is the default.
   Temperatures are °C, times are hours.

   On the cut:    kg = usual weight (only for cuts where weight changes the time)
                  prep, wood, safe, fits
   On the method: pit = smoker temp     time:[min,max], or perKg:[min,max] + base
                  first = lower temp for the first hour on the Woodwind (more smoke)
                  late = turn the Woodwind up to this once it's wrapped
                  wrapAt = rough internal temp to wrap at, wrapAfter = hours in, wrap = what to do
                  sear = internal temp to pull it and sear
                  done = internal temp to start checking, cue = how you know
                  weber = anything different on the kettle */

const SAFE = {
  whole:  {c:63, note:"plus a 3 minute rest"},
  poultry:{c:74, note:"in the thickest part"},
  cooked: {c:60, note:"right through. It's already cooked, so you're only heating it"},
  mince:  {c:71, note:"right through the middle"},
  fish:   {c:63, note:"in the thickest part"}
};

const ESKY = "Let it steam off for 15 minutes, then wrap it in towels and keep it in an esky.";
const MR = t => `${t}°C is medium-rare.`;

const CUTS = [
/* ---------- BEEF ---------- */
{key:"brisket", group:"Beef", name:"Whole brisket", safe:"whole", wood:"Oak", fits:"Times suit a 5 to 7 kg brisket.",
  prep:"Trim the hard fat and any thin flappy bits. Season with salt, coarse black pepper and garlic.", methods:[
  {id:"low", name:"Low and slow", blurb:"The classic. Softest result, but a long day.", pit:113, late:134, time:[12,15], rest:2,
    wrapAt:77, wrap:"wrap it in butcher paper. Don't wrap until the bark stays put when you rub it",
    done:95, cue:"Probe the flat (the lean end). It should slide in like butter.", restNote:ESKY, weber:{pit:121, time:[11,14]}},
  {id:"hot", name:"Hot and fast", blurb:"Hours quicker. Good bark, a bit less smoke.", pit:150, time:[7,9], rest:2,
    wrapAt:77, wrap:"sit it in a foil boat: foil up the sides, top left open",
    done:95, cue:"Probe the flat (the lean end). It should slide in like butter.", restNote:ESKY},
  {id:"boat", name:"Low and slow, foil boat", blurb:"Crunchier bark on top, still juicy underneath.", pit:121, time:[11,14], rest:2,
    wrapAt:77, wrap:"sit it in a foil boat: foil up the sides, top left open so the bark stays firm",
    done:95, cue:"Probe the flat (the lean end). It should slide in like butter.", restNote:ESKY}]},
{key:"brisket-flat", group:"Beef", name:"Small brisket / flat", safe:"whole", wood:"Oak or hickory", fits:"Times suit a 1.5 to 2.5 kg piece.",
  prep:"Trim the hard fat. Season with salt, pepper and garlic.", methods:[
  {id:"hot", name:"Hot and fast", blurb:"Best for a lean supermarket brisket.", pit:150, first:120, time:[4.5,5.5], rest:1,
    wrap:"wrap it in foil with a bit of butter and beef stock once you like the colour. This cut is lean and dries out",
    done:96, cue:"If it probes soft before 96°C, take it off. Don't chase the number.", restNote:"Let it steam off for 15 minutes, then wrap it up."},
  {id:"low", name:"Low and slow", blurb:"More smoke. Wrap early so it doesn't dry out.", pit:121, time:[5.5,7.5], rest:1,
    wrapAt:68, wrap:"wrap it in foil with a splash of beef stock", done:93, cue:"It should probe soft. Don't overcook a lean one.", restNote:"Leave it wrapped."}]},
{key:"beef-plate-ribs", group:"Beef", name:"Beef short rib rack (dino ribs)", safe:"whole", wood:"Oak or hickory",
  prep:"Trim the hard fat and silver skin off the top. Season with salt, coarse pepper and garlic.", methods:[
  {id:"nowrap", name:"Low and slow, no wrap", blurb:"Biggest bark. Hands off.", pit:121, time:[8,10], rest:.5, done:98, cue:"Probe between the bones. It should feel soft and jiggly."},
  {id:"low", name:"Low and slow, wrapped", blurb:"Softer bark, less chance of drying out.", pit:121, time:[7.5,9.5], rest:.5,
    wrapAt:77, wrap:"wrap it in butcher paper", done:98, cue:"Probe between the bones. It should feel soft and jiggly."},
  {id:"hot", name:"Hot and fast", blurb:"Done in an afternoon.", pit:150, first:135, time:[4.5,6], rest:.5, done:96, cue:"Probe between the bones. It should feel soft and jiggly."}]},
{key:"beef-back-ribs", group:"Beef", name:"Beef back ribs", safe:"whole", wood:"Oak or hickory",
  prep:"Trim the hard fat. Leave the membrane on, it holds the rack together.", methods:[
  {id:"low", name:"Wrapped in foil", blurb:"Tender and juicy.", pit:121, time:[4,5], rest:.25, wrapAt:77, wrap:"wrap it tight in foil", done:94, cue:"Tender between the bones. Sauce it for the last 10 minutes if you like."},
  {id:"nowrap", name:"No wrap", blurb:"Firmer bite, better bark.", pit:135, time:[4,5], rest:.25, done:94, cue:"Tender between the bones. Spritz with water if the edges dry out."}]},
{key:"chuck", group:"Beef", name:"Chuck roast", safe:"whole", wood:"Oak or hickory", kg:2,
  prep:"Season with salt, pepper and garlic.", methods:[
  {id:"low", name:"Pulled, wrapped", blurb:"Easy pulled beef.", pit:121, late:135, perKg:[2,2.8], base:.5, rest:1, wrapAt:74, wrap:"wrap it in foil with some butter", done:95, cue:"Check a few spots. It should pull apart easily."},
  {id:"braise", name:"Smoke, then braise", blurb:"Saucy. Hard to stuff up.", pit:135, perKg:[1.8,2.5], base:.5, rest:.5, wrapAt:71, wrap:"put it in a tray with beef stock and onions, and cover with foil", done:95, cue:"It should fall apart. Pull it into the juices."},
  {id:"nowrap", name:"Low and slow, no wrap", blurb:"Most bark, takes longest.", pit:121, perKg:[2.5,3.5], base:1, rest:1, done:95, cue:"Check a few spots. Spritz with beef stock if it looks dry."}]},
{key:"beef-cheeks", group:"Beef", name:"Beef cheeks", safe:"whole", wood:"Oak",
  prep:"Trim off the tough outer membrane. Season with salt and pepper.", methods:[
  {id:"braise", name:"Smoke, then braise", blurb:"Soft and sticky. The safe bet.", pit:135, time:[5,7], rest:.5, wrapAt:77, wrap:"put them in a tray with a splash of beef stock and cover with foil", done:96, cue:"Really soft. A probe should fall through."},
  {id:"low", name:"Low and slow, wrapped", blurb:"More bark. Good for slicing.", pit:121, time:[6,8], rest:1, wrapAt:74, wrap:"wrap each one in foil", done:97, cue:"Really soft. A probe should fall through."}]},
{key:"short-ribs", group:"Beef", name:"Short ribs, cut up", safe:"whole", wood:"Oak",
  prep:"Trim the hard fat. Season with a beef rub.", methods:[
  {id:"braise", name:"Smoke, then braise", blurb:"Sticky and soft.", pit:135, time:[4,6], rest:.4, wrapAt:77, wrap:"put them in a tray with beef stock and cover", done:95, cue:"Soft right through. Glaze with the cover off for the last 15 minutes."},
  {id:"nowrap", name:"Low and slow, no wrap", blurb:"More smoke and bark.", pit:121, time:[5,7], rest:.4, done:97, cue:"Soft right through. Spritz if they look dry."}]},
{key:"tri-tip", group:"Beef", name:"Tri-tip", safe:"whole", wood:"Oak", kg:1.2,
  prep:"Season with salt, pepper and garlic.", methods:[
  {id:"sear", name:"Reverse sear", blurb:"Smoke first, hot sear at the end.", pit:107, perKg:[.8,1.4], sear:47, rest:.25, done:54, cue:MR(54)+" The grain changes direction, so turn it as you slice."},
  {id:"roast", name:"Straight roast", blurb:"One temp, no searing.", pit:135, perKg:[.7,1.1], rest:.25, done:54, cue:MR(54)+" The grain changes direction, so turn it as you slice."},
  {id:"low", name:"Brisket style", blurb:"Cooked right through until it's soft.", pit:121, perKg:[2.6,3.5], base:.5, rest:1, wrapAt:74, wrap:"wrap it in butcher paper or foil", done:95, cue:"It should probe soft like a brisket."}]},
{key:"picanha", group:"Beef", name:"Rump cap (picanha)", safe:"whole", wood:"Oak or cherry",
  prep:"Score the fat cap. Salt it well.", methods:[
  {id:"sear", name:"Reverse sear", blurb:"Smoke first, then crisp the fat.", pit:121, time:[1.2,2], sear:47, rest:.25, done:54, cue:MR(54)+" Sear the fat side first."},
  {id:"roast", name:"Straight roast", blurb:"Hotter and quicker, no searing.", pit:150, time:[.9,1.4], rest:.25, done:54, cue:MR(54)}]},
{key:"rib-roast", group:"Beef", name:"Rib roast", safe:"whole", wood:"Oak or cherry", kg:2.5,
  prep:"Salt it the night before if you can.", methods:[
  {id:"sear", name:"Reverse sear", blurb:"Pink edge to edge, with a crust.", pit:107, perKg:[1,1.5], sear:48, rest:.4, done:55, cue:MR(55)},
  {id:"roast", name:"Straight roast", blurb:"Quicker. More like the oven, with smoke.", pit:163, perKg:[.6,.9], rest:.4, done:55, cue:MR(55)}]},
/* ---------- PORK ---------- */
{key:"pork-butt", group:"Pork", name:"Pulled pork (shoulder)", safe:"whole", wood:"Apple, cherry or hickory", kg:2.5,
  prep:"Trim the loose fat. Cover in pork rub and leave it an hour to stick.", methods:[
  {id:"low", name:"Low and slow, wrapped", blurb:"Juicy and hard to stuff up.", pit:121, late:135, perKg:[2.1,2.9], base:.5, rest:1, wrapAt:74, wrap:"wrap it in foil, or put it in a tray and cover it", done:95, cue:"The bone should slide out clean.", restNote:"Leave it wrapped, then pull it into the juices."},
  {id:"nowrap", name:"Low and slow, no wrap", blurb:"Most bark, takes longest.", pit:121, perKg:[2.7,3.6], base:1, rest:1, done:95, cue:"The bone should slide out clean. It can sit at one temp for hours. That's normal."},
  {id:"hot", name:"Hot and fast", blurb:"Done in an afternoon.", pit:150, perKg:[1.4,2], base:.5, rest:1, wrapAt:71, wrap:"wrap it in foil with a splash of apple juice", done:93, cue:"Every part should probe like butter.", restNote:"Leave it wrapped, then pull it into the juices."}]},
{key:"st-louis", group:"Pork", name:"St Louis ribs", safe:"whole", wood:"Cherry or hickory",
  prep:"Pull the membrane off the back. Season with a pork rub.", methods:[
  {id:"quick", name:"3 hour ribs", blurb:"Quick, with a clean bite.", pit:120, time:[2.75,3.25], rest:.2, wrapAfter:1, wrap:"wrap them in foil, meat side down, with brown sugar, honey and butter for 90 minutes. Then flip them, open the foil and give them 10 minutes", done:93, cue:"A toothpick should slide in easy, but they shouldn't fall apart."},
  {id:"321", name:"3-2-1", blurb:"Fall off the bone.", pit:107, time:[5.5,6.5], rest:.2, wrapAfter:3, wrap:"wrap them in foil with a splash of apple juice for 2 hours. Then unwrap, sauce them and give them the last hour", done:93, cue:"Very soft. Pull them early if they're starting to fall apart."},
  {id:"nowrap", name:"No wrap", blurb:"Best bark, more chew.", pit:121, time:[5,6.5], rest:.2, done:92, cue:"Pick up one end. The rack should bend and just start to crack."}]},
{key:"baby-back", group:"Pork", name:"Baby back ribs", safe:"whole", wood:"Hickory or apple",
  prep:"Pull the membrane off the back. Season with a sweet pork rub.", methods:[
  {id:"low", name:"Wrapped in foil", blurb:"Tender with a clean bite.", pit:135, time:[3.5,5], rest:.2, wrap:"wrap them in foil once they're a deep red-brown", done:92, cue:"Pick up one end. The rack should bend and just start to crack."},
  {id:"221", name:"2-2-1", blurb:"Fall off the bone.", pit:107, time:[4.5,5.5], rest:.2, wrapAfter:2, wrap:"wrap them in foil with a splash of apple juice for 2 hours. Then unwrap, sauce them and give them the last hour", done:93, cue:"Very soft. For more bite, cut the foil stage to 1 hour."},
  {id:"nowrap", name:"No wrap", blurb:"Best bark, more chew.", pit:121, time:[4,6], rest:.2, done:92, cue:"Pick up one end. The rack should bend and just start to crack."}]},
{key:"spare-ribs", group:"Pork", name:"Spare ribs", safe:"whole", wood:"Hickory or apple",
  prep:"Pull the membrane off the back. Season with pork rub.", methods:[
  {id:"321", name:"3-2-1", blurb:"Fall off the bone.", pit:107, time:[5.5,6.5], rest:.2, wrapAfter:3, wrap:"wrap them in foil with a splash of apple juice for 2 hours. Then unwrap, sauce them and give them the last hour", done:93, cue:"Very soft. Pull them early if they're starting to fall apart."},
  {id:"311", name:"3-1-1", blurb:"Same idea, with more bite.", pit:107, time:[4.75,5.75], rest:.2, wrapAfter:3, wrap:"wrap them in foil for 1 hour. Then unwrap, sauce them and give them the last hour", done:91, cue:"Pick up one end. The rack should bend and just start to crack."},
  {id:"nowrap", name:"No wrap", blurb:"Best bark, more chew.", pit:121, time:[5,7], rest:.2, done:92, cue:"Pick up one end. The rack should bend and just start to crack."}]},
{key:"pork-belly", group:"Pork", name:"Pork belly", safe:"whole", wood:"Cherry or hickory", fits:"Times suit a 1.5 to 2 kg piece.",
  prep:"Take the skin off. Season with pork rub.", methods:[
  {id:"burnt", name:"Burnt ends", blurb:"Sticky cubes.", pit:135, time:[4,5.5], rest:.25, wrapAt:74, wrap:"put the cubes in a tray with BBQ sauce and butter, and cover", done:93, cue:"Soft, but still holding shape. Take the cover off for the last 15 minutes.", prep:"Take the skin off and cut it into 4 cm cubes. Season with pork rub."},
  {id:"slab", name:"Whole slab, no wrap", blurb:"For slicing.", pit:121, time:[4,5.5], rest:.4, done:91, cue:"Soft enough for a probe to slide in, firm enough to slice."}]},
{key:"pork-loin", group:"Pork", name:"Pork loin", safe:"whole", wood:"Apple or cherry", kg:1.5,
  prep:"Season with salt, pepper and garlic.", methods:[
  {id:"low", name:"Low and slow", blurb:"More smoke, stays juicy.", pit:121, perKg:[.8,1.3], rest:.25, done:63, cue:"Take it off as soon as it gets there. It's lean and dries out fast."},
  {id:"roast", name:"Hot roast", blurb:"Quicker, with more colour.", pit:163, perKg:[.6,.9], rest:.25, done:63, cue:"Take it off as soon as it gets there."}]},
{key:"pork-tenderloin", group:"Pork", name:"Pork tenderloin", safe:"whole", wood:"Apple or cherry",
  prep:"Trim the silver skin. Season with a light rub.", methods:[
  {id:"sear", name:"Reverse sear", blurb:"Smoke first, hot sear at the end.", pit:107, time:[.75,1.25], sear:57, rest:.15, done:63, cue:"Don't go much past it. It's very lean."},
  {id:"low", name:"Straight smoke", blurb:"One temp, no searing.", pit:121, time:[.75,1.25], rest:.15, done:63, cue:"Take it off as soon as it gets there."}]},
{key:"pork-chops", group:"Pork", name:"Thick pork chops", safe:"whole", wood:"Apple",
  prep:"Salt them an hour ahead.", methods:[
  {id:"sear", name:"Reverse sear", blurb:"Smoke first, hot sear at the end.", pit:107, time:[.7,1.2], sear:57, rest:.15, done:63, cue:"Don't go much past it."},
  {id:"low", name:"Straight smoke", blurb:"One temp, no searing.", pit:135, time:[.7,1.1], rest:.15, done:63, cue:"Take them off as soon as they get there."}]},
{key:"pork-steak", group:"Pork", name:"Pork shoulder steaks", safe:"whole", wood:"Hickory",
  prep:"Season with pork rub.", methods:[
  {id:"nowrap", name:"No wrap", blurb:"Smoky with a bit of chew.", pit:135, time:[2.5,4], rest:.25, done:88, cue:"Cook past 63°C until they go tender. Glaze at the end."},
  {id:"braise", name:"Smoke, then braise", blurb:"Soft and saucy.", pit:135, time:[2.5,3.5], rest:.25, wrapAt:71, wrap:"put them in a tray with BBQ sauce and a splash of apple juice, and cover", done:90, cue:"A fork should go through easily."}]},
{key:"fresh-ham", group:"Pork", name:"Pork leg roast", safe:"whole", wood:"Apple or hickory", kg:3,
  prep:"Score the fat. Season well with salt.", methods:[
  {id:"low", name:"Low and slow", blurb:"More smoke. The skin won't crackle.", pit:121, perKg:[.8,1.3], rest:.4, done:71, cue:"This one's for slicing, not pulling."},
  {id:"roast", name:"Hot roast", blurb:"Better skin, less smoke.", pit:163, perKg:[.7,1], rest:.4, done:71, cue:"This one's for slicing, not pulling."}]},
{key:"cooked-ham", group:"Pork", name:"Ham (already cooked)", safe:"cooked", wood:"Cherry or oak", kg:5.5,
  prep:"Get a bone-in ham that isn't sliced. Peel the rind off and keep the fat on. Score the fat in a diamond pattern. Mix a glaze of maple syrup, BBQ sauce, hot honey, black cherry jam and brown sugar. There's honey in it, so it's not for babies under 1.", methods:[
  {id:"pulled", name:"Pulled, with pineapple", blurb:"Sticky glaze, then cooked until it falls apart.", pit:135, perKg:[.55,.8], base:3, rest:.25, flex:true, onNote:"Sit the ham on a rack in a deep foil tray, so you catch the drips for later. Brush it with glaze.",
    mid:{after:.5, t:"Keep glazing", d:"Brush on more glaze every 30 minutes until it's dark and sticky."},
    wrapAfter:2.5, wrapT:"Cover it", wrap:"lift the rack out and sit the ham in its drippings. Pour a cup of hot pineapple juice into the bottom of the tray, not over the glaze. Cover it tight with foil",
    done:93, cue:"The probe should slide to the bottom with no push.", restNote:"Crack the foil open while it rests. Pull the bone out, shred it and mix it through the juices. Taste the juice first, because it can be salty."},
  {id:"glazed", name:"Glazed, for slicing", blurb:"The Christmas classic. Warm, with a sticky outside.", pit:121, perKg:[.55,.75], rest:.4,
    done:60, cue:"Brush on glaze every 20 minutes for the last hour. You're only warming it through, so don't take it much further."}]},
/* ---------- LAMB ---------- */
{key:"lamb-shoulder", group:"Lamb", name:"Pulled lamb shoulder", safe:"whole", wood:"Oak or cherry", kg:2,
  prep:"Season with salt, pepper, garlic and rosemary.", methods:[
  {id:"low", name:"Low and slow, wrapped", blurb:"Juicy and hard to stuff up.", pit:121, perKg:[2.5,3.5], base:1, rest:1, wrapAt:74, wrap:"wrap it tight in foil", done:93, cue:"The bone should wiggle loose."},
  {id:"nowrap", name:"Low and slow, no wrap", blurb:"Most bark, takes longest.", pit:121, perKg:[3.25,4], base:1, rest:1, done:93, cue:"The bone should wiggle loose."},
  {id:"hot", name:"Hot and fast", blurb:"Done in an afternoon.", pit:150, perKg:[1.75,2.5], base:.5, rest:.75, wrapAt:74, wrap:"put it in a tray with a splash of stock and cover", done:93, cue:"The bone should wiggle loose."}]},
{key:"lamb-leg", group:"Lamb", name:"Lamb leg", safe:"whole", wood:"Oak or cherry", kg:2.5,
  prep:"Season with salt, pepper, garlic and rosemary.", methods:[
  {id:"sear", name:"Reverse sear", blurb:"Pink inside, good crust.", pit:121, perKg:[.8,1.3], sear:50, rest:.3, done:57, cue:MR(57)},
  {id:"roast", name:"Straight roast", blurb:"Quicker, no searing.", pit:163, perKg:[.6,.9], rest:.3, done:57, cue:MR(57)},
  {id:"pulled", name:"Pulled", blurb:"Cooked right through until it falls apart.", pit:135, perKg:[2,2.8], base:1, rest:1, wrapAt:74, wrap:"put it in a tray with a splash of stock and cover", done:93, cue:"The bone should wiggle loose."}]},
{key:"lamb-ribs", group:"Lamb", name:"Lamb ribs", safe:"whole", wood:"Oak or cherry",
  prep:"Trim the thick fat. Season with salt, pepper and cumin.", methods:[
  {id:"low", name:"Wrapped in foil", blurb:"Soft, with more fat melted out.", pit:135, time:[4,5.5], rest:.25, wrapAt:74, wrap:"wrap them in foil", done:93, cue:"Bendy and tender between the bones."},
  {id:"nowrap", name:"No wrap", blurb:"Crispier outside.", pit:135, time:[3.5,5], rest:.2, done:91, cue:"Bendy and tender between the bones."}]},
{key:"lamb-rack", group:"Lamb", name:"Rack of lamb", safe:"whole", wood:"Cherry",
  prep:"Season with salt, pepper and garlic.", methods:[
  {id:"sear", name:"Reverse sear", blurb:"Pink edge to edge.", pit:107, time:[.7,1.2], sear:48, rest:.2, done:55, cue:MR(55)},
  {id:"roast", name:"Hot roast", blurb:"Quicker, no searing.", pit:177, time:[.4,.75], rest:.2, done:55, cue:MR(55)}]},
/* ---------- POULTRY ---------- */
{key:"whole-chicken", group:"Chicken & poultry", name:"Whole chicken", safe:"poultry", wood:"Apple or cherry", kg:1.8,
  prep:"Pat it dry. Light oil, then season. Salt it the night before for better skin.", methods:[
  {id:"roast", name:"Hot roast", blurb:"Easy, with good skin.", pit:163, perKg:[.7,1], rest:.2, done:74, cue:"Check the breast and the thickest part of the thigh."},
  {id:"flat", name:"Butterflied", blurb:"Quickest, with the crispiest skin.", pit:177, perKg:[.5,.75], rest:.15, done:74, cue:"Check the breast and the thickest part of the thigh.", prep:"Cut out the backbone and press it flat. Pat it dry, light oil, then season."},
  {id:"low", name:"Low and slow", blurb:"Most smoke. The skin goes rubbery.", pit:135, perKg:[1.1,1.6], rest:.2, done:74, cue:"Check the breast and the thickest part of the thigh."}]},
{key:"chicken-thighs", group:"Chicken & poultry", name:"Chicken thighs", safe:"poultry", wood:"Cherry or apple",
  prep:"Pat dry and season.", methods:[
  {id:"roast", name:"Hot smoke", blurb:"One temp, start to finish.", pit:163, time:[1,1.5], rest:.15, done:80, cue:"Safe at 74°C, but thighs eat better at 80 to 85°C."},
  {id:"sear", name:"Smoke, then crisp", blurb:"More smoke, crisp skin.", pit:121, time:[1.25,2], sear:68, rest:.1, done:80, cue:"Start skin side down."}]},
{key:"wings", group:"Chicken & poultry", name:"Chicken wings", safe:"poultry", wood:"Cherry",
  prep:"Pat really dry. A little baking powder in the rub helps them crisp.", methods:[
  {id:"roast", name:"Hot smoke", blurb:"One temp, start to finish.", pit:177, time:[.75,1.2], rest:.05, done:82, cue:"Turn them once. Sauce them at the end."},
  {id:"sear", name:"Smoke, then crisp", blurb:"More smoke, crisp skin.", pit:121, time:[1,1.6], sear:68, rest:.05, done:82, cue:"Sauce them once they're crisp."}]},
{key:"turkey", group:"Chicken & poultry", name:"Whole turkey", safe:"poultry", wood:"Cherry or oak", kg:5,
  prep:"Brine it the day before. Dry the skin well.", methods:[
  {id:"roast", name:"Whole", blurb:"Looks the part on the table.", pit:163, perKg:[.55,.8], rest:.4, done:74, cue:"Check the breast and the thickest part of the thigh."},
  {id:"flat", name:"Butterflied", blurb:"Quicker and cooks more evenly.", pit:163, perKg:[.4,.6], rest:.4, done:74, cue:"Check the breast and the thickest part of the thigh.", prep:"Brine it the day before. Cut out the backbone, press it flat and dry the skin well."}]},
{key:"turkey-breast", group:"Chicken & poultry", name:"Turkey breast", safe:"poultry", wood:"Cherry", kg:2,
  prep:"Season with salt and pepper.", methods:[
  {id:"low", name:"Wrapped with butter", blurb:"Juiciest.", pit:135, perKg:[.8,1.2], base:.5, rest:.25, wrapAt:65, wrap:"wrap it in foil with butter", done:74, cue:"Take it off as soon as it gets there."},
  {id:"nowrap", name:"No wrap", blurb:"More smoke and colour.", pit:135, perKg:[.9,1.4], base:.5, rest:.25, done:74, cue:"Take it off as soon as it gets there."}]},
{key:"duck", group:"Chicken & poultry", name:"Whole duck", safe:"poultry", wood:"Cherry", kg:2,
  prep:"Score the skin, not the meat. Dry it well and salt it.", methods:[
  {id:"roast", name:"Whole", blurb:"Slower, so more fat melts out.", pit:163, perKg:[.8,1.2], rest:.2, done:74, cue:"Check the breast and the thickest part of the thigh."},
  {id:"flat", name:"Butterflied", blurb:"Quicker, with crisper skin.", pit:177, perKg:[.6,.9], rest:.2, done:74, cue:"Check the breast and the thickest part of the thigh.", prep:"Cut out the backbone and press it flat. Score the skin, dry it well and salt it."}]},
/* ---------- FISH ---------- */
{key:"salmon", group:"Fish", name:"Side of salmon", safe:"fish", wood:"Apple or cherry",
  prep:"Salt and brown sugar for an hour. Rinse, then dry in the fridge until it feels tacky.", methods:[
  {id:"low", name:"Low and slow", blurb:"Silky and smoky.", pit:107, time:[.6,1.5], rest:.1, done:63, cue:"It should flake easily."},
  {id:"hot", name:"Hot and fast", blurb:"Quick dinner. Less smoke.", pit:163, time:[.3,.6], rest:.05, done:63, cue:"It should flake easily."}]},
{key:"trout", group:"Fish", name:"Whole trout", safe:"fish", wood:"Apple",
  prep:"Salt inside and out. Pat dry.", methods:[
  {id:"low", name:"Low and slow", blurb:"More smoke.", pit:107, time:[.7,1.4], rest:.1, done:63, cue:"It should flake easily."},
  {id:"hot", name:"Hot and fast", blurb:"Quick dinner. Less smoke.", pit:163, time:[.35,.65], rest:.05, done:63, cue:"It should flake easily."}]},
/* ---------- SNAGS & MINCE ---------- */
{key:"sausage", group:"Snags & mince", name:"Sausages", safe:"mince", wood:"Oak",
  prep:"Nothing to do. Don't prick them.", methods:[
  {id:"low", name:"Low and slow", blurb:"Juicy, no split skins.", pit:121, time:[1.2,2], rest:.1, done:71, cue:"Keep the heat gentle or the skins split."},
  {id:"sear", name:"Smoke, then sear", blurb:"Adds some colour and snap.", pit:107, time:[1,1.75], sear:62, rest:.05, done:71, cue:"Keep them moving so the skins don't split."}]},
{key:"meatloaf", group:"Snags & mince", name:"Meatloaf", safe:"mince", wood:"Oak or cherry",
  prep:"Shape it on a tray or mesh so smoke gets all around.", methods:[
  {id:"low", name:"Low and slow", blurb:"More smoke.", pit:121, time:[2.5,4], rest:.2, done:71, cue:"Glaze it for the last 20 minutes."},
  {id:"hot", name:"Hot roast", blurb:"Weeknight quick.", pit:163, time:[1.25,2], rest:.2, done:71, cue:"Glaze it for the last 15 minutes."}]},
/* ---------- GAME ---------- */
{key:"venison", group:"Game", name:"Venison roast", safe:"whole", wood:"Oak or cherry", kg:1.5,
  prep:"Light oil, then salt and pepper.", methods:[
  {id:"low", name:"Straight smoke", blurb:"One temp, no searing.", pit:107, perKg:[.8,1.2], rest:.2, done:63, cue:"Very lean. Take it off as soon as it gets there."},
  {id:"sear", name:"Reverse sear", blurb:"Smoke first, then a crust.", pit:107, perKg:[.8,1.2], sear:54, rest:.2, done:63, cue:"Very lean, so don't go past it."}]},
{key:"goat-shoulder", group:"Game", name:"Pulled goat shoulder", safe:"whole", wood:"Oak or hickory", kg:2,
  prep:"Season with salt, pepper, garlic and cumin.", methods:[
  {id:"braise", name:"Smoke, then braise", blurb:"Best for goat. It's lean and needs the moisture.", pit:135, perKg:[2.25,3], base:1, rest:.75, wrapAt:74, wrap:"put it in a tray with stock and cover", done:95, cue:"It should pull apart easily."},
  {id:"low", name:"Low and slow, wrapped", blurb:"More bark.", pit:121, perKg:[2.5,3.5], base:1, rest:1, wrapAt:74, wrap:"wrap it tight in foil with a bit of butter", done:95, cue:"It should pull apart easily."}]},
{key:"kangaroo", group:"Game", name:"Kangaroo loin", safe:"whole", wood:"Cherry",
  prep:"Light oil, then salt and pepper.", methods:[
  {id:"sear", name:"Reverse sear", blurb:"Quick smoke, quick sear.", pit:107, time:[.5,1], sear:54, rest:.2, done:63, cue:"Very lean, so don't go past it."},
  {id:"hot", name:"Hot roast", blurb:"Quickest.", pit:163, time:[.35,.65], rest:.2, done:63, cue:"Very lean. Take it off as soon as it gets there."}]}
];
