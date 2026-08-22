const C = x => Math.round((x-32)*5/9);
const F = x => Math.round(x*9/5+32);
const src = {
  nsw:"https://www.foodauthority.nsw.gov.au/consumer/food-at-home/cooking-temperatures",
  fsanz:"https://www.foodstandards.gov.au/sites/default/files/2023-10/temperature%20of%20food_Final.pdf",
  franklin:"https://www.pbs.org/show/bbq-franklin/",
  meatBrisket:"https://www.meatchurch.com/blogs/recipes/brisket",
  meatBeefRibs:"https://www.meatchurch.com/blogs/recipes/beef-ribs",
  meatBackRibs:"https://www.meatchurch.com/blogs/recipes/beef-back-ribs",
  meatBaby:"https://www.meatchurch.com/blogs/recipes/baby-back-ribs",
  meatStLouis:"https://www.meatchurch.com/blogs/recipes/ribs",
  meatPork:"https://www.meatchurch.com/blogs/recipes/pulled-pork",
  meatNoWrap:"https://www.meatchurch.com/blogs/recipes/no-wrap-pork-butt-pulled-pork",
  meatWholeHog:"https://www.meatchurch.com/blogs/recipes/pork-butt-cooked-like-whole-hog",
  madBrisket:"https://www.youtube.com/watch?v=SGDKPuz1hx8",
  madPork:"https://www.youtube.com/watch?v=hh8UQcaREBY",
  chudBrisket:"https://www.chudsbbq.com/pages/recipe/texas-brisket-secrets",
  chudDirect:"https://www.chudsbbq.com/pages/recipe/direct-heat-bbq-brisket",
  smokingDadBrisket:"https://www.smokingdadbbq.com/top5/brisket-101",
  smokingDadRibs:"https://www.smokingdadbbq.com/top5/ribs-101",
  leroyCheeks:"https://www.youtube.com/watch?v=7HYObiYG_XE",
  leroyAbout:"https://leroyandlewisbbq.com/about-us/",
  goldeesRibs:"https://www.meatchurch.com/blogs/recipes/beef-ribs-with-goldees-barbecue",
  bigDon:"https://www.beefcentral.com/news/champions-of-beef-how-big-dons-became-an-australian-barbecue-phenomenon/",
  bigDonRare:"https://raremediummag.com/issue/26-perth/",
  schueySmallBrisket:"https://www.youtube.com/watch?v=HnY1a5CimK8",
  schueyPulledPork:"https://www.youtube.com/watch?v=ZVhPjHpJ1kA",
  schueyStLouis:"https://bushcooking.com/recipes/smoked-st-louis-pork-ribs/",
  schueyBeefRibs:"https://www.youtube.com/watch?v=ifI8ZfZl0qM",
  campChefFAQ:"https://campchef.com.au/frequently-asked-questions/"
};

const safety = {
  beef:{floorC:63,note:"Whole-muscle beef: 63°C with 3-minute rest is the NSW medium-rare safety baseline."},
  pork:{floorC:63,note:"Whole-muscle pork safety floor shown as 63°C + rest; pulled-pork cuts finish far hotter for tenderness."},
  lamb:{floorC:63,note:"Whole-muscle lamb: 63°C with a 3-minute rest."},
  poultry:{floorC:74,note:"Poultry must reach at least 74°C in the thickest safe measurement point."},
  seafood:{floorC:63,note:"Fish: NSW Food Authority lists 63°C."},
  sausage:{floorC:71,note:"Minced meat and sausages: at least 71°C."},
  game:{floorC:63,note:"Treat intact game roasts as whole muscle unless minced/injected; use a thermometer."}
};

const standard = (o={}) => Object.assign({
  sourceType:"Smoke Lab Standard", creator:"Bull's Smoke Lab", source:src.nsw,
  pitC:121, wood:"Oak / hickory", wrap:"No wrap", wrapC:null,
  finishC:96, finishCue:"Probe tender; temperature is a guide, not the final test.",
  prep:"Trim hard exterior fat and dry the surface. Season evenly.",
  seasoning:"Salt, coarse black pepper and garlic as a neutral starting point.",
  spritz:"Only if the surface is drying before the bark sets.",
  restH:1, estimate:{type:"perKg",min:1.4,max:2.1},
  steps:["Prepare and season","Stabilise a clean-burning fire","Smoke until bark/colour is where you want it","Finish to the cut-specific tenderness cue","Rest before slicing or pulling"],
  desc:"Practical baseline profile designed for repeatability. Adjust by feel, bark and tenderness."
},o);

const prof = (name, creator, source, o={}) => Object.assign(standard(),{name,creator,source,sourceType:"Pitmaster source"},o);

