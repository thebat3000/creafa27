/*
 * FORMATIONS
 * Each slot: { pos, x, y } — x/y are % of the pitch (0,0 = top-left, attack at top).
 * Slot order is kept stable-ish across formations (GK first, then back line,
 * midfield, attack) so switching formation keeps players in sensible places.
 */
window.FUT = window.FUT || {};

FUT.formations = {
  "4-4-2": [
    { pos: "GK",  x: 50, y: 86 },
    { pos: "LB",  x: 14, y: 68 }, { pos: "CB", x: 37, y: 72 }, { pos: "CB", x: 63, y: 72 }, { pos: "RB", x: 86, y: 68 },
    { pos: "LM",  x: 14, y: 42 }, { pos: "CM", x: 37, y: 47 }, { pos: "CM", x: 63, y: 47 }, { pos: "RM", x: 86, y: 42 },
    { pos: "ST",  x: 36, y: 16 }, { pos: "ST", x: 64, y: 16 }
  ],
  "4-3-3": [
    { pos: "GK",  x: 50, y: 86 },
    { pos: "LB",  x: 14, y: 68 }, { pos: "CB", x: 37, y: 72 }, { pos: "CB", x: 63, y: 72 }, { pos: "RB", x: 86, y: 68 },
    { pos: "CM",  x: 25, y: 46 }, { pos: "CM", x: 50, y: 50 }, { pos: "CM", x: 75, y: 46 },
    { pos: "LW",  x: 17, y: 20 }, { pos: "ST", x: 50, y: 14 }, { pos: "RW", x: 83, y: 20 }
  ],
  "4-2-3-1": [
    { pos: "GK",  x: 50, y: 86 },
    { pos: "LB",  x: 14, y: 68 }, { pos: "CB", x: 37, y: 72 }, { pos: "CB", x: 63, y: 72 }, { pos: "RB", x: 86, y: 68 },
    { pos: "CDM", x: 36, y: 52 }, { pos: "CDM", x: 64, y: 52 },
    { pos: "LM",  x: 16, y: 31 }, { pos: "CAM", x: 50, y: 33 }, { pos: "RM", x: 84, y: 31 },
    { pos: "ST",  x: 50, y: 12 }
  ],
  "4-1-2-1-2": [
    { pos: "GK",  x: 50, y: 86 },
    { pos: "LB",  x: 14, y: 68 }, { pos: "CB", x: 37, y: 72 }, { pos: "CB", x: 63, y: 72 }, { pos: "RB", x: 86, y: 68 },
    { pos: "CDM", x: 50, y: 55 }, { pos: "CM", x: 25, y: 43 }, { pos: "CM", x: 75, y: 43 },
    { pos: "CAM", x: 50, y: 31 }, { pos: "ST", x: 34, y: 13 }, { pos: "ST", x: 66, y: 13 }
  ],
  "3-5-2": [
    { pos: "GK",  x: 50, y: 86 },
    { pos: "CB",  x: 25, y: 71 }, { pos: "CB", x: 50, y: 74 }, { pos: "CB", x: 75, y: 71 },
    { pos: "LM",  x: 11, y: 44 }, { pos: "CDM", x: 37, y: 53 }, { pos: "CDM", x: 63, y: 53 }, { pos: "RM", x: 89, y: 44 },
    { pos: "CAM", x: 50, y: 33 }, { pos: "ST", x: 35, y: 13 }, { pos: "ST", x: 65, y: 13 }
  ],
  "5-3-2": [
    { pos: "GK",  x: 50, y: 86 },
    { pos: "LWB", x: 10, y: 61 }, { pos: "CB", x: 30, y: 72 }, { pos: "CB", x: 50, y: 75 }, { pos: "CB", x: 70, y: 72 }, { pos: "RWB", x: 90, y: 61 },
    { pos: "CM",  x: 26, y: 43 }, { pos: "CM", x: 50, y: 47 }, { pos: "CM", x: 74, y: 43 },
    { pos: "ST",  x: 35, y: 15 }, { pos: "ST", x: 65, y: 15 }
  ]
};

