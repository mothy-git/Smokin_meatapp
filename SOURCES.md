# Where the numbers come from

The app shows methods, not people. These are the recipes and guides the numbers were checked against.

## Smoker setup

**Camp Chef Woodwind Pro 36**
- Smoke Box steps and handle positions, from the PG24WWSB / PG36WWSB manual: https://www.manualslib.com/guide/3472285/camp-chef-pg24wwsb-pg36wwsb-pellet-grill-manual.html
- Charcoal and wood amounts, 10 minute light, checking every 10 to 30 minutes: https://www.campchef.com/cold-smoke.html
- Lid-open startup, smoke number 1 to 10, Shutdown: Camp Chef XXL Pro manual (same Smoke Box, different model): https://pdf.lowes.com/productdocuments/499993e4-a4e2-4b06-940c-62e9dd6e8745/63921404.pdf
- Our call, not Camp Chef's: smoke number 8 at 121°C and under, 3 above that.

**Weber kettle, 57 cm, with the SnakePit**
- SnakePit fuel ring and diffuser (Brisbane). Two rows deep around the ring, wood on top, light one end, up to 12 hours: https://www.snakepitbbq.com.au/products/weber-kettle-57cm-fuel-ring-diffuser
- Water tray on top of the plate: https://smokeybbqbits.com.au/products/the-snakepit
- Lighting, vents, water top-ups: https://anz.weber.com/blogs/grill-skills/57cm-kettle-charcoal-barbecue-setup-low-and-slow-cooking-snake-method
- Coals on one side for short or hotter cooks: https://amer.weber.com/en-us/blogs/tips-techniques/how-to-smoke-on-a-charcoal-grill
- More fuel in the snake means more heat: https://heatbeads.com.au/hints-and-tips/cooking-low-n-slow-snake-method/
- Our call, not the maker's: how far round to lay the snake, the second layer and 12 to 15 lit briquettes for 150°C cooks, 2 to 3 wood chunks, and a dry tray above 155°C.

## Methods

Checked against a recipe:
- Brisket, hot and fast with a foil boat: https://www.smokedbbqsource.com/hot-and-fast-brisket/
- Small brisket, hot and fast: https://smokeybbqbits.com.au/blogs/tips_guides/how-to-smoke-a-small-brisket-schueys-bbq
- Beef short rib rack, low and slow: https://www.meatchurch.com/blogs/recipes/beef-ribs
- Pulled pork, no wrap: https://www.meatchurch.com/blogs/recipes/no-wrap-pork-butt-pulled-pork
- 3-2-1 and 2-2-1 ribs: https://barbecuebible.com/2025/06/30/3-2-1-method-ribs/
- 3-1-1 ribs: https://barbecuebible.com/2024/07/16/the-3-1-1-method-revolutionizing-bbq-ribs/
- Pulled lamb shoulder: https://www.weber.com/AU/en/recipes/red-meat/pulled-low-and-slow-smoked-lamb-shoulder/weber-199891.html

Carried over from version 1.1, not checked again:
- Brisket low and slow, 3 hour St Louis ribs, hot and fast pulled pork, beef back ribs, baby backs wrapped in foil, whole turkey.

Everything else is a standard starting point worked out from the usual temp for that cut.

## Several meats at once

- Meats on the same smoker share one temp. Times are stretched or shrunk to suit, worked out from the low and hot versions of the same cuts in `methods.js`. It's an estimate, so go by the probe.
- The shared temp never moves a method more than 20°C, or 15°C for timed ones like 3-2-1. Poultry never shares below 121°C.
- How much fits on each smoker is a rough guess, not a measurement.

## Pineapple ham

- Pulled ham: from the pigandroosterbbq reel (https://www.instagram.com/reel/DR4FZyJEQvI/), worked out from a screen recording. 135°C, glaze for 2 to 3 hours, cover with hot pineapple juice, about 6 hours all up.
- Glazed ham for slicing: standard starting point.

## Food safety
- NSW Food Authority cooking temperatures: https://www.foodauthority.nsw.gov.au/consumer/food-at-home/cooking-temperatures
  (74°C poultry, 71°C mince and sausages, 63°C plus a 3 minute rest for whole cuts. The 63°C for fish is carried over from version 1.1.)

## Overnight rest, cooling and reheating

Limits used:
- Cool from 60°C to 21°C within 2 hours, then to 5°C within 4 more: https://www.foodauthority.nsw.gov.au/media/1226
- Fridge up to 4 days: https://www.fsis.usda.gov/es/node/3288 (NSW Food Authority says 3)
- Freeze up to 3 months, reheat to at least 60°C: https://www.foodauthority.nsw.gov.au/node/23948

Methods:
- Overnight oven rest at about 65°C, pulled a few degrees early, wrapped in foil: https://meatsmokingcalculator.com/the-biggest-brisket-mistake-nobody-talks-about-inspired-by-steve-gow-smoke-trails-bbq/
- Why 70°C all night ends up softer: https://thebbqgeek.com/brisket-hold-calculator/
- Ice bath times by thickness, at least half ice: https://www.douglasbaldwin.com/sous-vide.html
- Reheating in the oven, smoker or sous vide, and firming up the bark: https://www.derrickriches.com/?p=47715
- Our call: 70°C for oven rests up to 8 hours and 65°C after that, a 12 hour cap so the smoker is never going overnight, and oven and smoker reheating times. Go by the probe.