const meats = [
{protein:"Beef", key:"brisket", name:"Whole packer brisket", safety:"beef", methods:[
  prof("Big Don's staged brisket — pellet translation","Big Don's Smoked Meats / Donovan MacDonald",src.bigDon,{sourceType:"Pitmaster source + pellet translation",pitC:113,wood:"Oak-style beef pellet blend",wrap:"Butcher paper once bark is properly set",wrapC:C(175),finishC:96,restH:4,estimate:{type:"fixed",min:12,max:15},seasoning:"Salt and coarse black pepper. Big Don publicly advises keeping brisket rubs simple.",prep:"Use a well-marbled brisket. Trim loose/flappy meat and hard fat for an even shape.",spritz:"Only address drying edges once bark has begun to set.",finishCue:"Start probing the flat in the mid-90s °C and pull when it probes with almost no resistance.",desc:"Big Don's published backyard temperature progression translated to pellet heat. His commercial long hold is shortened here unless you have a verified safe hot-hold setup.",pelletStages:[{name:"Smoke / bark",tempC:113,detail:"Run about 110–115°C. Big Don's published backyard advice keeps this opening stage roughly 9–10 hours on a full brisket."},{name:"Wrap / render",tempC:134,detail:"Once bark is set and you wrap, step to roughly 132–135°C."},{name:"Finish if needed",tempC:149,detail:"Late in the cook, the upper end of Big Don's published pit range is about 149°C / 300°F."}],management:["On a pellet smoker, fat-cap down is the safest default because the main radiant heat is below.","If the thick/fatty end is taking too much heat or colour, slide foil UNDER that section only rather than wrapping the whole brisket.","Do not chase a wrap temperature. Bark has to be set first.","A long controlled hold is part of great brisket. Only attempt an extended hold with equipment that reliably keeps the meat safely hot."]}),
  prof("Traditional Texas — 225°F","Meat Church / Matt Pittman",src.meatBrisket,{pitC:107,wood:"Post oak; hickory/mesquite/pecan also suggested",wrap:"Butcher paper after bark is set",wrapC:C(175),finishC:C(203),restH:1,estimate:{type:"perKg",min:1.8,max:2.6},seasoning:"Texas-style beef rub or equal parts salt and coarse black pepper.",prep:"Trim hard fat; leave about 6 mm fat cap. Season and let it adhere.",spritz:"Optional water or cider vinegar only if it looks dry.",finishCue:"Probe the thick flat. Pull when the probe slides in with almost no resistance; around 95°C is only a guide.",steps:["Trim and season","Smoke fat-side up with point toward the fire","Leave it alone while bark develops","At ≥79°C AND set bark, wrap in unwaxed butcher paper","Cook until the thick flat is probe tender","Rest wrapped about 1 hour or hot-hold safely"]}),
  prof("Science-led butcher-paper brisket","Mad Scientist BBQ / Jeremy Yoder",src.madBrisket,{pitC:121,wood:"Clean hardwood smoke; oak is a strong default",wrap:"Butcher paper after rendered bark",wrapC:C(170),finishC:C(203),restH:2,estimate:{type:"perKg",min:1.6,max:2.4},seasoning:"Simple Texas beef seasoning; prioritise even coverage and rendered fat.",prep:"Aerodynamic trim; remove hard fat and thin edges that will burn.",spritz:"Use sparingly; do not wash bark off.",finishCue:"Judge the flat by probe tenderness, then rest long enough for carryover heat to settle.",steps:["Trim for even cooking","Build a clean fire and establish smoke","Render fat and build dark bark","Wrap in butcher paper once bark and fat are ready","Finish on tenderness, not a magic number","Vent briefly, then rest/hold before slicing"]}),
  prof("Texas Pitmaster Secrets","Chuds BBQ / Bradley Robinson",src.chudBrisket,{pitC:121,wood:"Post oak",wrap:"Butcher paper; optional tallow",wrapC:C(175),finishC:C(203),restH:2,estimate:{type:"fixed",min:12,max:16},seasoning:"Pepper-forward Texas rub with salt and seasoned salt; light mustard/hot-sauce slather in the sourced version.",prep:"Clean trim; shape for even airflow and rendering.",spritz:"Water + cider vinegar when needed.",finishCue:"Probe tender after the wrap. Rest is treated as part of the cook.",steps:["Trim and season","Run around 121°C for the opening stage","Protect the flat from harsh radiant heat","Develop bark before wrapping","Finish until the flat probes tender","Rest/hold before slicing"]}),
  prof("Kamado Brisket 101","Smoking Dad BBQ / James",src.smokingDadBrisket,{pitC:121,wood:"Charcoal + hardwood chunks",wrap:"Foil boat",wrapC:C(170),finishC:C(203),restH:3,estimate:{type:"perKg",min:1.4,max:2.2},seasoning:"Overnight dry brine; pepper-forward Texas-style seasoning.",prep:"Dry brine overnight; optional tallow injection into the flat.",spritz:"Minimal. Protect bark and manage the kamado environment instead.",finishCue:"Probe tenderness plus good render; foil boat preserves bark while shielding the underside.",steps:["Dry brine overnight","Set up kamado for indirect heat and clean smoke","Smoke until bark and fat are well rendered","Move to a foil boat","Finish probe tender","Vent and hold/rest before slicing"]}),
  prof("Franklin-style Central Texas","Aaron Franklin / PBS",src.franklin,{pitC:121,wood:"Post oak",wrap:"Butcher paper when colour/bark is right",wrapC:C(165),finishC:C(203),restH:1.5,estimate:{type:"perKg",min:1.6,max:2.5},seasoning:"Simple salt-and-pepper Central Texas approach.",prep:"Trim for even thickness and airflow; keep a sensible fat cap.",spritz:"Optional; focus on fire quality and bark.",finishCue:"Use feel, pliability and probe tenderness; then rest before slicing.",steps:["Trim and season simply","Maintain clean wood fire","Smoke through bark formation and the stall","Wrap when bark/colour is right","Cook until fully tender","Rest before slicing across the grain"]})
]},
{protein:"Beef", key:"brisket-flat", name:"Brisket flat", safety:"beef", methods:[
  prof("Schuey's small brisket — hot & fast","Schueys BBQ / Dean Schumann",src.schueySmallBrisket,{sourceType:"Pitmaster source + pellet translation",pitC:150,wood:"Oak / hickory pellet blend",wrap:"Protect the lean flat once colour is right; Schuey's ingredient list includes butter and warm beef stock",wrapC:null,finishC:96,restH:1,estimate:{type:"fixed",min:4.5,max:5.5},seasoning:"Use a beef rub you trust; the method is designed around a small lean supermarket brisket.",prep:"Designed around a roughly 1.9 kg small brisket/flat.",spritz:"Avoid unnecessary lid opening on this short cook.",finishCue:"Schuey lists 96°C as the internal guide but explicitly says probe tenderness decides.",desc:"Schuey's five-hour, 150°C small-brisket method translated from Weber to pellet heat.",pelletStages:[{name:"Opening smoke",tempC:120,detail:"Pellet adaptation: give it 45–60 minutes around 115–120°C first if you want more smoke."},{name:"Main cook",tempC:150,detail:"Run Schuey's stated 150°C cook temperature."},{name:"Finish",tempC:150,detail:"Cook to probe tenderness around the 96°C marker; vent about 15 minutes, then hold around 1 hour."}],management:["Small flats dry out fast. Protect once colour is right.","If one edge darkens early, foil-shield that edge from underneath.","Do not keep cooking just to hit 96°C if it is already probe tender."]}),
  standard({name:"Lean flat — protected cook",pitC:121,wood:"Oak / pecan",wrap:"Early butcher paper or foil once bark sets",wrapC:C(165),finishC:C(200),restH:1.5,estimate:{type:"perKg",min:1.6,max:2.3},desc:"A flat dries faster than a whole packer, so protect it sooner and pull as soon as tenderness arrives.",finishCue:"Probe tender without waiting for the number to climb. Do not overcook a lean flat."})
]},
{protein:"Beef", key:"beef-plate-ribs", name:"Beef plate ribs / dino ribs", safety:"beef", methods:[
  prof("Texas beef ribs — maximum bark","Meat Church / Matt Pittman",src.meatBeefRibs,{pitC:121,wood:"Post oak / oak / mesquite",wrap:"Optional butcher paper",wrapC:C(170),finishC:C(208),restH:.75,estimate:{type:"fixed",min:8,max:10},seasoning:"Heavy beef rub or salt/pepper-forward seasoning.",prep:"Remove hard fat and silver skin. Membrane can stay.",spritz:"Water, cider vinegar or beef broth every couple of hours only as needed.",finishCue:"Jiggly and probe tender between bones; Meat Church notes beef ribs often finish hotter than brisket.",steps:["Trim hard fat/silver skin","Season heavily","Smoke meat-side up","Optionally wrap around 77°C after bark forms","Cook until jiggly and probe tender","Rest 30–45 minutes"]}),
  prof("Goldee's / Jirby beef ribs","Jonny White (Goldee's) via Meat Church",src.goldeesRibs,{pitC:121,wood:"Post oak",wrap:"Butcher paper late in the cook",wrapC:C(175),finishC:C(205),restH:1,estimate:{type:"fixed",min:7,max:10},seasoning:"Pepper-forward Texas beef seasoning.",prep:"Trim hard exterior fat and silver skin; preserve a clean meat surface for bark.",spritz:"Use only as needed once the bark is established.",finishCue:"Cook until deeply rendered and probe tender between the bones; rest before slicing.",steps:["Trim and season","Smoke over clean post-oak fire","Build dark bark and render the surface fat","Wrap late only after bark is ready","Finish to probe tenderness","Rest before slicing"]}),
  prof("Schuey's hot & fast beef ribs","Schueys BBQ / Dean Schumann",src.schueyBeefRibs,{sourceType:"Pitmaster source + pellet translation",pitC:150,wood:"Oak / hickory pellet blend",wrap:"No fixed wrap point — protect only if colour or schedule demands it",finishC:96,restH:.5,estimate:{type:"fixed",min:3.5,max:4.5},seasoning:"Salt, coarse black pepper and granulated garlic.",prep:"Trim hard surface fat and silver skin that will not render.",spritz:"Only if edges dry.",finishCue:"The source demonstrates a roughly four-hour hot-and-fast beef-rib cook. Finish by probe tenderness between the bones.",desc:"The four-hour hot-and-fast approach is directly sourced; 150°C is Smoke Lab's pellet translation because the accessible source description does not publish Schuey's exact kettle pit temperature.",pelletStages:[{name:"Opening smoke",tempC:135,detail:"Pellet adaptation: start 60–90 minutes a little lower for smoke."},{name:"Hot & fast",tempC:150,detail:"Step up and keep the cook moving."},{name:"Finish",tempC:150,detail:"Stay hot until probe tender between the bones."}],management:["Do not wrap automatically; beef ribs can build excellent bark unwrapped.","Shield the underside if the diffuser is hammering one spot.","Treat four hours as a target window, not a doneness test."]}),
  standard({name:"No-wrap bark bomb",pitC:135,wood:"Oak / hickory",wrap:"No wrap",finishC:C(208),restH:1,estimate:{type:"fixed",min:6.5,max:9},desc:"Hotter, no-wrap profile for a thick bark. Spritz only if edges start drying."})
]},
{protein:"Beef", key:"beef-back-ribs", name:"Beef back ribs", safety:"beef", methods:[
  prof("Wrapped beef back ribs","Meat Church / Matt Pittman",src.meatBackRibs,{pitC:C(250),wood:"Post oak / hickory / mesquite",wrap:"Heavy foil",wrapC:C(170),finishC:C(202),restH:.25,estimate:{type:"fixed",min:4,max:5},seasoning:"Moderate beef-friendly BBQ rub.",prep:"Trim hard fat; Meat Church leaves the membrane to help hold the rack together.",spritz:"One light cider-vinegar spritz around 2 hours if dry.",finishCue:"Tender between the bones just over 93°C; sauce and tack briefly if wanted.",steps:["Trim and season","Smoke meat-side up","At ~77°C wrap in foil","Cook until tender","Open, sauce and tack 10 minutes","Cool briefly before slicing"]})
]},
{protein:"Beef", key:"chuck", name:"Chuck roast", safety:"beef", methods:[
  standard({name:"Poor man's brisket",pitC:121,wood:"Oak / hickory",wrap:"Butcher paper or foil after bark sets",wrapC:C(165),finishC:C(203),restH:1.5,estimate:{type:"perKg",min:2,max:3},finishCue:"Probe tender throughout. Chuck can have several seams, so test multiple spots."})
]},
{protein:"Beef", key:"beef-cheeks", name:"Beef cheeks", safety:"beef", methods:[
  prof("LeRoy & Lewis smoked-confit cheeks","Evan LeRoy / LeRoy and Lewis",src.leroyCheeks,{pitC:121,wood:"Post oak / oak",wrap:"Tallow confit after smoke stage",wrapC:C(170),finishC:C(203),restH:1,estimate:{type:"fixed",min:6,max:9},seasoning:"Simple salt-and-pepper beef seasoning.",prep:"Trim tough exterior membrane while keeping the main cheek muscle intact.",spritz:"Not central to this method; focus on bark before the confit stage.",finishCue:"After the smoke stage, confit/braise in beef tallow until the cheeks are extremely tender and gelatinous.",steps:["Trim and season","Smoke until a firm bark develops","Move to a covered tallow confit","Cook gently until completely tender","Drain/rest before slicing","Use trimmings separately for barbacoa if desired"]}),
  standard({name:"Smoke + covered braise",pitC:135,wood:"Oak / mesquite",wrap:"Covered pan after bark",wrapC:C(170),finishC:C(205),restH:.5,estimate:{type:"fixed",min:5,max:7},finishCue:"Very soft and gelatinous; a probe should slide through the centre easily.",steps:["Trim heavy membrane","Season heavily","Smoke until deep bark","Pan with a small amount of beef stock/tallow and cover","Braise until fully tender","Rest, then slice or pull"]})
]},
{protein:"Beef", key:"tri-tip", name:"Tri-tip", safety:"beef", methods:[
  standard({name:"Reverse-seared tri-tip",pitC:107,wood:"Oak / pecan",wrap:"No wrap",finishC:54,restH:.25,estimate:{type:"perKg",min:.8,max:1.4},finishCue:"Pull from smoke around 46–49°C, sear hard, then finish around 54–57°C depending on preference. Slice across BOTH grain directions.",steps:["Season","Smoke gently to ~47°C","Rest briefly while grill gets ripping hot","Sear all sides","Rest 10–15 minutes","Slice correctly across changing grain"]})
]},
{protein:"Beef", key:"picanha", name:"Picanha / rump cap", safety:"beef", methods:[
  standard({name:"Smoke + sear picanha",pitC:121,wood:"Oak / cherry",wrap:"No wrap",finishC:54,restH:.25,estimate:{type:"fixed",min:1.2,max:2},finishCue:"Smoke to high-40s °C, sear fat cap and meat, finish mid-50s for medium-rare."})
]},
{protein:"Beef", key:"rib-roast", name:"Standing rib roast", safety:"beef", methods:[
  standard({name:"Smoked reverse-sear rib roast",pitC:107,wood:"Oak / cherry",wrap:"No wrap",finishC:55,restH:.4,estimate:{type:"perKg",min:.8,max:1.3},finishCue:"Pull several degrees below target, rest, then sear. Final temperature depends on preferred doneness."})
]},
{protein:"Beef", key:"short-ribs", name:"Individual beef short ribs", safety:"beef", methods:[
  standard({name:"Sticky short ribs",pitC:135,wood:"Oak / pecan",wrap:"Covered pan",wrapC:C(170),finishC:C(203),restH:.4,estimate:{type:"fixed",min:4,max:6},finishCue:"Tender with rendered connective tissue; glaze uncovered at the end."})
]},
{protein:"Pork", key:"pork-butt", name:"Pork shoulder / Boston butt", safety:"pork", methods:[
  prof("Schuey's pulled pork collar","Schueys BBQ / Dean Schumann",src.schueyPulledPork,{sourceType:"Pitmaster source + pellet translation",pitC:150,wood:"Apple / cherry / hickory pellet blend",wrap:"Foil with apple and pineapple juice at 71°C",wrapC:71,finishC:90,restH:1,estimate:{type:"perKg",min:1.2,max:1.8},seasoning:"Apply a generous pork rub and pat it in; leave about an hour to tack.",prep:"Trim excess fat from the collar/shoulder.",spritz:"No scheduled spritz in the sourced method.",finishCue:"Schuey starts checking around 90°C; the whole collar should probe like butter.",desc:"Schuey's Weber Smokey Mountain pulled-pork method transferred by temperature and tenderness cue to a pellet smoker.",pelletStages:[{name:"Smoke",tempC:150,detail:"Run Schuey's stated 150°C pit temperature."},{name:"Wrap",tempC:150,detail:"At 71°C internal, foil with apple and pineapple juice."},{name:"Finish",tempC:150,detail:"Start checking around 90°C and keep going until every section probes like butter."}],management:["Save the foil juices and mix some back through the pulled meat.","If it finishes early, pork shoulder holds extremely well when kept safely hot.","If colour gets too dark early, shield or wrap based on appearance rather than waiting blindly for 71°C."]}),
  prof("Sweet wrapped pulled pork","Meat Church / Matt Pittman",src.meatPork,{pitC:C(275),wood:"Hickory / pecan",wrap:"Foil-covered pan",wrapC:C(165),finishC:C(205),restH:.75,estimate:{type:"perKg",min:1.5,max:2.1},seasoning:"Sweet BBQ rub; mustard binder optional.",prep:"Trim excessive exterior fat; season heavily.",spritz:"Apple juice or cider vinegar hourly once colour begins to develop.",finishCue:"Around 96°C and fully tender; bone should release cleanly.",steps:["Season","Smoke fat-side down","Spritz periodically","At mahogany bark / ~74°C, pan and cover","Cook to ~96°C and probe tender","Rest 30–45 minutes, then pull into juices"]}),
  prof("No-wrap bark method","Meat Church / Matt Pittman",src.meatNoWrap,{pitC:C(250),wood:"Hickory / pecan",wrap:"No wrap",finishC:C(203),restH:1,estimate:{type:"perKg",min:2,max:2.8},spritz:"Minimal; this profile is designed to be hands-off.",finishCue:"Probe tender around 95°C; increase pit temperature later if you need to finish on schedule.",steps:["Season","Smoke low and steady unwrapped","Let bark build without opening constantly","Increase pit temperature late in the cook if required","Finish probe tender","Rest then pull"]}),
  prof("Whole-hog inspired no-wrap","Meat Church / Matt Pittman",src.meatWholeHog,{pitC:C(250),wood:"Pecan / cherry",wrap:"No wrap",finishC:C(203),restH:.75,estimate:{type:"fixed",min:11,max:13},seasoning:"Salt-forward minimalist seasoning.",prep:"Score fat in a diamond pattern; season and let adhere.",spritz:"None in the sourced method.",finishCue:"Probe tender around 95°C.",steps:["Score and salt","Smoke untouched around 121°C","Cook roughly 12 hours as a planning guide","Pull when fully probe tender","Rest","Pull and season/sauce to taste"]}),
  prof("Texas-style pulled pork","Aaron Franklin / PBS",src.franklin,{pitC:135,wood:"Oak",wrap:"Foil or paper after bark",wrapC:C(165),finishC:C(203),restH:1,estimate:{type:"perKg",min:1.4,max:2.0},seasoning:"Pepper-forward Texas seasoning.",finishCue:"Fully rendered and pull-apart tender.",steps:["Trim and season","Build clean smoke","Develop bark","Wrap after colour is set","Finish until tender","Rest, then pull"]})
]},
{protein:"Pork", key:"st-louis", name:"St Louis cut ribs", safety:"pork", methods:[
  prof("Schuey's St Louis ribs — 3 hour","Schueys BBQ / Dean Schumann",src.schueyStLouis,{pitC:120,wood:"Cherry pellet blend",wrap:"Foil meat-side down with brown sugar, honey and butter",wrapC:null,finishC:93,restH:.2,estimate:{type:"fixed",min:2.75,max:3.25},seasoning:"Published rub: sweet paprika, brown sugar, kosher salt, black pepper, mustard, garlic, onion and a little cayenne.",prep:"Trim excess fat and remove the membrane.",spritz:"No scheduled spritz in the published recipe.",finishCue:"Use a toothpick/skewer/probe: little to no resistance, but not so soft the ribs collapse off the bone.",desc:"Dean Schumann's published St Louis rib method is explicitly suitable for any smoker.",pelletStages:[{name:"Smoke",tempC:120,detail:"Smoke at 120°C for 1 hour."},{name:"Wrapped",tempC:120,detail:"Foil meat-side down with brown sugar, honey and butter for about 90 minutes."},{name:"Set",tempC:120,detail:"Turn meat-side up, fold foil into a boat and cook about 10 minutes; rest about 10 minutes."}],management:["This is intentionally much shorter than 3-2-1.","Check tenderness before the clock says three hours; racks vary.","If bark needs more bite, extend the final open/boat stage rather than the wrapped stage."]}),
  prof("Competition-style 275 ribs","Meat Church / Matt Pittman",src.meatStLouis,{pitC:C(275),wood:"Hickory",wrap:"Foil with sweet wrap ingredients",wrapC:null,finishC:C(200),restH:.2,estimate:{type:"fixed",min:4.5,max:6},seasoning:"Layered savoury + sweet rub.",prep:"Remove membrane and season both sides; allow rub to adhere.",spritz:"Apple juice once colour begins to set.",finishCue:"Use bend/twist feel. Competition style should bite cleanly from the bone rather than completely fall off.",steps:["Trim and remove membrane","Season and let tack","Smoke until mahogany bark","Wrap in foil when colour is right","Cook until desired tenderness","Unwrap, sauce and tack"]}),
  prof("Kamado Ribs 101 — hot & fast","Smoking Dad BBQ / James",src.smokingDadRibs,{pitC:149,wood:"Charcoal + hardwood chunks",wrap:"Foil boat",wrapC:null,finishC:C(198),restH:.2,estimate:{type:"fixed",min:2.75,max:3.5},seasoning:"Overnight dry brine with pepper-forward Texas seasoning.",prep:"Dry brine overnight. Set up double-indirect kamado if available.",spritz:"Minimal.",finishCue:"Around 3 hours is the sourced planning target; verify with bend and bone pullback.",steps:["Dry brine overnight","Build clean hot kamado fire","Smoke to set bark","Foil boat to protect underside while keeping top bark exposed","Glaze near the end","Rest briefly"]}),
  prof("Franklin spare-rib style","Aaron Franklin / PBS",src.franklin,{pitC:135,wood:"Post oak",wrap:"Foil after bark/colour",finishC:C(198),restH:.2,estimate:{type:"fixed",min:4,max:5.5},seasoning:"Pepper-led Texas rib seasoning.",finishCue:"Tender but not mushy; use bend and exposed bone as cues."}),
  standard({name:"No-wrap dry ribs",pitC:121,wood:"Hickory / cherry",wrap:"No wrap",finishC:C(198),restH:.2,estimate:{type:"fixed",min:5,max:6.5},finishCue:"Deep bark, flexible rack, clean bite."})
]},
{protein:"Pork", key:"baby-back", name:"Baby back ribs", safety:"pork", methods:[
  prof("Sweet 275 baby backs","Meat Church / Matt Pittman",src.meatBaby,{pitC:C(275),wood:"Hickory",wrap:"Foil after mahogany colour",finishC:C(198),restH:.2,estimate:{type:"fixed",min:3.5,max:5},seasoning:"Sweet/savoury layered rub.",spritz:"Light apple-cider-vinegar spritz once around 90–120 minutes.",finishCue:"Bend and toothpick feel matter more than internal temperature.",steps:["Remove membrane and season","Smoke meat-side up","Spritz once if needed","Wrap when colour is right","Finish to clean-bite tenderness","Sauce/tack if desired"]}),
  prof("Kamado Ribs 101 — hot & fast","Smoking Dad BBQ / James",src.smokingDadRibs,{pitC:149,wood:"Charcoal + hardwood chunks",wrap:"Foil boat",finishC:C(195),restH:.2,estimate:{type:"fixed",min:2.75,max:3.5},seasoning:"Overnight dry brine, pepper-forward seasoning.",finishCue:"Hot-and-fast ~3-hour profile; verify with bend, crack and bone pullback."})
]},
{protein:"Pork", key:"spare-ribs", name:"Full spare ribs", safety:"pork", methods:[
  standard({name:"Classic 3-2-1 style",pitC:107,wood:"Hickory / apple",wrap:"Foil for middle stage",finishC:C(198),restH:.2,estimate:{type:"fixed",min:5.5,max:6.5},finishCue:"This deliberately pushes tenderness toward very soft/fall-off-bone. Shorten the wrapped stage for more bite.",steps:["Smoke unwrapped ~3 hours","Wrap ~2 hours with a little moisture","Unwrap ~1 hour","Sauce late if wanted","Rest briefly"]})
]},
{protein:"Pork", key:"pork-belly", name:"Pork belly", safety:"pork", methods:[
  standard({name:"Pork belly burnt ends",pitC:135,wood:"Cherry / hickory",wrap:"Covered pan after smoke stage",wrapC:C(165),finishC:C(200),restH:.25,estimate:{type:"fixed",min:4,max:5.5},finishCue:"Fat should be soft and rendered but cubes should still hold their shape.",steps:["Cube and season","Smoke until bark forms","Pan with glaze/braising ingredients and cover","Cook until soft","Uncover and tack glaze","Rest briefly"]}),
  standard({name:"Sliced smoked belly",pitC:121,wood:"Apple / cherry",wrap:"No wrap",finishC:C(195),restH:.3,estimate:{type:"perKg",min:1.7,max:2.5},finishCue:"Rendered and tender enough to slice cleanly."})
]},
{protein:"Pork", key:"pork-loin", name:"Pork loin", safety:"pork", methods:[
  standard({name:"Juicy smoked pork loin",pitC:121,wood:"Apple / cherry",wrap:"No wrap",finishC:65,restH:.25,estimate:{type:"perKg",min:.8,max:1.3},finishCue:"Pull at safe doneness before it dries out; carryover matters. This is not a 95°C pulled-pork cut."})
]},
{protein:"Pork", key:"pork-tenderloin", name:"Pork tenderloin", safety:"pork", methods:[
  standard({name:"Quick smoke + sear",pitC:121,wood:"Apple / cherry",wrap:"No wrap",finishC:65,restH:.15,estimate:{type:"fixed",min:.75,max:1.25},finishCue:"Lean cut: pull promptly at your safe target and rest."})
]},
{protein:"Pork", key:"pork-chops", name:"Thick pork chops", safety:"pork", methods:[
  standard({name:"Reverse-seared chop",pitC:107,wood:"Apple / pecan",wrap:"No wrap",finishC:65,restH:.15,estimate:{type:"fixed",min:.7,max:1.2},finishCue:"Smoke to high-50s °C then sear to final doneness; rest."})
]},
{protein:"Pork", key:"pork-steak", name:"Pork steak", safety:"pork", methods:[
  standard({name:"Smoked then glazed pork steak",pitC:135,wood:"Hickory",wrap:"Optional foil braise",finishC:C(190),restH:.25,estimate:{type:"fixed",min:2.5,max:4},finishCue:"For shoulder-cut pork steaks, cook beyond basic safe temp until connective tissue softens."})
]},
{protein:"Pork", key:"fresh-ham", name:"Fresh ham / pork leg", safety:"pork", methods:[
  standard({name:"Smoked fresh ham roast",pitC:121,wood:"Apple / hickory",wrap:"Optional late foil",finishC:71,restH:.4,estimate:{type:"perKg",min:.8,max:1.3},finishCue:"For sliceable fresh ham, target roast-like doneness rather than pulled-pork temperatures."})
]},
{protein:"Lamb", key:"lamb-shoulder", name:"Lamb shoulder", safety:"lamb", methods:[
  standard({name:"Pulled lamb shoulder",pitC:135,wood:"Oak / cherry",wrap:"Foil or covered pan after bark",wrapC:C(165),finishC:C(203),restH:1,estimate:{type:"perKg",min:1.5,max:2.2},seasoning:"Salt, pepper, garlic, rosemary and cumin work well.",finishCue:"Probe tender and easy to pull from the bone."})
]},
{protein:"Lamb", key:"lamb-leg", name:"Lamb leg", safety:"lamb", methods:[
  standard({name:"Smoke + sear lamb leg",pitC:121,wood:"Oak / cherry",wrap:"No wrap",finishC:57,restH:.3,estimate:{type:"perKg",min:.8,max:1.3},finishCue:"For sliceable medium-rare lamb, do not take it to pulled-lamb temperature. Rest before slicing."})
]},
{protein:"Lamb", key:"lamb-ribs", name:"Lamb ribs", safety:"lamb", methods:[
  standard({name:"Sticky lamb ribs",pitC:135,wood:"Oak / cherry",wrap:"Foil after bark",wrapC:C(165),finishC:C(200),restH:.25,estimate:{type:"fixed",min:4,max:5.5},finishCue:"Rendered, flexible and tender between bones."})
]},
{protein:"Lamb", key:"lamb-rack", name:"Lamb rack", safety:"lamb", methods:[
  standard({name:"Smoked rack + sear",pitC:107,wood:"Cherry / oak",wrap:"No wrap",finishC:55,restH:.2,estimate:{type:"fixed",min:.7,max:1.2},finishCue:"Smoke gently, sear to finish, then rest. Preserve rosy interior."})
]},
{protein:"Poultry", key:"whole-chicken", name:"Whole chicken", safety:"poultry", methods:[
  standard({name:"Hot-smoked whole chicken",pitC:163,wood:"Apple / pecan",wrap:"No wrap",finishC:74,restH:.2,estimate:{type:"perKg",min:.7,max:1.0},seasoning:"Dry brine if time allows; light oil and savoury poultry rub.",finishCue:"Breast and deepest safe measurement points must reach at least 74°C. Higher pit heat improves skin.",steps:["Dry brine uncovered if possible","Smoke hot rather than ultra-low","Rotate if cooker has a hot side","Verify 74°C minimum in correct probe locations","Rest 10–15 minutes"]})
]},
{protein:"Poultry", key:"chicken-thighs", name:"Chicken thighs", safety:"poultry", methods:[
  standard({name:"Bite-through smoked thighs",pitC:163,wood:"Cherry / apple",wrap:"No wrap",finishC:80,restH:.15,estimate:{type:"fixed",min:1,max:1.5},finishCue:"Minimum 74°C for safety; thighs often eat better around 80–85°C once connective tissue softens."})
]},
{protein:"Poultry", key:"wings", name:"Chicken wings", safety:"poultry", methods:[
  standard({name:"Smoke then crisp wings",pitC:163,wood:"Cherry / pecan",wrap:"No wrap",finishC:82,restH:.05,estimate:{type:"fixed",min:.8,max:1.3},finishCue:"At least 74°C; finish hotter or crisp over direct heat for rendered skin.",steps:["Dry wings thoroughly","Season; baking powder can help dry skin","Smoke hot","Finish over higher heat/direct flame","Sauce after crisping if desired"]})
]},
{protein:"Poultry", key:"turkey", name:"Whole turkey", safety:"poultry", methods:[
  prof("Franklin-style brined smoked turkey","Aaron Franklin / PBS",src.franklin,{pitC:163,wood:"Pecan / oak",wrap:"No wrap",finishC:74,restH:.35,estimate:{type:"perKg",min:.55,max:.8},seasoning:"Brine first, then a restrained poultry seasoning.",prep:"Brine ahead; dry the skin before it goes on the smoker.",finishCue:"Cook poultry through to a safe internal temperature; avoid low pit temperatures that leave rubbery skin.",steps:["Brine ahead","Dry the bird","Smoke at roasting temperature","Rotate as required","Verify safe internal temperature","Rest before carving"]}),
  standard({name:"Spatchcock turkey",pitC:177,wood:"Pecan / cherry",wrap:"No wrap",finishC:74,restH:.35,estimate:{type:"perKg",min:.45,max:.7},finishCue:"Flattening speeds the cook and helps breast/leg timing converge. Verify 74°C minimum."})
]},
{protein:"Poultry", key:"turkey-breast", name:"Turkey breast", safety:"poultry", methods:[
  standard({name:"Smoked turkey breast",pitC:135,wood:"Pecan / cherry",wrap:"Foil with butter after colour",wrapC:68,finishC:74,restH:.25,estimate:{type:"perKg",min:.8,max:1.2},finishCue:"Pull as soon as the centre is safely cooked; lean breast dries quickly."})
]},
{protein:"Poultry", key:"duck", name:"Whole duck", safety:"poultry", methods:[
  standard({name:"Rendered smoked duck",pitC:163,wood:"Cherry / apple",wrap:"No wrap",finishC:74,restH:.2,estimate:{type:"perKg",min:.8,max:1.2},prep:"Score skin without cutting deeply into meat; dry uncovered if possible.",finishCue:"At least 74°C; prick/score skin and use higher heat so fat renders and skin improves."})
]},
{protein:"Seafood", key:"salmon", name:"Salmon side", safety:"seafood", methods:[
  standard({name:"Hot-smoked salmon",pitC:107,wood:"Alder / apple / cherry",wrap:"No wrap",finishC:63,restH:.1,estimate:{type:"fixed",min:.6,max:1.5},seasoning:"Dry brine or simple salt/sugar cure; dry to form a tacky pellicle.",finishCue:"NSW baseline is 63°C. Pull promptly to avoid chalky fish.",steps:["Dry brine/cure","Rinse if needed and dry","Air-dry until tacky","Smoke gently","Pull at safe doneness","Rest briefly"]})
]},
{protein:"Seafood", key:"trout", name:"Whole trout", safety:"seafood", methods:[
  standard({name:"Whole smoked trout",pitC:107,wood:"Alder / apple",wrap:"No wrap",finishC:63,restH:.1,estimate:{type:"fixed",min:.7,max:1.4},finishCue:"63°C and flesh opaque/flaking easily."})
]},
{protein:"Sausage & mince", key:"sausage", name:"Fresh sausage", safety:"sausage", methods:[
  standard({name:"Smoked fresh sausage",pitC:121,wood:"Oak / pecan",wrap:"No wrap",finishC:71,restH:.1,estimate:{type:"fixed",min:1.2,max:2.5},finishCue:"Minced meat/sausages: at least 71°C. Avoid very high heat early or casings may split."})
]},
{protein:"Sausage & mince", key:"meatloaf", name:"Smoked meatloaf", safety:"sausage", methods:[
  standard({name:"Smoked BBQ meatloaf",pitC:135,wood:"Oak / cherry",wrap:"No wrap",finishC:71,restH:.2,estimate:{type:"fixed",min:2,max:3.5},finishCue:"Centre must reach at least 71°C because it is minced meat."})
]},
{protein:"Game", key:"venison", name:"Venison roast", safety:"game", methods:[
  standard({name:"Lean venison smoke + sear",pitC:107,wood:"Oak / cherry",wrap:"No wrap",finishC:63,restH:.2,estimate:{type:"perKg",min:.8,max:1.2},finishCue:"Lean game dries quickly. Use the safe endpoint appropriate to the cut and avoid brisket-style temperatures."})
]},
{protein:"Game", key:"goat-shoulder", name:"Goat shoulder", safety:"game", methods:[
  standard({name:"Pulled goat shoulder",pitC:135,wood:"Oak / hickory",wrap:"Covered pan after bark",wrapC:C(165),finishC:C(203),restH:.75,estimate:{type:"perKg",min:1.6,max:2.4},finishCue:"Collagen-heavy shoulder: cook until fully probe tender and pullable."})
]},
{protein:"Game", key:"kangaroo", name:"Kangaroo loin", safety:"game", methods:[
  standard({name:"Very lean smoke + sear",pitC:107,wood:"Mild oak / cherry",wrap:"No wrap",finishC:63,restH:.2,estimate:{type:"fixed",min:.5,max:1},finishCue:"Kangaroo is extremely lean. Treat it like a quick roast/sear, not low-and-slow barbecue; follow pack/source food-safety advice."})
]}
];