FUT.DEFAULT_FORMATION = "4-4-2";

/* Positions grouped for the picker's position filter */
FUT.POSITION_ORDER = ["GK","CB","LB","RB","LWB","RWB","CDM","CM","CAM","LM","RM","LW","RW","CF","ST"];

/*
 * LINKS between slots (by slot index above) — who each player "talks to".
 * Chemistry only looks at these neighbours. Lines are drawn for each pair.
 */
FUT.formationLinks = {
  //  0 GK, 1 LB, 2 CB, 3 CB, 4 RB, 5 LM, 6 CM, 7 CM, 8 RM, 9 ST, 10 ST
  "4-4-2": [[0,2],[0,3],[1,2],[2,3],[3,4],[1,5],[4,8],[2,6],[3,7],[5,6],[6,7],[7,8],[5,9],[8,10],[6,9],[7,10],[9,10]],
  //  0 GK, 1 LB, 2 CB, 3 CB, 4 RB, 5 CM, 6 CM, 7 CM, 8 LW, 9 ST, 10 RW
  "4-3-3": [[0,2],[0,3],[1,2],[2,3],[3,4],[1,5],[4,7],[2,6],[3,6],[5,6],[6,7],[1,8],[4,10],[5,8],[7,10],[6,9],[8,9],[9,10]],
  //  0 GK, 1 LB, 2 CB, 3 CB, 4 RB, 5 CDM, 6 CDM, 7 LM, 8 CAM, 9 RM, 10 ST
  "4-2-3-1": [[0,2],[0,3],[1,2],[2,3],[3,4],[1,7],[4,9],[2,5],[3,6],[5,6],[5,7],[6,9],[5,8],[6,8],[7,8],[8,9],[7,10],[8,10],[9,10]],
  //  0 GK, 1 LB, 2 CB, 3 CB, 4 RB, 5 CDM, 6 CM, 7 CM, 8 CAM, 9 ST, 10 ST
  "4-1-2-1-2": [[0,2],[0,3],[1,2],[2,3],[3,4],[2,5],[3,5],[1,6],[4,7],[5,6],[5,7],[6,8],[7,8],[6,9],[7,10],[8,9],[8,10],[9,10]],
  //  0 GK, 1 CB, 2 CB, 3 CB, 4 LM, 5 CDM, 6 CDM, 7 RM, 8 CAM, 9 ST, 10 ST
  "3-5-2": [[0,1],[0,2],[0,3],[1,2],[2,3],[1,4],[3,7],[1,5],[3,6],[2,5],[2,6],[5,6],[4,5],[6,7],[5,8],[6,8],[4,9],[7,10],[8,9],[8,10],[9,10]],
  //  0 GK, 1 LWB, 2 CB, 3 CB, 4 CB, 5 RWB, 6 CM, 7 CM, 8 CM, 9 ST, 10 ST
  "5-3-2": [[0,2],[0,3],[0,4],[1,2],[2,3],[3,4],[4,5],[1,6],[5,8],[2,6],[3,7],[4,8],[6,7],[7,8],[6,9],[8,10],[7,9],[7,10],[9,10]]
};

/*
 * POSITION FIT — positions that are "close enough" (orange) to each other.
 * Exact match = green, listed here = orange, anything else = red.
 */
FUT.RELATED_POSITIONS = {
  GK: [],
  CB: ["CDM"],
  LB: ["LWB"], RB: ["RWB"], LWB: ["LB", "LM"], RWB: ["RB", "RM"],
  CDM: ["CM", "CB"], CM: ["CDM", "CAM"], CAM: ["CM", "CF"],
  LM: ["LW", "LWB"], RM: ["RW", "RWB"], LW: ["LM", "LF"], RW: ["RM", "RF"],
  CF: ["CAM", "ST"], ST: ["CF"]
};
