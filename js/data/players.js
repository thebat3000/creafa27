/*
 * PLAYER DATABASE
 * ----------------
 * Plain script (not an ES module) so the site works when opened straight from
 * disk via file:// with no CORS problems. To add a player, append an object to
 * the array below and drop the card image into /cards.
 *
 * Fields:
 *   id        unique slug (lowercase, hyphens)
 *   name      display name
 *   overall   0-99
 *   position  GK, CB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, LW, RW, CF, ST
 *   cardType  Bronze | Silver | Gold | (any special name, e.g. "TOTW")
 *   team      must match a key in FUT.teams (js/data/meta.js)
 *   country   must match a key in FUT.countries (js/data/meta.js)
 *   stats     outfield: pac sho pas dri def phy  |  GK: div han kic ref spe pos
 *   image     path to card image (relative to index.html)
 */
window.FUT = window.FUT || {};

FUT.players = [
  {
    id: "mynoze-izadiq",
    name: "Mynoze Izadiq",
    overall: 73,
    position: "LB",
    cardType: "Silver",
    team: "Schlongsberg Raiders",
    country: "Egypt",
    stats: { pac: 65, sho: 50, pas: 68, dri: 64, def: 67, phy: 70 },
    image: "cards/IMG_4447.jpg"
  },
  {
    id: "hugo-llamis",
    name: "Hugo Llamis",
    overall: 91,
    position: "GK",
    cardType: "Gold",
    team: "Southern Creative FC",
    country: "Bunnica",
    stats: { div: 88, han: 90, kic: 80, ref: 94, spe: 65, pos: 91 },
    image: "cards/IMG_4442.jpg"
  },
  {
    id: "martin-von-schlongnose",
    name: "Martin Von Schlongnose",
    overall: 62,
    position: "CDM",
    cardType: "Bronze",
    team: "Schlongsberg Raiders",
    country: "Creative",
    stats: { pac: 65, sho: 50, pas: 68, dri: 64, def: 67, phy: 70 },
    image: "cards/IMG_4427.jpg"
  },
  {
    id: "diq-fase",
    name: "Diq Fasé",
    overall: 70,
    position: "RB",
    cardType: "Silver",
    team: "Schlongsberg Raiders",
    country: "Creative",
    stats: { pac: 78, sho: 61, pas: 67, dri: 73, def: 69, phy: 72 },
    image: "cards/IMG_4432.jpg"
  },
  {
    id: "hugh-genose",
    name: "Hugh Genose",
    overall: 73,
    position: "ST",
    cardType: "Silver",
    team: "Schlongsberg Raiders",
    country: "Creative",
    stats: { pac: 78, sho: 72, pas: 65, dri: 74, def: 45, phy: 70 },
    image: "cards/IMG_4433.jpg"
  },
  {
    id: "hugh-genose-tots",
    name: "Hugh Genose",
    overall: 87,
    position: "ST",
    cardType: "Team of the Season",
    team: "Schlongsberg Raiders",
    country: "Creative",
    stats: { pac: 92, sho: 90, pas: 83, dri: 89, def: 53, phy: 86 },
    image: "cards/IMG_4435.jpg"
  },
  {
    id: "dele-alli",
    name: "Dele Alli",
    overall: 71,
    position: "CM",
    cardType: "Silver",
    team: "Schlongsberg Raiders",
    country: "England",
    stats: { pac: 65, sho: 50, pas: 68, dri: 64, def: 67, phy: 70 },
    image: "cards/IMG_4436.jpg"
  },
  {
    id: "kylian-msniffe",
    name: "Kylian Msniffé",
    overall: 91,
    position: "ST",
    cardType: "Gold",
    team: "Bunnica Rangers",
    country: "Bunnica",
    stats: { pac: 94, sho: 91, pas: 85, dri: 92, def: 45, phy: 80 },
    image: "cards/IMG_4449.jpg"
  },
  {
    id: "obamayang",
    name: "Obamayang",
    overall: 80,
    position: "ST",
    cardType: "Obama Card",
    team: "Borussia Dortmund",
    country: "Creative",
    stats: { pac: 95, sho: 76, pas: 73, dri: 78, def: 55, phy: 76 }, // card shows HEA 76 in place of PHY
    image: "cards/IMG_4451.jpg"
  },
  {
    id: "antoine-bunzmann",
    name: "Antoine Bunzmann",
    overall: 85,
    position: "ST",
    cardType: "Gold",
    team: "Bunnica United",
    country: "Bunnica",
    stats: { pac: 88, sho: 89, pas: 82, dri: 87, def: 35, phy: 81 },
    image: "cards/IMG_4482.jpg"
  },

  // ---- Batch 3 (Dec 2026) ----
  {
    id: "paul-dogba",
    name: "Paul Dogba",
    overall: 85,
    position: "CM",
    cardType: "Gold",
    team: "Bunnica United",
    country: "Bunnica",
    stats: { pac: 77, sho: 79, pas: 85, dri: 84, def: 78, phy: 82 },
    image: "cards/IMG_6165.jpg"
  },
  {
    id: "sniffaldo-team-of-the-season",
    name: "Sniffaldo",
    overall: 97,
    position: "ST",
    cardType: "Team of the Season",
    team: "Bunnica Rangers",
    country: "Germany",
    stats: { pac: 98, sho: 98, pas: 92, dri: 96, def: 58, phy: 94 },
    image: "cards/IMG_6166-web.jpg"
  },
  {
    id: "mane",
    name: "Mané",
    overall: 89,
    position: "LW",
    cardType: "Gold",
    team: "Rose City FC",
    country: "Creative",
    stats: { pac: 94, sho: 83, pas: 80, dri: 89, def: 44, phy: 76 },
    image: "cards/IMG_6169.jpg"
  },
  {
    id: "reece-james",
    name: "Reece James",
    overall: 85,
    position: "RB",
    cardType: "Gold",
    team: "Southern Creative FC",
    country: "Creative",
    stats: { pac: 82, sho: 70, pas: 82, dri: 83, def: 81, phy: 85 },
    image: "cards/IMG_6170.jpg"
  },
  {
    id: "debiggest-nozindagame-halloween-special",
    name: "DeBiggest Nozindagame",
    overall: 83,
    position: "ST",
    cardType: "Halloween Special",
    team: "Schlongsberg Raiders",
    country: "Creative",
    stats: { pac: 86, sho: 84, pas: 76, dri: 85, def: 42, phy: 80 },
    image: "cards/IMG_6171.jpg"
  },
  {
    id: "jasper-thumpins-icon",
    name: "Jasper Thumpins",
    overall: 80,
    position: "CAM",
    cardType: "Icon",
    team: "Bunnica United",
    country: "Bunnica",
    stats: { pac: 78, sho: 75, pas: 82, dri: 81, def: 48, phy: 68 },
    image: "cards/IMG_6172.jpg"
  },
  {
    id: "lingard",
    name: "Lingard",
    overall: 70,
    position: "CAM",
    cardType: "Silver",
    team: "Royal Juice FC",
    country: "England",
    stats: { pac: 73, sho: 68, pas: 70, dri: 74, def: 45, phy: 62 },
    image: "cards/IMG_6175.jpg"
  },
  {
    id: "martin-von-schlongnose-presidential-edition",
    name: "Martin Von Schlongnose",
    overall: 85,
    position: "CDM",
    cardType: "Presidential Edition",
    team: "Schlongsberg Raiders",
    country: "Creative",
    stats: { pac: 82, sho: 65, pas: 83, dri: 81, def: 86, phy: 87 },
    image: "cards/IMG_6176.jpg"
  },
  {
    id: "phallus-mcdougal",
    name: "Phallus McDougal",
    overall: 65,
    position: "CM",
    cardType: "Silver",
    team: "Schlongsberg Raiders",
    country: "Scotland",
    stats: { pac: 62, sho: 56, pas: 66, dri: 64, def: 58, phy: 61 },
    image: "cards/IMG_6177.jpg"
  },
  {
    id: "harry-weinerson",
    name: "Harry Weinerson",
    overall: 63,
    position: "CB",
    cardType: "Bronze",
    team: "Schlongsberg Raiders",
    country: "Scotland",
    stats: { pac: 52, sho: 33, pas: 46, dri: 48, def: 65, phy: 68 },
    image: "cards/IMG_6178.jpg"
  },
  {
    id: "james-wattabeak",
    name: "James Wattabeak",
    overall: 79,
    position: "RM",
    cardType: "Gold",
    team: "Fort Cambour",
    country: "Creative",
    stats: { pac: 83, sho: 74, pas: 76, dri: 80, def: 42, phy: 68 },
    image: "cards/IMG_6181.jpg"
  },
  {
    id: "adam-lallama",
    name: "Adam Lallama",
    overall: 82,
    position: "CM",
    cardType: "Gold",
    team: "Bunnica Rangers",
    country: "Bunnica",
    stats: { pac: 75, sho: 78, pas: 83, dri: 82, def: 68, phy: 74 },
    image: "cards/IMG_6183.jpg"
  },
  {
    id: "pedro-gallese",
    name: "Pedro Gallese",
    overall: 73,
    position: "GK",
    cardType: "Silver",
    team: "Bunny-Town Wanderers",
    country: "Peru",
    stats: { div: 74, han: 70, kic: 68, ref: 75, spe: 45, pos: 72 },
    image: "cards/IMG_6189.jpg"
  },
  {
    id: "moutinho",
    name: "Moutinho",
    overall: 67,
    position: "RB",
    cardType: "Silver",
    team: "Bunny-Town Wanderers",
    country: "Portugal",
    stats: { pac: 66, sho: 62, pas: 71, dri: 70, def: 65, phy: 64 },
    image: "cards/IMG_6190.jpg"
  },
  {
    id: "dwoop-dwyer",
    name: "Dwoop Dwyer",
    overall: 70,
    position: "ST",
    cardType: "Silver",
    team: "Bunny-Town Wanderers",
    country: "Creative",
    stats: { pac: 76, sho: 71, pas: 62, dri: 68, def: 28, phy: 66 },
    image: "cards/IMG_6191.jpg"
  },
  {
    id: "juniper-thornton",
    name: "Juniper Thornton",
    overall: 66,
    position: "CB",
    cardType: "Silver",
    team: "Bunny-Town Wanderers",
    country: "Creative",
    stats: { pac: 58, sho: 32, pas: 48, dri: 50, def: 68, phy: 68 },
    image: "cards/IMG_6192.jpg"
  },
  {
    id: "chu-dehay",
    name: "Chu Dehay",
    overall: 57,
    position: "CB",
    cardType: "Bronze",
    team: "Bunnica Galaxy",
    country: "Bunnica",
    stats: { pac: 52, sho: 28, pas: 40, dri: 44, def: 58, phy: 62 },
    image: "cards/IMG_6195.jpg"
  },
  {
    id: "chicharito",
    name: "Chicharito",
    overall: 78,
    position: "ST",
    cardType: "Gold",
    team: "Bunnica Galaxy",
    country: "Mexico",
    stats: { pac: 77, sho: 79, pas: 66, dri: 76, def: 34, phy: 68 },
    image: "cards/IMG_6196.jpg"
  },
  {
    id: "pulisic",
    name: "Pulisic",
    overall: 90,
    position: "LW",
    cardType: "Gold",
    team: "Southern Creative FC",
    country: "Creative",
    stats: { pac: 94, sho: 86, pas: 85, dri: 92, def: 46, phy: 74 },
    image: "cards/IMG_6197.jpg"
  },
  {
    id: "sokratis",
    name: "Sokratis",
    overall: 81,
    position: "CB",
    cardType: "Gold",
    team: "Celtic",
    country: "Greece",
    stats: { pac: 66, sho: 44, pas: 51, dri: 58, def: 82, phy: 82 },
    image: "cards/IMG_6198.jpg"
  },
  {
    id: "helander",
    name: "Helander",
    overall: 74,
    position: "CB",
    cardType: "Silver",
    team: "Bunnica Rangers",
    country: "Sweden",
    stats: { pac: 46, sho: 33, pas: 56, dri: 55, def: 76, phy: 78 },
    image: "cards/IMG_6199.jpg"
  },
  {
    id: "ryan-kent",
    name: "Ryan Kent",
    overall: 73,
    position: "LW",
    cardType: "Silver",
    team: "Bunnica Rangers",
    country: "England",
    stats: { pac: 86, sho: 68, pas: 68, dri: 77, def: 32, phy: 58 },
    image: "cards/IMG_6201.jpg"
  },
  {
    id: "david-luiz",
    name: "David Luiz",
    overall: 81,
    position: "CB",
    cardType: "Gold",
    team: "Bunnica Rangers",
    country: "Brazil",
    stats: { pac: 68, sho: 64, pas: 74, dri: 73, def: 80, phy: 79 },
    image: "cards/IMG_6202.jpg"
  },
  {
    id: "james-clark",
    name: "James Clark",
    overall: 69,
    position: "GK",
    cardType: "Silver",
    team: "Royal Juice FC",
    country: "Kingdom of Juice",
    stats: { div: 70, han: 66, kic: 65, ref: 72, spe: 43, pos: 68 },
    image: "cards/IMG_6203.jpg"
  },
  {
    id: "tim-ream",
    name: "Tim Ream",
    overall: 79,
    position: "CB",
    cardType: "Gold",
    team: "Fort Cambour",
    country: "Creative",
    stats: { pac: 58, sho: 40, pas: 71, dri: 66, def: 80, phy: 75 },
    image: "cards/IMG_6204.jpg"
  },
  {
    id: "tim-ream-salute-to-service",
    name: "Tim Ream",
    overall: 88,
    position: "CB",
    cardType: "Salute to Service",
    team: "Fort Cambour",
    country: "Creative",
    stats: { pac: 80, sho: 55, pas: 84, dri: 78, def: 91, phy: 89 },
    image: "cards/IMG_6205.jpg"
  },
  {
    id: "ozil",
    name: "Özil",
    overall: 83,
    position: "CM",
    cardType: "Gold",
    team: "New Bordeleaux FC",
    country: "Germany",
    stats: { pac: 68, sho: 73, pas: 85, dri: 83, def: 24, phy: 57 },
    image: "cards/IMG_6208.jpg"
  },
  {
    id: "benito-schnoz",
    name: "Benito Schnoz",
    overall: 74,
    position: "LB",
    cardType: "Silver",
    team: "New Bordeleaux FC",
    country: "Creative",
    stats: { pac: 77, sho: 51, pas: 68, dri: 71, def: 72, phy: 73 },
    image: "cards/IMG_6209.jpg"
  },
  {
    id: "bulter",
    name: "Bülter",
    overall: 72,
    position: "LW",
    cardType: "Silver",
    team: "Union Berlin",
    country: "Arstotzka",
    stats: { pac: 75, sho: 70, pas: 66, dri: 73, def: 34, phy: 71 },
    image: "cards/IMG_6211.jpg"
  },
  {
    id: "hans-friedrich",
    name: "Hans Friedrich",
    overall: 74,
    position: "CB",
    cardType: "Silver",
    team: "Union Berlin",
    country: "Arstotzka",
    stats: { pac: 62, sho: 38, pas: 55, dri: 58, def: 75, phy: 77 },
    image: "cards/IMG_6212.jpg"
  },
  {
    id: "hans-friedrich-cold-war-series",
    name: "Hans Friedrich",
    overall: 81,
    position: "CB",
    cardType: "Cold War Series",
    team: "Union Berlin",
    country: "Arstotzka",
    stats: { pac: 70, sho: 44, pas: 64, dri: 65, def: 83, phy: 85 },
    image: "cards/IMG_6213.jpg"
  },
  {
    id: "lenz",
    name: "Lenz",
    overall: 69,
    position: "LB",
    cardType: "Silver",
    team: "Union Berlin",
    country: "Arstotzka",
    stats: { pac: 73, sho: 52, pas: 64, dri: 67, def: 67, phy: 68 },
    image: "cards/IMG_6214.jpg"
  },
  {
    id: "esua",
    name: "Esua",
    overall: 60,
    position: "RB",
    cardType: "Bronze",
    team: "Survival FC",
    country: "Cameroon",
    stats: { pac: 68, sho: 45, pas: 53, dri: 58, def: 57, phy: 64 },
    image: "cards/IMG_6222.jpg"
  },
  {
    id: "denham",
    name: "Denham",
    overall: 59,
    position: "CB",
    cardType: "Bronze",
    team: "Survival FC",
    country: "Wales",
    stats: { pac: 58, sho: 34, pas: 48, dri: 49, def: 59, phy: 63 },
    image: "cards/IMG_6223.jpg"
  },
  {
    id: "mchugh",
    name: "McHugh",
    overall: 68,
    position: "CDM",
    cardType: "Silver",
    team: "Survival FC",
    country: "Ireland",
    stats: { pac: 54, sho: 55, pas: 61, dri: 60, def: 67, phy: 78 },
    image: "cards/IMG_6226.jpg"
  },
  {
    id: "o-kane",
    name: "O'Kane",
    overall: 59,
    position: "LM",
    cardType: "Bronze",
    team: "Survival FC",
    country: "Ireland",
    stats: { pac: 70, sho: 54, pas: 55, dri: 61, def: 35, phy: 50 },
    image: "cards/IMG_6229.jpg"
  },
  {
    id: "kavanagh",
    name: "Kavanagh",
    overall: 56,
    position: "ST",
    cardType: "Bronze",
    team: "Survival FC",
    country: "Ireland",
    stats: { pac: 62, sho: 55, pas: 46, dri: 55, def: 28, phy: 61 },
    image: "cards/IMG_6230.jpg"
  },
  {
    id: "crellin",
    name: "Crellin",
    overall: 58,
    position: "GK",
    cardType: "Bronze",
    team: "Accrington-Westgate",
    country: "Creative",
    stats: { div: 61, han: 55, kic: 56, ref: 59, spe: 40, pos: 56 },
    image: "cards/IMG_6231.jpg"
  },
  {
    id: "matthews",
    name: "Matthews",
    overall: 59,
    position: "CB",
    cardType: "Bronze",
    team: "Accrington-Westgate",
    country: "Creative",
    stats: { pac: 58, sho: 32, pas: 44, dri: 46, def: 59, phy: 66 },
    image: "cards/IMG_6232.jpg"
  },
  {
    id: "b-woods",
    name: "B. Woods",
    overall: 61,
    position: "CM",
    cardType: "Bronze",
    team: "Accrington-Westgate",
    country: "Creative",
    stats: { pac: 63, sho: 52, pas: 59, dri: 61, def: 56, phy: 58 },
    image: "cards/IMG_6233.jpg"
  },
  {
    id: "j-woods",
    name: "J. Woods",
    overall: 61,
    position: "ST",
    cardType: "Bronze",
    team: "Accrington-Westgate",
    country: "Creative",
    stats: { pac: 67, sho: 61, pas: 48, dri: 59, def: 28, phy: 62 },
    image: "cards/IMG_6234.jpg"
  },
  {
    id: "sparky",
    name: "Sparky",
    overall: 77,
    position: "CAM",
    cardType: "Gold",
    team: "Gibbi Dynamo",
    country: "Germany",
    stats: { pac: 79, sho: 72, pas: 77, dri: 80, def: 42, phy: 68 },
    image: "cards/IMG_6242-web.jpg"
  },
  {
    id: "ernesto",
    name: "Ernesto",
    overall: 37,
    position: "CDM",
    cardType: "Bronze",
    team: "Venice City FC",
    country: "Creative",
    stats: { pac: 28, sho: 31, pas: 35, dri: 32, def: 39, phy: 51 },
    image: "cards/IMG_6244.jpg"
  }
];