const pitmasters = [
{name:"Donovan MacDonald — Big Don's Smoked Meats",tag:"WA • brisket specialist",why:"One of Australia's strongest brisket references. Published advice includes staged pit temperatures, simple salt-and-pepper seasoning, meat quality, airflow and treating the long hold as critical.",cuts:"Brisket • ribs • pork • holding",source:src.bigDon},
{name:"Dean Schumann — Schueys BBQ",tag:"Australian backyard BBQ",why:"Ex-competition barbecuer with 30+ years on grills. His recipes publish practical times, temperatures and tenderness cues that transfer cleanly from Weber/charcoal cooking to pellet heat.",cuts:"Small brisket • pulled pork • St Louis ribs • beef ribs",source:"https://www.youtube.com/@SchueysBBQ"},
{name:"Aaron Franklin",tag:"Central Texas",why:"Foundational modern Central Texas methods: simple seasoning, clean wood fire, bark-first decisions, wrapping late and resting properly.",cuts:"Brisket • spare ribs • pulled pork • turkey",source:src.franklin},
{name:"Jeremy Yoder — Mad Scientist BBQ",tag:"Science + offset",why:"Excellent for understanding why smoke, airflow, fat rendering, bark and resting behave the way they do — especially brisket.",cuts:"Brisket • pork butt • ribs • fire management",source:"https://madscientistbbq.com/"},
{name:"Matt Pittman — Meat Church",tag:"Repeatable backyard BBQ",why:"Very clear written recipes with pit temperatures, visual cues, wrap points and practical substitutions across a huge range of cuts.",cuts:"Brisket • beef ribs • pork shoulder • ribs • poultry",source:"https://www.meatchurch.com/blogs/recipes"},
{name:"Bradley Robinson — Chuds BBQ",tag:"Texas pitmaster",why:"Hands-on Central Texas approach with deep trimming, fire-management and brisket detail, plus direct-heat and alternative cooker methods.",cuts:"Brisket • sausage • direct heat • ribs",source:"https://www.chudsbbq.com/pages/recipes"},
{name:"James — Smoking Dad BBQ",tag:"Kamado specialist",why:"One of the most useful sources for translating serious BBQ methods to kamados, with dry brining, double-indirect setups, foil boats and work-back planning.",cuts:"Brisket • ribs • pulled pork • chicken",source:"https://www.smokingdadbbq.com/recipe"},
{name:"Evan LeRoy — LeRoy & Lewis",tag:"Texas Monthly #2, 2025",why:"Modern Texas barbecue that deliberately goes beyond the standard brisket-and-ribs menu. Their smoked-confit beef cheeks and foil-boat approach are especially influential.",cuts:"Beef cheeks • foil-boat brisket • alternative cuts",source:src.leroyAbout},
{name:"Jonny White / Goldee's",tag:"Texas Monthly #3, 2025",why:"Goldee's was Texas Monthly's #1 joint in 2021 and remains #3 in 2025. The public guest-pitmaster beef-rib method gives a useful window into their offset approach.",cuts:"Beef ribs • brisket • Central Texas offset",source:src.goldeesRibs}
];

