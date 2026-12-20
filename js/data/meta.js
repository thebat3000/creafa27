/*
 * TEAMS & COUNTRIES
 * Used for filter dropdowns, chemistry, and the fallback card badges.
 * `short` is shown on generated cards; `colors` tint the badge.
 * `crest` is the team logo (transparent PNG in /crests), used in pack walkouts.
 * Add new teams/countries here when new cards arrive.
 */
window.FUT = window.FUT || {};

FUT.teams = {
  "Schlongsberg Raiders": { short: "SBR", colors: ["#f4f4f4", "#111111"], crest: "crests/schlongsberg-raiders.png" },
  "Southern Creative FC": { short: "SC",  colors: ["#d4a52c", "#111111"], crest: "crests/southern-creative-fc.png" },
  "Bunnica United":       { short: "BU",  colors: ["#fbe122", "#da291c"], crest: "crests/bunnica-united.png" },  // Man Utd crest
  "Bunnica Rangers":      { short: "BR",  colors: ["#ffffff", "#1b458f"], crest: "crests/bunnica-rangers.png" },  // Rangers crest
  "Venice City FC":       { short: "VCF", colors: ["#f2c230", "#1b2a5c"], crest: "crests/venice-city-fc.png" },  // blue shield, 3 lions + ships
  "Gibbi Dynamo":         { short: "DYN", colors: ["#ffffff", "#d71f26"], crest: "crests/gibbi-dynamo.png" },  // red wolves shield
  "Survival FC":          { short: "SFC", colors: ["#d71f26", "#ffffff"], crest: "crests/survival-fc.png" },  // red/white roundel
  "Accrington-Westgate":  { short: "AW",  colors: ["#ffffff", "#c62a2f"], crest: "crests/accrington-westgate.png" },  // red roundel, knight crest
  "New Bordeleaux FC":    { short: "NB",  colors: ["#ffffff", "#13204a"], crest: "crests/new-bordeleaux-fc.png" },  // navy shield, white V
  "Bunnica Galaxy":       { short: "BG",  colors: ["#f6c90e", "#13294b"], crest: "crests/bunnica-galaxy.png" },  // navy/gold shield, star
  "Bunny-Town Wanderers": { short: "BTW", colors: ["#f2c230", "#5b2a86"], crest: "crests/bunny-town-wanderers.png" },  // purple roundel, cube globe
  "Royal Juice FC":       { short: "RJ",  colors: ["#ffffff", "#1d5bab"], crest: "crests/royal-juice-fc.png" },  // gold eagle, blue banner
  "Rose City FC":         { short: "RC",  colors: ["#ffffff", "#c8102e"], crest: "crests/rose-city-fc.png" },  // Liverpool-style liver bird
  "Fort Cambour":         { short: "FC",  colors: ["#111111", "#fcd116"], crest: "crests/fort-cambour.png" },  // yellow shield, red deer
  "Celtic":               { short: "CEL", colors: ["#ffffff", "#018749"], crest: "crests/celtic.png" },  // green clover roundel
  "Union Berlin":         { short: "FCU", colors: ["#fcd116", "#d4011d"], crest: "crests/union-berlin.png" },  // 1. FC Union
  "Borussia Dortmund":    { short: "BVB", colors: ["#111111", "#fde100"], crest: "crests/borussia-dortmund.png" }   // BVB crest
};

FUT.countries = {
  // Black vertical bar on the left, red over blue horizontal bars
  "Bunnica":  { short: "BUN", flag: "linear-gradient(90deg,#111 0 33%,transparent 33%),linear-gradient(180deg,#c8102e 0 50%,#1d3e9e 50%)" },
  // Stars-and-Stripes
  "Creative": { short: "CRE", flag: "linear-gradient(90deg,#3c3b6e 0 40%,transparent 40%) top/100% 54% no-repeat,repeating-linear-gradient(180deg,#b22234 0 7.7%,#fff 7.7% 15.4%)" },
  "Egypt":    { short: "EGY", flag: "linear-gradient(180deg,#ce1126 0 33.3%,#fff 33.3% 66.6%,#000 66.6%)" },
  // St George's cross
  "England":  { short: "ENG", flag: "linear-gradient(90deg,transparent 43%,#ce1124 43% 57%,transparent 57%),linear-gradient(180deg,#fff 40%,#ce1124 40% 60%,#fff 60%)" },
  // Blue over white
  "Kingdom of Juice": { short: "JUI", flag: "linear-gradient(180deg,#3fa9f5 50%,#fff 50%)" },
  // Black / red / black with a red eagle (Papers, Please)
  "Arstotzka": { short: "ARS", flag: "linear-gradient(180deg,#1a1a1a 0 30%,#b3262e 30% 40%,#1a1a1a 40% 60%,#b3262e 60% 70%,#1a1a1a 70%)" },
  "Scotland": { short: "SCO", flag: "linear-gradient(34deg,transparent 44%,#fff 44% 56%,transparent 56%),linear-gradient(-34deg,transparent 44%,#fff 44% 56%,transparent 56%),#005eb8" },
  "Wales":    { short: "WAL", flag: "linear-gradient(180deg,#fff 50%,#00b140 50%)" },
  "Ireland":  { short: "IRL", flag: "linear-gradient(90deg,#169b62 0 33.3%,#fff 33.3% 66.6%,#ff883e 66.6%)" },
  "Germany":  { short: "GER", flag: "linear-gradient(180deg,#000 0 33.3%,#dd0000 33.3% 66.6%,#ffce00 66.6%)" },
  "Peru":     { short: "PER", flag: "linear-gradient(90deg,#d91023 0 33.3%,#fff 33.3% 66.6%,#d91023 66.6%)" },
  "Mexico":   { short: "MEX", flag: "linear-gradient(90deg,#006847 0 33.3%,#fff 33.3% 66.6%,#ce1126 66.6%)" },
  "Cameroon": { short: "CMR", flag: "linear-gradient(90deg,#007a5e 0 33.3%,#ce1126 33.3% 66.6%,#fcd116 66.6%)" },
  "Portugal": { short: "POR", flag: "linear-gradient(90deg,#046a38 40%,#da291c 40%)" },
  "Greece":   { short: "GRE", flag: "repeating-linear-gradient(180deg,#0d5eaf 0 11.1%,#fff 11.1% 22.2%)" },
  "Sweden":   { short: "SWE", flag: "linear-gradient(90deg,transparent 30%,#fecc02 30% 42%,transparent 42%),linear-gradient(180deg,#006aa7 42%,#fecc02 42% 58%,#006aa7 58%)" },
  "Brazil":   { short: "BRA", flag: "radial-gradient(circle,#002776 0 18%,transparent 19%),linear-gradient(45deg,#009c3b 25%,#ffdf00 25% 75%,#009c3b 75%)" }
};