let metric = true;
const $ = id => document.getElementById(id);
const proteinEl=$("protein"), cutEl=$("cut"), methodEl=$("method"), weightEl=$("weight"), serveEl=$("serveTime");
function formatTemp(c){return metric?`${Math.round(c)}°C`:`${F(c)}°F`}
function formatWeight(kg){return metric?`${Number(kg).toFixed(1)} kg`:`${(kg*2.20462).toFixed(1)} lb`}
function kgFromInput(v){return metric?Number(v):Number(v)/2.20462}
function hLabel(h){let hrs=Math.floor(h), mins=Math.round((h-hrs)*60);return `${hrs?hrs+"h ":""}${mins?mins+"m":""}`.trim()||"0m"}
function esc(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function selectedCut(){return meats.find(m=>m.key===cutEl.value)||meats[0]}
function selectedMethod(){const m=selectedCut();return m.methods[Number(methodEl.value)||0]}

function init(){
  const proteins=[...new Set(meats.map(m=>m.protein))];
  proteinEl.innerHTML=proteins.map(p=>`<option>${p}</option>`).join("");
  loadCuts();
  setDefaultServe();
  renderLibrary();
  renderPitmasters();
  renderSaved();
  registerSW();
}
function setDefaultServe(){
  const d=new Date(); d.setDate(d.getDate()+1); d.setHours(18,0,0,0);
  const local=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
  serveEl.value=local;
}
function loadCuts(){
  const arr=meats.filter(m=>m.protein===proteinEl.value);
  cutEl.innerHTML=arr.map(m=>`<option value="${m.key}">${m.name}</option>`).join("");
  loadMethods();
}
function loadMethods(){
  const m=selectedCut();
  methodEl.innerHTML=m.methods.map((p,i)=>`<option value="${i}">${p.name} — ${p.creator}</option>`).join("");
  updateMethodBadge();
}
function updateMethodBadge(){
  const p=selectedMethod(); $("methodBadge").textContent=`${p.sourceType} • ${formatTemp(p.pitC)} pit`;
}
proteinEl.addEventListener("change",loadCuts); cutEl.addEventListener("change",loadMethods); methodEl.addEventListener("change",updateMethodBadge);

$("unitToggle").addEventListener("click",()=>{
  const kg=kgFromInput(weightEl.value);
  metric=!metric;
  weightEl.value=metric?kg.toFixed(1):(kg*2.20462).toFixed(1);
  $("weightUnit").textContent=metric?"kg":"lb";
  $("unitToggle").textContent=metric?"°C / kg":"°F / lb";
  updateMethodBadge();
});

function estimateHours(p,kg){
  if(p.estimate.type==="fixed") return [p.estimate.min,p.estimate.max];
  const raw=[p.estimate.min*kg,p.estimate.max*kg];
  return [Math.max(.5,raw[0]),Math.max(1,raw[1])];
}
function dateFmt(d){return d.toLocaleString([], {weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}
function buildPlan(){
  const cut=selectedCut(), p=selectedMethod(), kg=kgFromInput(weightEl.value);
  if(!(kg>0)){alert("Enter a valid raw weight.");return}
  const [cookMin,cookMax]=estimateHours(p,kg);
  const restH=$("restChoice").value==="method"?p.restH:Number($("restChoice").value);
  const bufferH=Number($("buffer").value)||0;
  const serve=serveEl.value?new Date(serveEl.value):null;
  const start=serve?new Date(serve.getTime()-(cookMax+restH+bufferH)*3600000):null;
  const earliestDone=serve?new Date(start.getTime()+cookMin*3600000):null;
  const safe=safety[cut.safety];
  const cooker=$("cooker").selectedOptions[0].textContent;
  const adapt = cookerAdapt($("cooker").value,p,cut);
  const out=$("cookOutput");
  out.className="output";
  out.innerHTML=`
    <div class="panel summary-card">
      <div class="summary-title"><div><span class="eyebrow">${esc(cut.protein)} • ${esc(cooker)}</span><h3>${esc(cut.name)}</h3><p class="muted">${esc(p.name)} — ${esc(p.creator)}</p></div><span class="tag accent">${esc(p.sourceType)}</span></div>
      <div class="stats">
        <div class="stat"><small>PIT</small><strong>${formatTemp(p.pitC)}</strong></div>
        <div class="stat"><small>PLAN COOK</small><strong>${hLabel(cookMin)}–${hLabel(cookMax)}</strong></div>
        <div class="stat"><small>QUALITY TARGET</small><strong>${formatTemp(p.finishC)}*</strong></div>
        <div class="stat"><small>REST / HOLD</small><strong>${hLabel(restH)}</strong></div>
      </div>
      ${start?`<div class="warning"><strong>Start by ${dateFmt(start)}.</strong> The raw cook may finish as early as about ${dateFmt(earliestDone)}. That is deliberate — BBQ is easier to hold than to rush. Serve target: ${dateFmt(serve)}.</div>`:""}
      <p class="muted" style="margin-top:14px">${esc(p.desc)}</p>
      <div class="pill-row"><span class="tag">Wood: ${esc(p.wood)}</span><span class="tag">Wrap: ${esc(p.wrap)}</span><span class="tag">Raw: ${formatWeight(kg)}</span></div>
    </div>
    ${renderPelletPlan(p,cut,$("cooker").value)}
    <div class="panel timeline">
      <h3>Your cook</h3>
      ${renderSteps(p,adapt)}
      <div class="warning"><strong>Safety floor:</strong> ${formatTemp(safe.floorC)}. ${esc(safe.note)}<br><strong>BBQ finish:</strong> ${esc(p.finishCue)}</div>
      <div class="notes-box"><label for="cookNotes"><small class="muted">Cook notes</small></label><textarea id="cookNotes" placeholder="Weather, actual wrap temp, rub, pellet/wood, probe feel, what you'd change next time..."></textarea></div>
      <div class="action-row">
        <button class="secondary-btn" id="saveCook">SAVE COOK</button>
        <button class="secondary-btn" id="printCook">PRINT / PDF</button>
        <a class="secondary-btn" style="text-align:center;text-decoration:none" href="${esc(p.source)}" target="_blank" rel="noopener">SOURCE ↗</a>
      </div>
    </div>`;
  $("saveCook").onclick=()=>saveCook({cut,p,kg,cookMin,cookMax,restH,start,serve,cooker});
  $("printCook").onclick=()=>window.print();
  out.scrollIntoView({behavior:"smooth",block:"start"});
}
$("buildPlan").addEventListener("click",buildPlan);

function cookerAdapt(c,p,cut){
  const bits=[];
  if(c==="campchef") bits.push("Camp Chef: use the strongest clean smoke setting early. Camp Chef states higher smoke settings intentionally create more temperature fluctuation, so do not chase every swing.");
  else if(c==="traeger") bits.push("Traeger-style pellet pit: use Super Smoke / lower-temperature smoke mode early where supported, then step up after bark development starts.");
  else if(c==="pitboss") bits.push("Pit Boss-style pellet pit: maximise clean smoke during the early unwrapped stage, then use normal temperature control for the main cook.");
  else bits.push("Pellet smoker: front-load clean smoke at lower temperature, then step up once colour and bark are developing.");
  bits.push("Pellet heat comes mainly from below. Use the upper rack where practical and orient the protected/fat side toward the radiant heat.");
  if(p.creator.includes("Smoking Dad")) bits.push("Source was kamado-based: copy temperatures, wrap logic and tenderness cues, not the charcoal setup.");
  if(p.creator.includes("Franklin")||p.creator.includes("Chuds")||p.creator.includes("Mad Scientist")||p.creator.includes("Big Don")) bits.push("Source is wood-fire/offset led: copy thermal stages, bark and tenderness decisions rather than firebox mechanics.");
  if(p.creator.includes("Schueys")) bits.push("Schuey's stated temperatures and tenderness tests transfer; the smoke-production strategy is what changes on pellets.");
  return bits;
}
function pelletPlan(p,cut,cookerType){
  if(p.pelletStages) return p.pelletStages;
  const bigCut=["brisket","brisket-flat","beef-plate-ribs","chuck","beef-cheeks","pork-butt","lamb-shoulder","goat-shoulder"].includes(cut.key);
  if(bigCut && p.pitC>=120) return [
    {name:"Opening smoke",tempC:Math.min(115,p.pitC),detail:"Front-load pellet smoke while the surface is cool and unwrapped. Use high smoke where available."},
    {name:"Main cook",tempC:p.pitC,detail:"Step to the pitmaster's stated cook temperature after bark development is underway."},
    {name:"Finish",tempC:Math.max(p.pitC,135),detail:"After wrapping, run hotter if the schedule needs it. Smoke production matters less now."}
  ];
  return [
    {name:"Smoke / cook",tempC:p.pitC,detail:"Run the pitmaster temperature using the highest clean smoke setting your controller supports."},
    {name:"Protect / wrap",tempC:p.pitC,detail:"Make the decision from bark, colour and moisture rather than internal temperature alone."},
    {name:"Finish",tempC:p.pitC,detail:"Finish using the stated tenderness or safe-doneness cue."}
  ];
}
function managementTips(p,cut){
  const tips=[...(p.management||[])];
  if(["brisket","brisket-flat","beef-plate-ribs","chuck","beef-cheeks"].includes(cut.key)) tips.push("If one end is taking more radiant heat, slide a loose sheet of foil underneath that section only and keep the top exposed.");
  if(cut.key==="brisket"){tips.push("Probe the FLAT for final doneness; the fatty point usually becomes tender first.");tips.push("Use the upper rack on a pellet smoker where practical to reduce radiant load from the diffuser/fire pot.");}
  if(["st-louis","baby-back","spare-ribs"].includes(cut.key)) tips.push("For ribs, bend, probe resistance and bone pullback matter more than internal temperature.");
  tips.push("If you are running late and bark is already set, wrap/boat and raise pit temperature rather than trying to create more smoke.");
  return [...new Set(tips)];
}
function renderPelletPlan(p,cut,cookerType){
  return `<div class="panel gameplan"><span class="eyebrow">PELLET GAME PLAN</span><h3>How to run the pit</h3><div class="gameplan-grid">${pelletPlan(p,cut,cookerType).map((s,i)=>`<div class="gameplan-stage"><small>STAGE ${i+1}</small><strong>${esc(s.name)} • ${formatTemp(s.tempC)}</strong><p>${esc(s.detail)}</p></div>`).join("")}</div><div class="manage-list">${managementTips(p,cut).map(t=>`<div class="manage-tip"><strong>Cook tip:</strong> ${esc(t)}</div>`).join("")}</div></div>`;
}
function renderSteps(p,adapt){
  const prep=[
    {t:"Prep",d:`${p.prep} Seasoning: ${p.seasoning}`},
    {t:"Pellet pit setup",d:`Method temperature: ${formatTemp(p.pitC)}. Pellet/wood profile: ${p.wood}. ${adapt.join(" ")}`},
    {t:"Bark stage",d:`${p.spritz} ${p.wrapC?`Do not wrap on temperature alone. ${formatTemp(p.wrapC)} is a reference point; colour and bark must be ready.`:"Use colour, rendered fat and surface texture as your main cues."}`},
    {t:"Wrap / protect",d:`${p.wrap}. ${p.wrap==="No wrap"?"Stay unwrapped unless the cut is drying or the schedule forces a change.":"Wrap only after the bark is where you want it."}`},
    {t:"Finish",d:`${p.finishCue} Planning marker: ${formatTemp(p.finishC)}.`},
    {t:"Rest / hold",d:`Rest/hold is part of the cook. Vent excess carryover heat before a long hold, and keep hot-held food safely above the local hot-hold threshold.`}
  ];
  return prep.map((s,i)=>`<div class="step"><div class="step-num">${i+1}</div><div><h4>${esc(s.t)}</h4><p>${esc(s.d)}</p></div></div>`).join("");
}

function renderLibrary(filter=""){
  const q=filter.toLowerCase().trim();
  const arr=meats.filter(m=>!q || `${m.protein} ${m.name} ${m.methods.map(x=>x.name+" "+x.creator).join(" ")}`.toLowerCase().includes(q));
  $("libraryGrid").innerHTML=arr.map(m=>`
    <article class="meat-card">
      <span class="eyebrow">${esc(m.protein)}</span>
      <h3>${esc(m.name)}</h3>
      <p>${m.methods.length} method${m.methods.length===1?"":"s"} • ${m.methods.filter(x=>x.sourceType==="Pitmaster source").length} named source profile${m.methods.filter(x=>x.sourceType==="Pitmaster source").length===1?"":"s"}</p>
      <div class="pill-row">${m.methods.slice(0,3).map(x=>`<span class="tag">${esc(x.name)}</span>`).join("")}</div>
      <button class="secondary-btn" onclick="chooseFromLibrary('${m.key}')">PLAN THIS CUT</button>
    </article>`).join("") || `<div class="empty">No cuts match that search.</div>`;
}
$("librarySearch").addEventListener("input",e=>renderLibrary(e.target.value));
window.chooseFromLibrary=(key)=>{
  const m=meats.find(x=>x.key===key); proteinEl.value=m.protein; loadCuts(); cutEl.value=key; loadMethods(); switchView("planner"); window.scrollTo({top:0,behavior:"smooth"});
};

function renderPitmasters(){
  $("pitmasterGrid").innerHTML=pitmasters.map(p=>`<article class="pit-card"><span class="eyebrow">${esc(p.tag)}</span><h3>${esc(p.name)}</h3><p>${esc(p.why)}</p><div class="pill-row"><span class="tag">${esc(p.cuts)}</span></div><p><a class="source-link" href="${esc(p.source)}" target="_blank" rel="noopener">Official/source material ↗</a></p></article>`).join("");
}
function saveCook(data){
  const note=$("cookNotes")?.value||"";
  const item={id:Date.now(),date:new Date().toISOString(),cut:data.cut.name,protein:data.cut.protein,method:data.p.name,creator:data.p.creator,kg:data.kg,cooker:data.cooker,pitC:data.p.pitC,finishC:data.p.finishC,serve:data.serve?.toISOString()||null,start:data.start?.toISOString()||null,note,source:data.p.source};
  const items=JSON.parse(localStorage.getItem("bullSmokeCooks")||"[]");items.unshift(item);localStorage.setItem("bullSmokeCooks",JSON.stringify(items.slice(0,50)));renderSaved();alert("Cook saved on this device.");
}
function renderSaved(){
  const items=JSON.parse(localStorage.getItem("bullSmokeCooks")||"[]");
  $("savedList").innerHTML=items.length?items.map(x=>`<article class="saved-card"><h3>${esc(x.cut)}</h3><div class="saved-meta">${esc(x.method)} • ${esc(x.cooker)} • ${formatWeight(x.kg)}</div><p>${x.serve?`Serve: ${dateFmt(new Date(x.serve))}<br>`:""}Pit ${formatTemp(x.pitC)} • Target ${formatTemp(x.finishC)}</p>${x.note?`<p class="muted">“${esc(x.note)}”</p>`:""}<div class="action-row"><a class="secondary-btn" href="${esc(x.source)}" target="_blank" rel="noopener">SOURCE ↗</a><button class="secondary-btn" onclick="deleteCook(${x.id})">DELETE</button></div></article>`).join(""):`<div class="empty">No saved cooks yet. Build a plan, add your notes and save it here.</div>`;
}
window.deleteCook=(id)=>{let a=JSON.parse(localStorage.getItem("bullSmokeCooks")||"[]").filter(x=>x.id!==id);localStorage.setItem("bullSmokeCooks",JSON.stringify(a));renderSaved()};

function switchView(id){
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));
  document.querySelectorAll(".bottom-nav button").forEach(b=>b.classList.toggle("active",b.dataset.view===id));
}
document.querySelectorAll(".bottom-nav button").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));

function registerSW(){if("serviceWorker"in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{})}
init();
