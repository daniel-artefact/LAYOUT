/* Chainstay layout core: parts library, geometry model, PDF writer. No DOM. */
/* World frame: X = mm behind the BB axis (toward the rear axle), Y = mm from the frame centerline, drive side positive.
   Screen frame (mm): sx = -X (BB to the right), sy = Y (drive side at the bottom). */

var DRIVETRAINS = [
  { id: 'none', brand: '', name: 'None', src: '', rings: [{ label: 'n/a' }] },

  { id: 'grx810-1', use: 'Gravel', brand: 'Shimano', name: 'GRX FC-RX810-1 (1x11)', q: 151, cl: 49.7,
    src: 'Shimano Technical Information v026, C-123 and C-124. Q-factor from the CFF standards table.',
    crank: { d: [59.3, 193.4], n: [60.0, 193.4] },
    zones: [[44.5, 45.9], [44.5, 60.6], [45.4, 33.0]],
    rings: [{ label: '42T', big: [46.7, 88.7] }, { label: '40T', big: [46.7, 84.6] }] },
  { id: 'grx600-1', use: 'Gravel', brand: 'Shimano', name: 'GRX FC-RX600-1 (1x11)', q: 151, cl: 49.7,
    src: 'Shimano Technical Information v026, C-123 and C-124. Q-factor from the CFF standards table.',
    crank: { d: [59.5, 192.1], n: [59.2, 192.3] },
    zones: [[44.5, 62.0]],
    rings: [{ label: '40T', big: [46.7, 84.5] }] },
  { id: 'grx810-2', use: 'Gravel', brand: 'Shimano', name: 'GRX FC-RX810-2 (2x11)', q: 151, cl: 46.9,
    src: 'Shimano Technical Information v026, C-123 and C-124. Q-factor from the CFF standards table.',
    crank: { d: [59.3, 193.4], n: [60.0, 193.4] },
    zones: [[40.4, 32.0], [40.3, 55.7]],
    rings: [{ label: '48-31T', big: [48.5, 99.0], small: [40.3, 66.1] }] },
  { id: 'grx600-11', use: 'Gravel', brand: 'Shimano', name: 'GRX FC-RX600-11 (2x11)', q: 151, cl: 46.9,
    src: 'Shimano Technical Information v026, C-123 and C-124. Q-factor from the CFF standards table.',
    crank: { d: [60.0, 193.4], n: [59.9, 193.8] },
    zones: [[39.1, 55.7]],
    rings: [{ label: '46-30T', big: [48.5, 95.0], small: [40.3, 64.0] }] },
  { id: 'r9100', use: 'Road', brand: 'Shimano', name: 'Dura-Ace FC-R9100 (2x11)', q: 146, cl: 43.5,
    src: 'Shimano Technical Information v026, C-123 and C-124. Q-factor from the CFF standards table.',
    crank: { d: [56.4, 195.5], n: [56.4, 195.5] },
    rings: [
      { label: '55-42T', big: [46.0, 113.1], small: [37.8, 88.2], zones: [[36.3, 46.9], [35.2, 80.2]] },
      { label: '54-42T', big: [46.0, 111.1], small: [37.8, 88.2], zones: [[36.3, 46.9], [35.2, 80.2]] },
      { label: '53-39T', big: [46.0, 109.1], small: [37.8, 82.2], zones: [[36.3, 46.9], [35.2, 74.2]] },
      { label: '52-36T', big: [46.0, 107.1], small: [37.8, 76.1], zones: [[36.3, 46.9], [35.2, 68.2]] },
      { label: '50-34T', big: [46.0, 103.0], small: [37.8, 72.1], zones: [[36.3, 46.9], [35.2, 64.0]] }] },
  { id: 'r8000', use: 'Road', brand: 'Shimano', name: 'Ultegra FC-R8000 (2x11)', q: 146, cl: 43.5,
    src: 'Shimano Technical Information v026, C-123 and C-124. Q-factor from the CFF standards table.',
    crank: { d: [56.9, 191.9], n: [57.4, 191.9] },
    rings: [
      { label: '53-39T', big: [46.0, 109.1], small: [37.8, 82.2], zones: [[36.6, 46.4], [35.4, 71.9]] },
      { label: '52-36T', big: [46.0, 107.1], small: [37.8, 76.1], zones: [[36.6, 46.4], [35.4, 65.9]] },
      { label: '50-34T', big: [46.0, 103.0], small: [37.8, 72.1], zones: [[36.6, 46.4], [35.4, 63.0]] },
      { label: '46-36T', big: [46.0, 95.4], small: [37.8, 76.1], zones: [[36.6, 46.4], [35.4, 65.9]] }] },

  { id: 'sram12-1x', use: 'Road', brand: 'SRAM', name: 'RED / Force 1x AXS, standard (1x12)', q: 145, cl: 45,
    src: 'SRAM 2024 Road Frame Fit Specifications, p. 42.',
    crank: { d: [60, 190], n: [60, 190] },
    zones: [[41.5, 46]],
    rings: [
      { label: '36T', big: [43.4, 76.4] }, { label: '38T', big: [43.4, 80.4] }, { label: '40T', big: [43.4, 84.4] },
      { label: '42T', big: [43.4, 88.5] }, { label: '44T', big: [43.4, 92.5] }, { label: '46T', big: [43.4, 96.6] },
      { label: '48T', big: [43.4, 100.6] }, { label: '50T', big: [43.4, 104.6] }, { label: '52T', big: [43.4, 108.7] },
      { label: '54T', big: [43.4, 112.7] }, { label: '56T', big: [43.4, 116.7] }, { label: '58T', big: [43.4, 120.8] },
      { label: '60T', big: [43.4, 124.8] }] },
  { id: 'sram12-1x-wide', use: 'Gravel', brand: 'SRAM', name: 'RED / Force / Rival 1x AXS Wide (1x12/13)', q: 150, cl: 47.5,
    src: 'SRAM 2024 Road Frame Fit Specifications, p. 43.',
    crank: { d: [62.5, 190], n: [62.5, 190] },
    rings: [
      { label: '38T', big: [45.7, 80.4] }, { label: '40T', big: [45.7, 84.4] }, { label: '42T', big: [45.7, 88.5] },
      { label: '44T', big: [45.7, 92.5] }, { label: '46T', big: [45.7, 96.6] }, { label: '48T', big: [45.7, 100.6] },
      { label: '50T', big: [45.7, 104.6] }] },
  { id: 'sram12-2x', use: 'Road', brand: 'SRAM', name: 'RED / Force / Rival, standard (2x12)', q: 145, cl: 45,
    src: 'SRAM 2024 Road Frame Fit Specifications, p. 41.',
    crank: { d: [60, 190], n: [60, 190] },
    zones: [[37.3, 60.0]],
    rings: [
      { label: '56-43T', big: [47.7, 114.6], small: [39.9, 89.3] }, { label: '54-41T', big: [47.7, 110.6], small: [39.9, 85.5] },
      { label: '52-39T', big: [47.7, 106.4], small: [39.9, 81.5] }, { label: '50-37T', big: [47.7, 102.4], small: [39.9, 77.4] },
      { label: '48-35T', big: [47.7, 98.3], small: [39.9, 73.4] }, { label: '46-33T', big: [47.7, 94.3], small: [39.9, 69.4] }] },
  { id: 'sram12-2x-wide', use: 'Gravel', brand: 'SRAM', name: 'Force / Rival Wide (2x12)', q: 150, cl: 47.5,
    src: 'SRAM 2024 Road Frame Fit Specifications, p. 41.',
    crank: { d: [62.5, 190], n: [62.5, 190] },
    zones: [[39.8, 54.9]],
    rings: [{ label: '43-30T', big: [50.2, 88.2], small: [42.4, 63.3] }] }
];

var TIRES = [
  /* w = the wider of knob width and casing width, od = outside diameter, kd = knob diameter (0 = round body). Measured values from the tire sheet. */
  { id: 'k57', name: '700 x 57 / 29 x 2.2 knobby', w: 57, od: 745, kd: 718 },
  { id: 't50-45', name: '700 x 45 Vittoria Terreno T50 Pro', w: 45, od: 715, kd: 695, note: 'Measured 6/10/26 on LB Aria 25i, 25 internal. Knob 43, casing 45.' },
  { id: 't50-40', name: '700 x 40 Vittoria Terreno T50 Pro', w: 40, od: 705, kd: 690, note: 'Measured 6/10/26 on LB Aria 25i, 25 internal. Knob 40, casing 40.' },
  { id: 'rh-or48', name: '700 x 48 Rene Herse Oracle Ridge', w: 48, od: 725, kd: 697, note: 'Measured 8/20/24 on a GRX wheelset, 25 internal. Knob 48.' },
  { id: 'r35', name: '700 x 35 road', w: 35, od: 695, kd: 0 },
  { id: 'custom', name: 'Custom', w: 57, od: 745, kd: 718 }
];
/* Each dropout's outline is stored relative to its axle index point: the center of the face the hub locates against.
   inset = how far that face sits outboard of the dropout's inside edge (3.5 mm is the usual figure, not a guarantee). */
var DROPOUT_INFO = {
  /* pivot: default stay start point as [mm toward the BB from the axle, offset O in mm outboard of the index face].
     The start point sits on the axle line. The small hole in the ARTE dropouts is a vent, not a reference.
     hood: the face the stay enters, as { u: mm toward the BB from the axle, v: [inner, outer] edges outboard of the index face,
     r: radius of the round hood the stay is mitered to, seen from the side } */
  'arte-udh-26': { name: 'ARTE UDH 26mm', inset: 3.5, pivot: { drive: [0, 16.7], nds: [0, 16.7] }, hood: { u: 26.07, v: [0, 26], r: 19.05 } }, /* from DR - ARTE DS STEEL and DR - ARTE NDS STEEL, 1:1 drawings dated 2026-11-29 */
  'arte-udh-tw': { name: 'ARTE UDH TW', inset: 3.5, pivot: { drive: [0, 14.0], nds: [0, 14.0] }, hood: { u: 26.08, v: [0, 19.5], r: 22 } },
  'plate': { name: 'Generic plate', inset: 0, pivot: { drive: [0, 3], nds: [0, 3] }, hood: { u: 22, v: [0, 6] } }
};
/* Stay models. 'custom' is drawn from your own control points at a constant width.
   A fixed model has its bends and taper built in: d = mm from the tip (the small end, at the dropout),
   ang = degrees toward the frame centerline going from the tip to the BB end, w and h = [d, size] pairs. */
var STAYS = {
  'custom': { name: 'Custom: place your own bends' },
  /* Premade stays below are from the Columbus drawings linked on metal-guru.com (part code in src).
     Bend positions are from the tip. The listing's first angle is taken as the bend nearer the BB, the second as the bend nearer the dropout. */
  'zona-cx': { name: "Zona CX 'S' bend 8/8, 425", fixed: true, len: 425, csW: 16, csH: 30,
    w: [[0, 12.5], [290, 16]], h: [[0, 12.5], [290, 30]],
    bends: [{ d: 150, ang: -8, clr: 320 }, { d: 310, ang: 8, clr: 320 }],
    src: 'Columbus ZON114OV425133CR: 425 long, R320 bends of 8 and 8 degrees at 150 and 310 from the tip.' },
  'zona-mtb': { name: "Zona MTB 'S' bend 12/8, 425", fixed: true, len: 425, csW: 16, csH: 30,
    w: [[0, 12.5], [290, 16]], h: [[0, 12.5], [290, 30]],
    bends: [{ d: 150, ang: -8, clr: 320 }, { d: 310, ang: 12, clr: 320 }],
    src: 'Columbus ZON114OV425133: 425 long, R320 bends at 150 (8 degrees) and 310 (12 degrees) from the tip.' },
  'zona-road': { name: "Zona Road 'S' bend 4/8, 425", fixed: true, len: 425, csW: 16, csH: 30,
    w: [[0, 12.5], [290, 16]], h: [[0, 12.5], [290, 30]],
    bends: [{ d: 150, ang: -8, clr: 320 }, { d: 310, ang: 4, clr: 320 }],
    src: 'Columbus ZON114OV425133E: 425 long, R320 bends at 150 (8 degrees) and 310 (4 degrees) from the tip.' },
  'zona-29': { name: "Zona 29 'S' bend 12/8, 440", fixed: true, len: 440, csW: 16, csH: 30,
    w: [[0, 12.5], [290, 16]], h: [[0, 12.5], [290, 30]],
    bends: [{ d: 150, ang: -8, clr: 230 }, { d: 345, ang: 12, clr: 230 }],
    src: 'Columbus ZON114OV44029: 440 long, R230 bends at 150 (8 degrees) and 345 (12 degrees) from the tip.' },
  'life-cx': { name: "Life CX 'S' bend 8/8, 410", fixed: true, len: 410, csW: 16, csH: 30,
    w: [[0, 12.5], [290, 16]], h: [[0, 12.5], [290, 30]],
    bends: [{ d: 150, ang: -8, clr: 320 }, { d: 310, ang: 8, clr: 320 }],
    src: 'Columbus SLF114OV410001CR: 410 long, R320 bends of 8 and 8 degrees at 150 and 310 from the tip.' },
  'life-road': { name: "Life Road 'S' bend 4/8, 410", fixed: true, len: 410, csW: 16, csH: 30,
    w: [[0, 12.5], [290, 16]], h: [[0, 12.5], [290, 30]],
    bends: [{ d: 150, ang: -8, clr: 320 }, { d: 310, ang: 4, clr: 320 }],
    src: 'Columbus SLF114OV410001133E: 410 long, R320 bends at 150 (8 degrees) and 310 (4 degrees) from the tip.' },
  'life-st-road': { name: "Life Short Taper Road 'S' bend 4/8, 410", fixed: true, len: 410, csW: 16, csH: 30,
    w: [[0, 13.2], [80, 16]], h: [[0, 13.2], [80, 30]],
    bends: [{ d: 150, ang: -8, clr: 320 }, { d: 310, ang: 4, clr: 320 }],
    src: 'Columbus SLF114OV410133E: 410 long, 80 taper to a 13.2 tip, R320 bends at 150 (8 degrees) and 310 (4 degrees) from the tip.' },
  'life-st-cx': { name: "Life Short Taper CX 'S' bend 8/8, 410", fixed: true, len: 410, csW: 16, csH: 30,
    w: [[0, 13.2], [80, 16]], h: [[0, 13.2], [80, 30]],
    bends: [{ d: 150, ang: -8, clr: 320 }, { d: 310, ang: 8, clr: 320 }],
    src: 'Metal Guru listing (80 taper, 13.2 tip) with the Life CX drawing SLF114OV410001CR for the bends: R320, 8 and 8 degrees at 150 and 310 from the tip.' },
  /* Added 2026-11-29 from the Columbus drawings read on screen. On these drawings the bends are dimensioned from the tip and alternate direction. */
  'zona-29-triple': { name: "Zona 29 triple bend 15/15/7, 470", fixed: true, len: 470, csW: 16, csH: 30,
    w: [[0, 12.5], [290, 16]], h: [[0, 12.5], [290, 30]],
    bends: [{ d: 150, ang: -7, clr: 230 }, { d: 330, ang: 15, clr: 230 }, { d: 420, ang: -15, clr: 230 }],
    src: 'Columbus ZON114OV47029: 470 long, R230 bends at 150 (7 degrees), 330 (15 degrees) and 420 (15 degrees) from the tip. Also sold in a 1.2 wall heavy duty version.' },
  'zona-fat': { name: "Zona FAT 'S' bend 20/7, 470", fixed: true, len: 470, csW: 20, csH: 27.5,
    w: [[0, 12.5], [290, 20]], h: [[0, 12.5], [290, 27.5]],
    bends: [{ d: 150, ang: -7, clr: 150 }, { d: 350, ang: 20, clr: 230 }],
    src: 'Columbus ZON114OV470FAT: 470 long, 20 x 27.5 oval, bends at 150 (R150, 7 degrees) and 350 (R230, 20 degrees) from the tip.' },
  'life-disc-road': { name: "Life Disc Road 'S' bend 7/15, 450", fixed: true, len: 450, csW: 16, csH: 30,
    w: [[0, 16], [150, 16]], h: [[0, 16], [150, 30]],
    bends: [{ d: 100, ang: -15, clr: 230 }, { d: 230, ang: 7, clr: 230 }],
    src: 'Columbus SLF114OV450DX: 450 long, 150 taper to a 16 tip, R230 bends at 100 (15 degrees) and 230 (7 degrees) from the tip.' },
  'life-disc-gravel': { name: "Life Disc Gravel 3 bend 10/7/15, 450", fixed: true, len: 450, csW: 16, csH: 30,
    w: [[0, 16], [150, 16]], h: [[0, 16], [150, 30]],
    bends: [{ d: 100, ang: -15, clr: 230 }, { d: 230, ang: 7, clr: 230 }, { d: 360, ang: -10, clr: 320 }],
    src: 'Columbus SLF114OV450DX001: 450 long, 150 taper to a 16 tip, bends at 100 (R230, 15 degrees), 230 (R230, 7 degrees) and 360 (R320, 10 degrees) from the tip.' },
  /* Reynolds, from the drawings on firsthand.bike, read on screen. Those drawings dimension the bends from the BB end and give NO bend radius:
     clr 230 is an assumption. A bend near the BB is taken as +, a bend near the dropout as -, like the Columbus S bends.
     dimples: a factory indent, d = mm from the tip to its center; it travels with the tube. */
  'rey-ror-12': { name: 'Reynolds 22.2 round-oval-round single bend 12, 450', brand: 'Reynolds', fixed: true, len: 450, csW: 22.2, csH: 22.2,
    w: [[0, 13], [25, 13], [310, 17.5], [345, 22.2]], h: [[0, 13], [25, 13], [310, 26.3], [345, 22.2]],
    bends: [{ d: 305, ang: 12, clr: 230 }],
    src: 'Reynolds FX5528L (631), FX3526L (853), FC1526 (525), FX2526 (725): 450 long, about 12 degrees at 305 from the tip, 22.2 round for 105 at the BB, oval minor axis 17.5, 13 tip. Oval height 26.3 is worked out from the 22.2 round, not on the drawing.' },
  'rey-oval-db-631': { name: 'Reynolds 631/853 oval double bend 9/6, 450', brand: 'Reynolds', fixed: true, len: 450, csW: 17, csH: 30.5,
    w: [[0, 13], [310, 17]], h: [[0, 13], [310, 30.5]],
    bends: [{ d: 225, ang: -6, clr: 230 }, { d: 345, ang: 9, clr: 230 }],
    src: 'Reynolds FX5535 (631), FX3535 (853): 450 long, 30.5 x 17 oval for 140 at the BB, 9 degrees at 105 and 6 degrees at 225 from the BB end.' },
  'rey-oval-db-525': { name: 'Reynolds 525/725 oval double bend 9/6, 450', brand: 'Reynolds', fixed: true, len: 450, csW: 17.25, csH: 29,
    w: [[0, 13], [310, 17.25]], h: [[0, 13], [310, 29]],
    bends: [{ d: 225, ang: -6, clr: 230 }, { d: 345, ang: 9, clr: 230 }],
    src: 'Reynolds FC1535 (525), FX2535 (725): 450 long, 29 x 17.25 oval for 140 at the BB, 9 degrees at 105 and 6 degrees at 225 from the BB end.' },
  'rey-oval-db-dimple': { name: 'Reynolds 631/853 oval double bend 10/8, dimpled, 450', brand: 'Reynolds', fixed: true, len: 450, csW: 17, csH: 30.5,
    w: [[0, 13], [310, 17]], h: [[0, 13], [310, 30.5]],
    bends: [{ d: 215, ang: -8, clr: 230 }, { d: 345, ang: 10, clr: 230 }],
    dimples: [{ d: 345, dia: 130, depth: 5, edge: 'in' }],
    src: 'Reynolds FX5540 (631), FX3540 (853): 450 long, 30.5 x 17 oval, 10 degrees at 105 and 8 degrees at 235 from the BB end. Indent centered 105 from the BB end, 40 long between centers, pressed to 12 across the flats (5 deep).' },
  'rey-oval-sb-631': { name: 'Reynolds 631 oval single bend 8, 450', brand: 'Reynolds', fixed: true, len: 450, csW: 17, csH: 30.5,
    w: [[0, 13], [295, 17]], h: [[0, 13], [295, 30.5]],
    bends: [{ d: 345, ang: 8, clr: 230 }],
    src: 'Reynolds FX5530 (631): 450 long, 30.5 x 17 oval for 145 to 165 at the BB, 8 degrees at 105 from the BB end.' },
  'rey-oval-sb-853': { name: 'Reynolds 853 oval single bend 5, 450', brand: 'Reynolds', fixed: true, len: 450, csW: 17, csH: 30.5,
    w: [[0, 13], [350, 17]], h: [[0, 13], [350, 30.5]],
    bends: [{ d: 360, ang: 5, clr: 230 }],
    src: 'Reynolds FX3530 (853): 450 long, 30.5 x 17 oval for 100 at the BB, 5 degrees at 90 from the BB end.' },
  'rey-oval-sb-525': { name: 'Reynolds 525/725 oval single bend 8, 450', brand: 'Reynolds', fixed: true, len: 450, csW: 17.25, csH: 29,
    w: [[0, 13], [310, 17.25]], h: [[0, 13], [310, 29]],
    bends: [{ d: 345, ang: 8, clr: 230 }],
    src: 'Reynolds FC1530 (525), FX2530 (725): 450 long, 29 x 17.25 oval for 140 at the BB, 8 degrees at 105 from the BB end.' },
  'rey-931-ror-10': { name: 'Reynolds 931 round-oval-round single bend 10, 420', brand: 'Reynolds', fixed: true, len: 420, csW: 22.2, csH: 22.2,
    w: [[0, 15], [50, 15], [240, 17.5], [270, 22.2]], h: [[0, 15], [50, 15], [240, 26.3], [270, 22.2]],
    bends: [{ d: 330, ang: 10, clr: 230 }],
    src: 'Reynolds FS3526 (931): 420 long, about 10 degrees at 325 to 335 from the tip, 22.2 round for 150 at the BB, 15 tip. The oval size is not on the drawing: 17.5 x 26.3 is borrowed from the other round-oval-round stays.' }
};
function profAt(pairs, d) {
  if (d <= pairs[0][0]) return pairs[0][1];
  for (var i = 1; i < pairs.length; i++) if (d <= pairs[i][0]) { var a = pairs[i - 1], b = pairs[i]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); }
  return pairs[pairs.length - 1][1];
}
/* Brake mounts. Flat mount bosses sit on the non-drive stay, located from the non-drive axle point:
   inboard = mm inboard of the hub index face, first = mm from the axle toward the BB to the nearer boss, pitch = boss spacing. */
var BRAKES = {
  'none': { name: 'None' },
  'fm140': { name: 'Flat mount 140/160', inboard: 7.05, first: 36.5, pitch: 34 },
  'fm160': { name: 'Flat mount 160/180', inboard: 7.05, first: 45, pitch: 34 }
};
/* FM BOSS - SHORT V2, top view: 16 wide x 17.5 long obround with a 5.2 x 8.7 slot */
var FM_BOSS = { w: 16, l: 17.5, slotW: 5.2, slotL: 8.7 };
var RING_W = 8; /* drawn chainring width, as in the CS SUB drawing */

var DEFAULT_STATE = {
  cs: 420, old: 142, bbOD: 38, bbW: 68,
  dropout: 'arte-udh-tw',
  tire: 'r35', tw: 35, tod: 695, tkd: 0, clr: 6,
  dt: 'grx810-1', ring: 0, showZones: true, showDims: true, showClear: true,
  showStay: true, symmetric: true, vertical: false, hideMenu: false, csLock: false, brake: 'none', stay: 'custom', lastStock: '', csW: 16, csH: 30, taper: false, taperLen: 290, taperTip: 12.5,
  /* chain: dropout point (auto center, or manual offset o and angle ang), bend points, BB point (gap = stay outer edge to shell face).
     Points are in a mirrored frame: x = mm behind the BB axis, v = mm outboard of the frame centerline.
     lp = position locked, la = angle held at a degrees. */
  chainD: { auto: true, o: 16.7, ang: 8, pts: [{ x: 222, v: 60, clr: 230 }], gap: 3, bbLock: false },
  chainN: { auto: true, o: 16.7, ang: 8, pts: [{ x: 222, v: 60, clr: 230 }], gap: 3, bbLock: false },
  dimplesD: [], dimplesN: [],
  paper: 'letter', showTiles: false
};

var PAPERS = {
  letter: { name: 'Letter (tiled)', w: 279.4, h: 215.9 },
  a4: { name: 'A4 (tiled)', w: 297, h: 210 },
  tabloid: { name: 'Tabloid 11 x 17 (tiled)', w: 431.8, h: 279.4 },
  a3: { name: 'A3 (tiled)', w: 420, h: 297 },
  single: { name: 'Single sheet (plotter)', w: 0, h: 0 }
};

function fmt(v) { var s = (Math.round(v * 10) / 10).toFixed(1); return s.replace(/\.0$/, ''); }

/* Tire section in the chainstay plane, as a function of r = distance from the rear axle.
   Follows the construction in the CS SUB drawing:
   - casing: circle of diameter W with its top at OD/2
   - clearance: half-width W/2 + c up to r = KD/2, then an arc through that corner and the crown at OD/2 + c
   - knob body: the same arc moved in by c, meeting half-width W/2 */
function tireGeom(s) {
  var W = s.tw, c = s.clr, Ro = s.tod / 2, Rc = Ro - W / 2, g = { W: W, c: c, Ro: Ro, Rc: Rc };
  if (s.tkd > 0 && s.tkd / 2 < Ro + c && s.tkd / 2 > Rc) {
    var Rk = s.tkd / 2, a = W / 2 + c, top = Ro + c;
    var r0 = (top * top - Rk * Rk - a * a) / (2 * (top - Rk));
    g.knob = true; g.Rk = Rk; g.r0 = r0; g.Rcl = top - r0; g.Rt = g.Rcl - c;
    g.rCorner = g.Rt > W / 2 ? r0 + Math.sqrt(g.Rt * g.Rt - W * W / 4) : Rk;
    if (g.rCorner < Rc) g.rCorner = Rc;
  }
  return g;
}
/* half-width of the body (off = 0) or clearance envelope (off = c) at radius r from the axle */
function tireHalf(g, r, clear) {
  var off = clear ? g.c : 0, R = g.W / 2 + off;
  if (r <= g.Rc) { var d = g.Rc - r; return d < R ? Math.sqrt(R * R - d * d) : 0; }
  if (!g.knob) { var e = r - g.Rc; return e < R ? Math.sqrt(R * R - e * e) : 0; }
  var Ra = clear ? g.Rcl : g.Rt, rc = clear ? g.Rk : g.rCorner;
  if (r <= rc) return R;
  var f = r - g.r0; return f < Ra ? Math.min(R, Math.sqrt(Ra * Ra - f * f)) : 0;
}
function tireOutline(g, clear) { /* closed polyline in (r, y) */
  var off = clear ? g.c : 0, R = g.W / 2 + off, pts = [], i, a;
  for (i = 0; i <= 90; i++) { a = Math.PI * i / 90; pts.push([g.Rc - R * Math.sin(a), -R * Math.cos(a)]); } /* lower half, -y to +y */
  if (!g.knob) {
    for (i = 1; i < 90; i++) { a = Math.PI * i / 90; pts.push([g.Rc + R * Math.sin(a), R * Math.cos(a)]); }
  } else {
    var Ra = clear ? g.Rcl : g.Rt, rc = clear ? g.Rk : g.rCorner;
    var a0 = Math.asin(Math.min(1, R / Ra));
    pts.push([rc, R]);
    for (i = 1; i < 60; i++) { a = a0 - 2 * a0 * i / 60; pts.push([g.r0 + Ra * Math.cos(a), Ra * Math.sin(a)]); }
    pts.push([rc, -R]);
  }
  pts.push(pts[0].slice());
  return pts;
}

/* where the stay's centerline meets the BB shell, given the last point L and the edge gap */
function chainEnd(s, L, gap) {
  var hw = s.csW / 2, T = s.bbW / 2 - gap, R = s.bbOD / 2, phi = 0, Ev = T - hw;
  for (var k = 0; k < 12; k++) { Ev = T - hw / Math.cos(phi); phi = Math.atan2(L[1] - Ev, L[0] - R); }
  return Ev;
}
/* the edge gap that results when the last section leaves L at phi degrees */
function chainGap(s, L, phiDeg) {
  var p = phiDeg * Math.PI / 180, Ev = L[1] - Math.tan(p) * (L[0] - s.bbOD / 2);
  return s.bbW / 2 - (Ev + s.csW / 2 / Math.cos(p));
}
function chainDir(a, b) { return Math.atan2(-(b[1] - a[1]), -(b[0] - a[0])) * 180 / Math.PI; }
function chainParams(s, sfx) {
  var C = s['chain' + sfx], P0 = [s.cs, s.old / 2 + C.o], n = C.pts.length;
  var L = n ? [C.pts[n - 1].x, C.pts[n - 1].v] : P0, E = [s.bbOD / 2, chainEnd(s, L, C.gap)];
  var all = [P0].concat(C.pts.map(function (p) { return [p.x, p.v]; })).concat([E]), phis = [], lens = [], bends = [], acc = 0;
  for (var i = 0; i < all.length - 1; i++) { phis.push(chainDir(all[i], all[i + 1])); lens.push(Math.sqrt(Math.pow(all[i + 1][0] - all[i][0], 2) + Math.pow(all[i + 1][1] - all[i][1], 2))); }
  for (var j = 0; j < n; j++) { acc += lens[j]; bends.push({ s: acc, clr: C.pts[j].clr, ang: phis[j + 1] - phis[j] }); }
  return { O: C.o, th1: phis[0], bends: bends, all: all, phis: phis, lens: lens, n: n, cut: C.cut || 0 };
}

function dominated(z, all) {
  for (var i = 0; i < all.length; i++) { var o = all[i]; if (o !== z && o[0] <= z[0] && o[1] >= z[1] && (o[0] < z[0] || o[1] > z[1])) return true; }
  return false;
}

function buildModel(s, dropLib) {
  var prims = [], checks = [];
  var VERT = !!s.vertical;
  function P(X, Y) { return VERT ? [Y, X] : [-X, Y]; } /* vertical: BB at the top, drive side to the right */
  function path(cls, pts, closed) { prims.push({ k: 'path', cls: cls, pts: pts.map(function (p) { return P(p[0], p[1]); }), closed: !!closed }); }
  function rect(cls, X0, X1, Y0, Y1) { path(cls, [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], true); }
  /* o: screen-space nudges. dx, dy apply in the horizontal layout; vdx, vdy and anchor va apply in the vertical one */
  function text(cls, X, Y, str, size, anchor, o) {
    o = o || {}; var p = P(X, Y);
    prims.push({ k: 'text', cls: cls, x: p[0] + (VERT ? (o.vdx || 0) : (o.dx || 0)), y: p[1] + (VERT ? (o.vdy || 0) : (o.dy || 0)), s: str, size: size || 3, anchor: (VERT && o.va) || anchor || 'middle' });
  }
  function arrow(X, Y, dx, dy) { /* tip at X,Y pointing along (dx,dy) in world */
    var L = 2.4, h = 0.45, bx = X - dx * L, by = Y - dy * L;
    prims.push({ k: 'path', cls: 'dimfill', closed: true, pts: [P(X, Y), P(bx - dy * h, by + dx * h), P(bx + dy * h, by - dx * h)] });
  }
  function dimX(Xa, Xb, Yd, Ya, Yb, label) {
    var sg = function (y) { return Yd >= y ? 1 : -1; };
    path('dim', [[Xa, Ya + sg(Ya) * 1], [Xa, Yd + sg(Ya) * 1.5]]); path('dim', [[Xb, Yb + sg(Yb) * 1], [Xb, Yd + sg(Yb) * 1.5]]);
    path('dim', [[Xa, Yd], [Xb, Yd]]);
    var d = Xb > Xa ? 1 : -1; arrow(Xa, Yd, -d, 0); arrow(Xb, Yd, d, 0);
    text('dimtext', (Xa + Xb) / 2, Yd, label, 3, 'middle', { dy: -1.2, va: Yd >= 0 ? 'start' : 'end', vdx: Yd >= 0 ? 1.5 : -1.5, vdy: 1 });
  }
  function dimY(Ya, Yb, Xd, Xa, Xb, label, side) {
    var sg = function (x) { return Xd >= x ? 1 : -1; };
    path('dim', [[Xa + sg(Xa) * 1, Ya], [Xd + sg(Xa) * 1.5, Ya]]); path('dim', [[Xb + sg(Xb) * 1, Yb], [Xd + sg(Xb) * 1.5, Yb]]);
    path('dim', [[Xd, Ya], [Xd, Yb]]);
    var d = Yb > Ya ? 1 : -1; arrow(Xd, Ya, 0, -d); arrow(Xd, Yb, 0, d);
    /* side: 'r' puts the label to the screen right of the line (smaller X), 'l' to the left */
    text('dimtext', Xd, (Ya + Yb) / 2, label, 3, side === 'l' ? 'end' : 'start', { dx: side === 'l' ? -1.5 : 1.5, dy: 1, va: 'middle', vdy: -1.2 });
  }

  var CS = s.cs, old = s.old, bbR = s.bbOD / 2, bbH = s.bbW / 2;
  var dt = DRIVETRAINS.filter(function (d) { return d.id === s.dt; })[0] || DRIVETRAINS[0];
  var ring = dt.rings[Math.min(s.ring, dt.rings.length - 1)] || {};
  var hasDT = !!dt.crank;
  if (hasDT) { /* where the two crank arms differ, both sides use the more constraining one: the closer inner face and the longer reach */
    var cIn = Math.min(dt.crank.d[0], dt.crank.n[0]), cReach = Math.max(dt.crank.d[1], dt.crank.n[1]), dt0 = dt;
    dt = {}; for (var dk0 in dt0) dt[dk0] = dt0[dk0];
    dt.crank = { d: [cIn, cReach], n: [cIn, cReach] };
  }
  var qH = hasDT ? (dt.q ? dt.q / 2 : dt.crank.d[0] + 15) : 0;
  var ext = Math.max(old / 2 + 26, bbH + 8, qH + 2);

  /* centerlines */
  path('center', [[-(bbR + 14), 0], [CS + 26, 0]]);
  path('center', [[0, -(bbH + 10)], [0, bbH + 10]]);
  path('center', [[CS, -old / 2], [CS, old / 2]]);

  /* BB shell */
  path('frame', [[bbR, -bbH], [-bbR, -bbH], [-bbR, bbH], [bbR, bbH]]); /* the rear edge is drawn after the stays, which cover part of it */
  var bbCuts = [];
  text('label', -(bbR + 4), -(bbH + 2), 'BB shell ' + fmt(s.bbW) + ' x Ø' + fmt(s.bbOD), 3, 'start', { va: 'end', vdy: 6 });

  /* dropouts */
  var dl = dropLib[s.dropout];
  [['drive', 1], ['nds', -1]].forEach(function (sd) {
    if (dl) {
      dl[sd[0]].forEach(function (pl) {
        var pts = []; for (var i = 1; i < pl.length; i += 2) pts.push([CS - pl[i], sd[1] * (old / 2 + pl[i + 1])]);
        path(pl[0] ? 'frame' : 'framethin', pts);
      });
    } else {
      rect('frame', CS - 22, CS + 12, sd[1] * old / 2, sd[1] * (old / 2 + 6));
    }
    path('framethin', [[CS - 9, sd[1] * old / 2], [CS + 9, sd[1] * old / 2]]);
  });

  /* flat mount bosses sit on top of the non-drive stay, so the stay's lines under them are drawn dotted */
  var bkc = BRAKES[s.brake], bosses = [];
  if (bkc && bkc.first) [bkc.first, bkc.first + bkc.pitch].forEach(function (dx) { bosses.push([CS - dx, -(old / 2 - bkc.inboard)]); });
  function underBoss(X, Y) {
    var r = FM_BOSS.w / 2, h = (FM_BOSS.l - FM_BOSS.w) / 2;
    for (var i = 0; i < bosses.length; i++) { var dx = Math.abs(X - bosses[i][0]), dy = Math.abs(Y - bosses[i][1]); if (dy <= h ? dx <= r : dx * dx + (dy - h) * (dy - h) <= r * r) return true; }
    return false;
  }
  function coverPath(cls, pts) { /* like path(), but any part under a boss becomes a dotted hidden line */
    if (!bosses.length) { path(cls, pts); return; }
    var run = [pts[0]], hid = underBoss(pts[0][0], pts[0][1]), reach = FM_BOSS.l;
    function flush(next) { if (run.length > 1) path(hid ? 'ghost' : cls, run); run = [next]; }
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], near = bosses.some(function (q) { return Math.min(a[0], b[0]) < q[0] + reach && Math.max(a[0], b[0]) > q[0] - reach && Math.min(a[1], b[1]) < q[1] + reach && Math.max(a[1], b[1]) > q[1] - reach; });
      var n = near ? Math.max(1, Math.ceil(Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)) / 0.25)) : 1;
      for (var k = 1; k <= n; k++) {
        var p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], h2 = underBoss(p[0], p[1]);
        if (h2 !== hid) { run.push(p); flush(p); hid = h2; } else if (k === n || n > 1 && k % 8 === 0) run.push(p);
      }
    }
    if (run.length > 1) path(hid ? 'ghost' : cls, run);
  }

  /* chainstays: start at the dropout pivot (offset O from the index face), leave at theta 1 from the centerline,
     then any bends. A bend is { s, clr, ang }: s = distance along the stay from the pivot to the bend vertex (where the two
     straight centerlines cross), clr = centerline radius, ang = degrees, positive toward the frame centerline. */
  var stays = {};
  if (s.showStay) {
    var di = DROPOUT_INFO[s.dropout] || DROPOUT_INFO.plate, hw = s.csW / 2, prof = STAYS[s.stay] || STAYS.custom;
    /* a custom stay can taper to a round tip: same taper model as the stock stays, with the tip cut back before the dropout miter */
    if (!prof.fixed && s.taper) { var tl = Math.max(1, s.taperLen || 0), td = Math.max(1, s.taperTip || 0); prof = { tipcut: true, w: [[0, Math.min(td, s.csW)], [tl, s.csW]], h: [[0, Math.min(td, s.csH)], [tl, s.csH]] }; }
    else if (prof.fixed) prof = Object.assign({ tipcut: true }, prof);
    /* the control points are the design; offset, angles and distances are worked out from them */
    var cpD = chainParams(s, 'D'), cpN = s.symmetric ? cpD : chainParams(s, 'N');
    [['drive', 1, cpD.O, cpD.th1, cpD.bends, s.dimplesD, cpD], ['nds', -1, cpN.O, cpN.th1, cpN.bends, s.symmetric ? s.dimplesD : s.dimplesN, cpN]].forEach(function (sd) {
      var side = sd[1], O = sd[2], pu = di.pivot[sd[0]][0], Xa = CS - di.hood.u, Xb = bbR;
      var bends = (sd[4] || []).map(function (b, i) { return { s: b.s, clr: b.clr, ang: b.ang, i: i }; }).sort(function (a, b) { return a.s - b.s; });
      function dirOf(phi) { return [-Math.cos(phi), -side * Math.sin(phi)]; }
      function nrm(d) { return [-d[1], d[0]]; }
      function onLine(P0, d, X, off) { var n = nrm(d), ox = P0[0] + n[0] * off, oy = P0[1] + n[1] * off, t = (X - ox) / d[0]; return [X, oy + d[1] * t]; }
      var P = [CS - pu, side * (old / 2 + O)], phi = sd[3] * Math.PI / 180, V = P, sPrev = 0, d0 = dirOf(phi);
      var info = [], legs = [], arcs = [];
      bends.forEach(function (b) {
        var d1 = dirOf(phi), beta = b.ang * Math.PI / 180, d2 = dirOf(phi + beta), len = b.s - sPrev;
        var Vn = [V[0] + d1[0] * len, V[1] + d1[1] * len], T = b.clr * Math.tan(Math.abs(beta) / 2), arc = [];
        info[b.i] = { vx: Vn[0], vy: Vn[1], x0: V[0], s0: sPrev, cos: Math.cos(phi), T: T, order: legs.length, s: b.s };
        legs.push({ x0: V[0], y0: V[1], x1: Vn[0], y1: Vn[1], d: d1, phi: phi * 180 / Math.PI, s0: sPrev, len: len, Tend: T, bend: legs.length ? bends[legs.length - 1].i : -1 });
        if (Math.abs(beta) < 1e-9) arc.push({ p: Vn, d: d1, s: b.s });
        else {
          var A = [Vn[0] - d1[0] * T, Vn[1] - d1[1] * T], n1 = nrm(d1), sg = (n1[0] * d2[0] + n1[1] * d2[1]) > 0 ? 1 : -1;
          var C = [A[0] + sg * n1[0] * b.clr, A[1] + sg * n1[1] * b.clr], steps = Math.max(2, Math.ceil(Math.abs(b.ang) / 0.5));
          for (var i = 0; i <= steps; i++) { var d = dirOf(phi + beta * i / steps), n = nrm(d); arc.push({ p: [C[0] - sg * n[0] * b.clr, C[1] - sg * n[1] * b.clr], d: d, mark: i === 0 || i === steps, s: b.s - T + 2 * T * i / steps }); }
        }
        arcs.push(arc); V = Vn; sPrev = b.s; phi += beta;
      });
      var dE = dirOf(phi), endPt = onLine(V, dE, Xb, 0);
      legs.push({ x0: V[0], y0: V[1], x1: endPt[0], y1: endPt[1], d: dE, phi: phi * 180 / Math.PI, s0: sPrev, len: Math.sqrt(Math.pow(endPt[0] - V[0], 2) + Math.pow(endPt[1] - V[1], 2)), Tend: 0, bend: legs.length ? bends[legs.length - 1].i : -1 });
      legs.forEach(function (L, k) { L.ua = k === 0 ? (Xa - L.x0) / L.d[0] : legs[k - 1].Tend; L.ub = L.len - L.Tend; });

      /* dimples: { s, dia, depth, edge }. A round former of that diameter pressed into one edge to that depth.
         s runs along the stay from the pivot, like a bend. edge 'in' = the edge facing the tire. Each stays on its own straight leg. */
      /* a stock stay can come with factory indents: they sit a fixed distance from the tip, so they move with the tube when the tip is cut */
      var dsrc = (sd[5] || []).concat(prof.fixed && prof.dimples ? prof.dimples.map(function (f) { return { s: legs[0].ua - (sd[6].cut || 0) + f.d, dia: f.dia, depth: f.depth, edge: f.edge, ds: true, nds: true, factory: true }; }) : []);
      var dimples = dsrc.map(function (q, i) {
        var k = 0; legs.forEach(function (L, j) { if (q.s >= L.s0) k = j; });
        /* with symmetric stays, a dimple can be on the drive side, the non-drive side, or both */
        var active = !s.symmetric || (side > 0 ? q.ds !== false : q.nds !== false);
        var L = legs[k], u = q.s - L.s0, R = Math.max(q.dia / 2, 1), dep = active ? Math.max(0, Math.min(q.depth, s.csW - 2, R)) : 0;
        return { i: i, leg: k, u: u, R: R, dep: dep, a: Math.sqrt(Math.max(0, 2 * R * dep - dep * dep)), sign: (q.edge === 'out' ? -1 : 1) * side,
          x: L.x0 + L.d[0] * u, y: L.y0 + L.d[1] * u, s: q.s, x0: L.x0, s0: L.s0, cos: Math.cos(L.phi * Math.PI / 180) };
      });
      var dOrder = dimples.filter(function (q) { return !dsrc[q.i].factory; }).sort(function (a, b) { return a.s - b.s; }); dOrder.forEach(function (q, j) { q.order = j; });
      function depthAt(sv, sign) { /* deepest dimple on this edge at distance sv along the stay */
        var dmax = 0; dimples.forEach(function (q) { var w = sv - q.s; if (q.sign === sign && Math.abs(w) < q.a) dmax = Math.max(dmax, Math.sqrt(q.R * q.R - w * w) - (q.R - q.dep)); }); return dmax;
      }
      /* half-width seen from above at distance sv along the stay; a tapered model is narrower toward the tip */
      var sHood = legs[0].ua, lastL = legs[legs.length - 1], sEnd = lastL.s0 + lastL.ub;
      /* a premade stay can have its tip cut back: cut = mm removed from the tip before the dropout miter */
      var cut = prof.tipcut ? (sd[6].cut || 0) : 0;
      function hwAt(sv) { return prof.w ? profAt(prof.w, sv - sHood + cut) / 2 : hw; }
      var knees = prof.w ? prof.w.map(function (p) { return sHood + p[0] - cut; }) : [];
      function edge(sign) {
        var pts = [onLine(P, d0, Xa, sign * hwAt(sHood))];
        legs.forEach(function (L, k) {
          var n = nrm(L.d), us = [];
          knees.forEach(function (sk) { var u = sk - L.s0; if (u > L.ua + 0.01 && u < L.ub - 0.01) us.push([u, depthAt(sk, sign)]); });
          dimples.forEach(function (q) {
            if (q.sign !== sign || q.dep <= 0) return;
            var uc = q.s - L.s0, lo = Math.max(L.ua, uc - q.a), hi = Math.min(L.ub, uc + q.a), N = Math.max(8, Math.ceil((hi - lo) / 2));
            for (var j = 0; j <= N && hi > lo; j++) { var u = lo + (hi - lo) * j / N; us.push([u, depthAt(L.s0 + u, sign)]); }
          });
          us.sort(function (a, b) { return a[0] - b[0]; });
          us.forEach(function (p) { var o = sign * (hwAt(L.s0 + p[0]) - p[1]); pts.push([L.x0 + L.d[0] * p[0] + n[0] * o, L.y0 + L.d[1] * p[0] + n[1] * o]); });
          if (k < arcs.length) arcs[k].forEach(function (q) { var m = nrm(q.d), o2 = sign * (hwAt(q.s) - depthAt(q.s, sign)); pts.push([q.p[0] + m[0] * o2, q.p[1] + m[1] * o2]); });
        });
        pts.push(onLine(V, dE, Xb, sign * hwAt(sEnd))); return pts;
      }
      var samples = []; arcs.forEach(function (a) { samples = samples.concat(a); });
      /* dotted line across each dimple: where the edge was before it was pressed in */
      function edgePt(sv, off) {
        for (var k = 0; k < legs.length; k++) {
          var L = legs[k], n = nrm(L.d);
          if (sv <= L.s0 + L.ub || k === legs.length - 1) { var u = Math.max(L.ua, Math.min(L.ub, sv - L.s0)); return [L.x0 + L.d[0] * u + n[0] * off, L.y0 + L.d[1] * u + n[1] * off]; }
          var arc = arcs[k], last = arc[arc.length - 1];
          if (sv <= last.s) { var best = arc[0]; arc.forEach(function (q) { if (Math.abs(q.s - sv) < Math.abs(best.s - sv)) best = q; }); var m = nrm(best.d); return [best.p[0] + m[0] * off, best.p[1] + m[1] * off]; }
        }
      }
      dimples.forEach(function (q) {
        if (q.dep <= 0) return;
        var g = [edgePt(q.s - q.a, q.sign * hwAt(q.s - q.a))];
        samples.forEach(function (a) { if (a.s > q.s - q.a && a.s < q.s + q.a) { var m = nrm(a.d), off = q.sign * hwAt(a.s); g.push([a.p[0] + m[0] * off, a.p[1] + m[1] * off]); } });
        g.push(edgePt(q.s + q.a, q.sign * hwAt(q.s + q.a))); path('ghost', g);
      });
      var draw = side < 0 ? coverPath : path, eIn = edge(side), eOut = edge(-side);
      draw('frame', side > 0 ? eIn : eOut); draw('frame', side > 0 ? eOut : eIn);
      /* fishmouth: the stay's end is mitered to wrap the round hood, so its top and bottom reach further over the
         hood than its sides do. Seen from above, the cut is a curve that bows toward the axle. */
      var fish = [], hR = di.hood.r || 0, hH = (prof.h ? profAt(prof.h, cut) : (s.csH || 0)) / 2, hwT = hwAt(sHood);
      for (var fj = 0; fj <= 32; fj++) {
        var fy = -hwT + 2 * hwT * fj / 32, fz = Math.min(hR, hH * Math.sqrt(Math.max(0, 1 - (fy / hwT) * (fy / hwT))));
        var dep = hR > 0 ? hR - Math.sqrt(hR * hR - fz * fz) : 0, fb = onLine(P, d0, Xa, fy);
        fish.push([fb[0] - d0[0] * dep, fb[1] - d0[1] * dep]);
      }
      path('frame', fish);
      /* the cut-off tip, dotted: where the uncut tube would have reached */
      var tipPt = null;
      if (prof.tipcut) {
        var n0 = nrm(d0), along = function (sv, off) { return [P[0] + d0[0] * sv + n0[0] * off, P[1] + d0[1] * sv + n0[1] * off]; }, sTip = sHood - cut;
        tipPt = along(sTip, 0);
        if (cut > 0.05) {
          var gA = [], gB = [], gN = Math.max(2, Math.ceil(cut / 5));
          for (var gi = 0; gi <= gN; gi++) { var dd = cut * gi / gN, gw = profAt(prof.w, dd) / 2; gA.push(along(sTip + dd, gw)); gB.push(along(sTip + dd, -gw)); }
          path('ghost', gA); path('ghost', gB); path('ghost', [gA[0], gB[0]]);
        }
      }
      /* the same at the BB: the stay is mitered to the round shell, so its top and bottom reach past the shell's edge.
         Seen from above, the cut bows toward the BB axis, and the shell's edge is hidden under the stay. */
      var bfish = [], hE = (prof.h ? profAt(prof.h, sEnd - sHood + cut) : (s.csH || 0)) / 2, hwE = hwAt(sEnd);
      for (var bj = 0; bj <= 32; bj++) {
        var by = -hwE + 2 * hwE * bj / 32, bz = Math.min(bbR, hE * Math.sqrt(Math.max(0, 1 - (by / hwE) * (by / hwE))));
        var bb0 = onLine(V, dE, Xb, by), reachIn = (Xb - Math.sqrt(bbR * bbR - bz * bz)) / Math.abs(dE[0]);
        bfish.push([bb0[0] + dE[0] * reachIn, bb0[1] + dE[1] * reachIn]);
      }
      path('frame', bfish);
      bbCuts.push([bfish[0][1], bfish[bfish.length - 1][1]].sort(function (a, b) { return a - b; }));
      samples.forEach(function (q) { if (q.mark) { var n = nrm(q.d); var hq = hwAt(q.s); draw('framethin', [[q.p[0] + n[0] * hq, q.p[1] + n[1] * hq], [q.p[0] - n[0] * hq, q.p[1] - n[1] * hq]]); } });
      path('center', [P].concat(samples.map(function (q) { return q.p; })).concat([onLine(V, dE, 0, 0)]));
      path('framethin', [[P[0] - 2, P[1]], [P[0] + 2, P[1]]]); path('framethin', [[P[0], P[1] - 2], [P[0], P[1] + 2]]); /* start point: a cross on the axle line */
      var hoodC = (di.hood.v[0] + di.hood.v[1]) / 2, vHood = O - (di.hood.u - pu) * Math.tan(sd[3] * Math.PI / 180);
      var yBB = side * onLine(V, dE, Xb, 0)[1];
      stays[sd[0]] = { hoodOff: vHood - hoodC, bbCenter: yBB, bbOuter: yBB + hw / Math.cos(phi), bbInner: yBB - hw / Math.cos(phi), bends: info, dimples: dimples, legs: legs, side: side, outer: eOut, inner: eIn, chain: sd[6], used: sEnd - sHood + cut, tip: tipPt, sHood: sHood, px: P[0], endAngle: phi * 180 / Math.PI };
      /* where the stay meets the dropout hood face: v = mm outboard of the index face. Used to check how much hood shows past each stay edge. */
      var hSpan = hwT / Math.cos(sd[3] * Math.PI / 180);
      stays[sd[0]].hood = { x: CS - di.hood.u, v0: di.hood.v[0], v1: di.hood.v[1], e0: vHood - hSpan, e1: vHood + hSpan, base: old / 2 };
      if (s.showDims) {
        text('label', CS - di.hood.u - 4, side * (old / 2 + di.hood.v[1] + 9), 'O ' + (+O).toFixed(1) + '   Theta1 ' + (+sd[3]).toFixed(1) + '°', 3, 'start', { dy: side > 0 ? 2 : 0, va: side > 0 ? 'start' : 'end', vdx: side > 0 ? -6 : 6 });
        bends.forEach(function (b) { var f = info[b.i]; /* on the inboard side of the stay, clear of the clearance callouts on the outboard side */
          text('label', f.vx, f.vy - side * (hw + 5), 'CLR ' + fmt(b.clr) + '   ' + (+b.ang).toFixed(1) + '°', 3, 'middle', { dy: side > 0 ? -0.5 : 2.5, va: side > 0 ? 'end' : 'start', vdy: 1 }); });
        dimples.forEach(function (q) { if (q.dep <= 0) return; var n = nrm(legs[q.leg].d), o = -q.sign * (hw + 5), src = dsrc[q.i]; text('labelsm', q.x + n[0] * o, q.y + n[1] * o, (src.factory ? 'FACTORY' : 'D' + (q.order + 1)) + '  Ø' + fmt(src.dia) + ' x ' + fmt(q.dep), 2.6, 'middle', { dy: 1 }); });
      }
    });
  }

  /* BB shell rear edge: solid where it shows, dotted where a stay covers it */
  (function () {
    var cuts = bbCuts.map(function (q) { return [Math.max(-bbH, q[0]), Math.min(bbH, q[1])]; }).filter(function (q) { return q[1] > q[0]; }).sort(function (a, b) { return a[0] - b[0]; }), at = -bbH;
    cuts.forEach(function (q) { if (q[0] > at) path('frame', [[bbR, at], [bbR, q[0]]]); path('ghost', [[bbR, Math.max(at, q[0])], [bbR, q[1]]]); at = Math.max(at, q[1]); });
    if (at < bbH) path('frame', [[bbR, at], [bbR, bbH]]);
  })();

  /* Builder's checks that are not clearances. A flat mount boss has to bite into the stay to be welded, but not so far that little of the stay is left.
     overlap = how deep the boss reaches past the stay's near edge (0 or less: not touching). left = stay remaining between the boss and the far edge.
     arc = the part of the boss outline inside the stay; a, b = the deepest point of the boss and the point on the far edge opposite it. */
  var advice = [];
  function nearOn(P, L) { /* nearest point on a polyline */
    var best = null, bd = Infinity;
    for (var i = 1; i < L.length; i++) {
      var a = L[i - 1], b = L[i], vx = b[0] - a[0], vy = b[1] - a[1], ll = vx * vx + vy * vy, t = ll ? Math.max(0, Math.min(1, ((P[0] - a[0]) * vx + (P[1] - a[1]) * vy) / ll)) : 0;
      var q = [a[0] + vx * t, a[1] + vy * t], d = Math.sqrt(Math.pow(P[0] - q[0], 2) + Math.pow(P[1] - q[1], 2));
      if (d < bd) { bd = d; best = q; }
    }
    return { q: best, d: bd };
  }
  function bossCheck(outline, center, st) {
    var e1 = st.inner, e2 = st.outer, n1 = nearOn(center, e1), n2 = nearOn(center, e2), near = n1.d <= n2.d ? e1 : e2, far = n1.d <= n2.d ? e2 : e1;
    /* depth of a point past an edge, measured toward the other edge: + is on the stay's side of that edge */
    function past(P, E, O) { var n = nearOn(P, E), o = nearOn(n.q, O); return ((P[0] - n.q[0]) * (o.q[0] - n.q[0]) + (P[1] - n.q[1]) * (o.q[1] - n.q[1])) >= 0 ? n.d : -n.d; }
    var deep = -Infinity, at = outline[0], runs = [], run = null;
    outline.concat([outline[0]]).forEach(function (P) {
      var d = past(P, near, far), inside = d > 0 && past(P, far, near) > 0;
      if (d > deep) { deep = d; at = P; }
      if (inside) { if (!run) { run = []; runs.push(run); } run.push(P); } else run = null;
    });
    var f = nearOn(at, far), left = past(at, far, near) >= 0 ? f.d : -f.d;
    if (deep <= 0) return { kind: 'fm', center: center, outline: outline, overlap: deep, left: null, arc: [], a: at, b: f.q };
    return { kind: 'fm', center: center, outline: outline, overlap: deep, left: left, arc: runs, a: at, b: f.q };
  }
  /* flat mount bosses, non-drive side */
  var bk = BRAKES[s.brake];
  if (bk && bk.first) {
    var obround = function (X0, Y0, w, l) { /* long axis across the bike, as on the CS SUB drawing */
      var r = w / 2, h = Math.max(0, (l - w) / 2), pts = [], i, a;
      for (i = 0; i <= 24; i++) { a = Math.PI * i / 24; pts.push([X0 + r * Math.cos(a), Y0 + h + r * Math.sin(a)]); }
      for (i = 0; i <= 24; i++) { a = Math.PI + Math.PI * i / 24; pts.push([X0 + r * Math.cos(a), Y0 - h + r * Math.sin(a)]); }
      return pts;
    };
    var Yb = -(old / 2 - bk.inboard);
    [bk.first, bk.first + bk.pitch].forEach(function (dx) {
      var Xc = CS - dx;
      path('frame', obround(Xc, Yb, FM_BOSS.w, FM_BOSS.l), true); path('framethin', obround(Xc, Yb, FM_BOSS.slotW, FM_BOSS.slotL), true);
      path('center', [[Xc - 11, Yb], [Xc + 11, Yb]]); path('center', [[Xc, Yb - 11], [Xc, Yb + 11]]);
      if (stays.nds) advice.push(bossCheck(obround(Xc, Yb, FM_BOSS.w, FM_BOSS.l), [Xc, Yb], stays.nds));
    });
    if (s.showDims) {
      dimX(CS, CS - bk.first, Yb + 17, Yb, Yb + 10, fmt(bk.first));
      dimX(CS - bk.first, CS - bk.first - bk.pitch, Yb + 17, Yb + 10, Yb + 10, fmt(bk.pitch));
      text('labelsm', CS - bk.first - bk.pitch - 12, Yb, bk.name + ', ' + bk.inboard + ' inboard', 2.6, 'start', { dy: 1, va: 'start', vdx: 12, vdy: 16 });
    }
  }

  /* tire */
  var g = tireGeom(s);
  path('tire', tireOutline(g, false).map(function (p) { return [CS - p[0], p[1]]; }), true);
  if (s.clr > 0) path('clear', tireOutline(g, true).map(function (p) { return [CS - p[0], p[1]]; }), true);
  text('labelsm', CS - g.Rc, 0, 'OD ' + fmt(s.tod) + (g.knob ? '  KD ' + fmt(s.tkd) : ''), 2.6, 'middle', { dy: -3, vdy: -3 });
  text('labelsm', CS - g.Rc, 0, 'W ' + fmt(s.tw) + ' + ' + fmt(s.clr), 2.6, 'middle', { dy: 6.5, vdy: 6.5 });

  /* drivetrain keep-outs */
  var zones = [];
  if (hasDT) {
    var rw = RING_W;
    if (ring.big) rect('drive', 0, ring.big[1], ring.big[0], ring.big[0] + rw);
    if (ring.small) rect('drive', 0, ring.small[1], ring.small[0], ring.small[0] + rw);
    zones = (ring.zones || dt.zones || []).slice();
    zones = zones.filter(function (z) { return !dominated(z, zones); });
    if (s.showZones) zones.forEach(function (z) {
      var outer = ring.small ? ring.small[0] : (ring.big ? ring.big[0] : z[0] + rw);
      if (outer <= z[0]) outer = z[0] + 2;
      rect('drivethin', 0, z[1], z[0], outer);
    });
    rect('drive', 0, dt.crank.d[1], dt.crank.d[0], Math.max(qH, dt.crank.d[0] + 4));
    rect('drive', 0, dt.crank.n[1], -dt.crank.n[0], -Math.max(qH, dt.crank.n[0] + 4));
    text('label', dt.crank.d[1] / 2, qH + 6, dt.brand + ' ' + dt.name + ' ' + ring.label + ' clearance', 3, 'middle', { va: 'start' });
  }

  /* dimensions */
  if (s.showDims) {
    var top = -(ext + 8);
    if (g.knob) { dimX(CS, CS - g.Rk, top, -(old / 2 + 25), -(g.W / 2 + g.c), fmt(g.Rk)); top -= 9; }
    dimX(CS, CS - g.Ro, top, -(old / 2 + 25), 0, fmt(g.Ro)); top -= 9;
    dimX(CS, 0, top, -(old / 2 + 25), -(bbH + 10), fmt(CS));
    dimY(-old / 2, old / 2, CS + 30, CS + 17, CS + 17, fmt(old), 'l');
    if (s.clr > 0) {
      var Xc = CS - g.Ro - g.c - 7, Xe = CS - (g.knob ? g.Rk : g.Rc);
      dimY(-(g.W / 2 + g.c), g.W / 2 + g.c, Xc, Xe, Xe, fmt(g.W + 2 * g.c), 'r');
    }
    if (hasDT) {
      var bot = Math.max(qH, dt.crank.d[0] + 4) + 14, Xl = -(bbR + 9);
      if (ring.big) { dimX(0, ring.big[1], bot, bbH + 10, ring.big[0] + RING_W, fmt(ring.big[1])); bot += 9; }
      dimX(0, dt.crank.d[1], bot, bbH + 10, Math.max(qH, dt.crank.d[0] + 4), fmt(dt.crank.d[1]));
      if (ring.big) { dimY(0, ring.big[0], Xl, -(bbR + 14), 0, fmt(ring.big[0]), 'r'); Xl -= 16; }
      dimY(0, dt.crank.d[0], Xl, -(bbR + 14), 0, fmt(dt.crank.d[0]), 'r');
    }
  }

  /* clearance from each stay's outer edge to the drivetrain keep-outs. d > 0 is a gap, d < 0 is how far the stay is inside.
     A keep-out is everything outboard of its inboard face, back to its reach behind the BB. */
  var clear = [];
  function clearTo(st, kind, name, inboard, reach) {
    var best = null, pts = st.outer;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)) / 0.5));
      for (var k = 0; k <= n; k++) {
        var X = a[0] + (b[0] - a[0]) * k / n, v = st.side * (a[1] + (b[1] - a[1]) * k / n), d, q;
        if (X < 0) continue;
        if (X <= reach) { d = inboard - v; q = [X, inboard]; }
        else if (v >= inboard) { d = X - reach; q = [reach, v]; }
        else { d = Math.sqrt(Math.pow(X - reach, 2) + Math.pow(inboard - v, 2)); q = [reach, inboard]; }
        if (!best || d < best.d) best = { d: d, a: [X, st.side * v], b: [q[0], st.side * q[1]] };
      }
    }
    if (best) { best.kind = kind; best.name = name; best.side = st.side; clear.push(best); }
  }
  if (hasDT && stays.drive) {
    if (ring.big) clearTo(stays.drive, 'ring', ring.small ? 'Big ring' : 'Chainring', ring.big[0], ring.big[1]);
    if (ring.small) clearTo(stays.drive, 'ring', 'Small ring', ring.small[0], ring.small[1]);
    clearTo(stays.drive, 'crank', 'Crank arm', dt.crank.d[0], dt.crank.d[1]);
  }
  if (hasDT && stays.nds) clearTo(stays.nds, 'crank', 'Crank arm', dt.crank.n[0], dt.crank.n[1]);

  /* checks: lateral room between the tire clearance envelope and each drivetrain keep-out */
  function corridor(inboard, reach) {
    var best = null, X, r, hw;
    for (X = 0; X <= reach + 1e-9; X += 0.25) {
      r = CS - X; hw = tireHalf(g, r, true);
      if (hw > 0) { var gap = inboard - hw; if (best === null || gap < best.gap) best = { gap: gap, X: X }; }
    }
    return best;
  }
  var tireFront = CS - g.Ro - g.c;
  checks.push({ label: 'Tire clearance to BB shell', value: tireFront - bbR, unit: 'mm', note: 'Along the centerline, shell OD to the front of the clearance envelope.' });
  if (hasDT && ring.big) {
    var items = [[ring.label.split('-')[0].replace(/T$/, '') + 'T ring', ring.big]];
    if (ring.small) items.push(['small ring', ring.small]);
    zones.forEach(function (z) { items.push(['spider zone', z]); });
    var worst = null;
    items.forEach(function (it) { var c = corridor(it[1][0], it[1][1]); if (c && (worst === null || c.gap < worst.gap)) worst = { gap: c.gap, X: c.X, what: it[0] }; });
    if (worst) checks.push({ label: 'Drive-side corridor', value: worst.gap, unit: 'mm', note: 'Tire clearance to ' + worst.what + ', tightest at ' + fmt(worst.X) + ' mm behind the BB.' });
    else checks.push({ label: 'Drive-side corridor', value: null, text: 'No overlap', note: 'The ring ends ' + fmt(tireFront - ring.big[1]) + ' mm ahead of the tire clearance.' });
    var cn = corridor(dt.crank.n[0], dt.crank.n[1]);
    if (cn) checks.push({ label: 'Non-drive corridor', value: cn.gap, unit: 'mm', note: 'Tire clearance to crank arm, tightest at ' + fmt(cn.X) + ' mm behind the BB.' });
    var inner = ring.small ? ring.small[0] : ring.big[0];
    zones.forEach(function (z) { if (z[1] > bbR && z[0] < inner) inner = z[0]; });
    checks.push({ label: 'Shell face to drivetrain', value: inner - bbH, unit: 'mm', note: 'Innermost ring or spider face minus half the shell width.' });
  }

  /* bounding box in screen mm */
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  prims.forEach(function (p) {
    if (p.k === 'path') p.pts.forEach(function (q) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; });
    else { var w = textWidth(p.s, p.size), l = p.anchor === 'middle' ? p.x - w / 2 : p.anchor === 'end' ? p.x - w : p.x;
      if (l < x0) x0 = l; if (l + w > x1) x1 = l + w; if (p.y - p.size < y0) y0 = p.y - p.size; if (p.y + 1 > y1) y1 = p.y + 1; }
  });
  var pad = 6;
  return { prims: prims, checks: checks, bbox: { x: x0 - pad, y: y0 - pad, w: x1 - x0 + 2 * pad, h: y1 - y0 + 2 * pad }, dt: dt, ring: ring, tire: g, stays: stays, clear: clear, advice: advice };
}

/* Helvetica advance widths, chars 32..126 */
var HELV = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
function textWidth(str, size) {
  var w = 0; for (var i = 0; i < str.length; i++) { var c = str.charCodeAt(i); w += c === 216 ? 778 : (c >= 32 && c <= 126 ? HELV[c - 32] : 556); }
  return w * size / 1000;
}

/* line styles, widths in mm at 1:1 */
var STYLES = {
  frame: { w: 0.5, rgb: [0, 0, 0] },
  framethin: { w: 0.18, rgb: [0, 0, 0] },
  tire: { w: 0.25, rgb: [0, 0, 0] },
  clear: { w: 0.3, rgb: [0.54, 0.23, 0.17] },
  drive: { w: 0.25, rgb: [0, 0, 0], dash: [4, 1.6] },
  drivethin: { w: 0.15, rgb: [0, 0, 0], dash: [1.5, 1.2] },
  ghost: { w: 0.15, rgb: [0.3, 0.3, 0.3], dash: [1, 1] },
  center: { w: 0.13, rgb: [0.3, 0.3, 0.3], dash: [10, 2, 1.5, 2] },
  dim: { w: 0.13, rgb: [0.25, 0.25, 0.25] },
  dimfill: { fill: [0.25, 0.25, 0.25] },
  dimtext: { fill: [0, 0, 0] }, label: { fill: [0, 0, 0] }, labelsm: { fill: [0.3, 0.3, 0.3] }
};

function tileLayout(model, paperKey) {
  var b = model.bbox, margin = 10, footer = 14, overlap = 10, p = PAPERS[paperKey] || PAPERS.letter;
  if (paperKey === 'single') {
    return { pw: b.w + 2 * margin, ph: b.h + 2 * margin + footer, cw: b.w, ch: b.h, cols: 1, rows: 1, margin: margin, footer: footer, overlap: 0, ox: b.x, oy: b.y };
  }
  function lay(pw, ph) {
    var cw = pw - 2 * margin, ch = ph - 2 * margin - footer;
    var cols = Math.max(1, Math.ceil((b.w - overlap) / (cw - overlap))), rows = Math.max(1, Math.ceil((b.h - overlap) / (ch - overlap)));
    var totalW = cols * cw - (cols - 1) * overlap, totalH = rows * ch - (rows - 1) * overlap;
    return { pw: pw, ph: ph, cw: cw, ch: ch, cols: cols, rows: rows, margin: margin, footer: footer, overlap: overlap,
      ox: b.x - (totalW - b.w) / 2, oy: b.y - (totalH - b.h) / 2 };
  }
  /* landscape or portrait, whichever needs fewer sheets */
  var L = lay(p.w, p.h), V = lay(p.h, p.w);
  return V.cols * V.rows < L.cols * L.rows ? V : L;
}

function pdfEsc(str) {
  var o = ''; for (var i = 0; i < str.length; i++) { var c = str.charCodeAt(i), ch = str[i];
    if (ch === '(' || ch === ')' || ch === '\\') o += '\\' + ch; else if (c > 126) o += '\\' + ('000' + (c & 255).toString(8)).slice(-3); else o += ch; }
  return o;
}
function n(v) { return (Math.round(v * 1000) / 1000).toString(); }

function pdfText(x, y, str, size, anchor, rgb) {
  var w = textWidth(str, size), l = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return n(rgb[0]) + ' ' + n(rgb[1]) + ' ' + n(rgb[2]) + ' rg BT /F1 ' + n(size) + ' Tf 1 0 0 -1 ' + n(l) + ' ' + n(y) + ' Tm (' + pdfEsc(str) + ') Tj ET\n';
}

/* Returns a string where every char is one byte (latin-1). */
function makePDF(model, paperKey, title, summary) {
  var k = 72 / 25.4, T = tileLayout(model, paperKey), b = model.bbox;
  var K = k.toFixed(6), c = 'q ' + K + ' 0 0 -' + K + ' 0 0 cm 1 J 1 j\n';
  model.prims.forEach(function (p) {
    var st = STYLES[p.cls] || STYLES.frame;
    if (p.k === 'text') { c += pdfText(p.x, p.y, p.s, p.size, p.anchor, st.fill || [0, 0, 0]); return; }
    var d = ''; p.pts.forEach(function (q, i) { d += n(q[0]) + ' ' + n(q[1]) + (i ? ' l ' : ' m '); });
    if (st.fill) c += n(st.fill[0]) + ' ' + n(st.fill[1]) + ' ' + n(st.fill[2]) + ' rg ' + d + 'h f\n';
    else c += n(st.rgb[0]) + ' ' + n(st.rgb[1]) + ' ' + n(st.rgb[2]) + ' RG ' + n(st.w) + ' w [' + (st.dash || []).map(n).join(' ') + '] 0 d ' + d + (p.closed ? 'h ' : '') + 'S\n';
  });
  c += 'Q\n';
  var objs = [];
  function add(str) { objs.push(str); return objs.length; }
  add('<< /Type /Catalog /Pages 2 0 R >>');
  add('PAGES');
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  add('<< /Type /XObject /Subtype /Form /BBox [' + [n((b.x - 5) * k), n(-(b.y + b.h + 5) * k), n((b.x + b.w + 5) * k), n(-(b.y - 5) * k)].join(' ') +
    '] /Resources << /Font << /F1 3 0 R >> >> /Length ' + c.length + ' >>\nstream\n' + c + 'endstream');
  var kids = [], total = T.cols * T.rows, idx = 0, PW = T.pw * k, PH = T.ph * k;
  for (var r = 0; r < T.rows; r++) for (var col = 0; col < T.cols; col++) {
    idx++;
    var ox = T.ox + col * (T.cw - T.overlap), oy = T.oy + r * (T.ch - T.overlap), m = T.margin;
    var s = 'q ' + n(m * k) + ' ' + n(PH - (m + T.ch) * k) + ' ' + n(T.cw * k) + ' ' + n(T.ch * k) + ' re W n\n';
    s += '1 0 0 1 ' + n(k * (m - ox)) + ' ' + n(PH - k * (m - oy)) + ' cm /D Do Q\n';
    /* page furniture, in mm from the top-left */
    s += 'q ' + K + ' 0 0 -' + K + ' 0 ' + n(PH) + ' cm 0 0 0 RG 0.13 w\n';
    var x0 = m, y0 = m, x1 = m + T.cw, y1 = m + T.ch, t = 5;
    [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(function (q) {
      s += n(q[0]) + ' ' + n(q[1]) + ' m ' + n(q[0] + q[2] * t) + ' ' + n(q[1]) + ' l S ' + n(q[0]) + ' ' + n(q[1]) + ' m ' + n(q[0]) + ' ' + n(q[1] + q[3] * t) + ' l S\n';
    });
    /* overlap match lines: the next sheet's frame edge lands on these */
    function matchV(x) { s += '[2 2] 0 d ' + n(x) + ' ' + n(y0) + ' m ' + n(x) + ' ' + n(y1) + ' l S [] 0 d\n'; }
    function matchH(y) { s += '[2 2] 0 d ' + n(x0) + ' ' + n(y) + ' m ' + n(x1) + ' ' + n(y) + ' l S [] 0 d\n'; }
    if (col < T.cols - 1) matchV(x1 - T.overlap);
    if (col > 0) matchV(x0 + T.overlap);
    if (r < T.rows - 1) matchH(y1 - T.overlap);
    if (r > 0) matchH(y0 + T.overlap);
    /* footer: 100 mm calibration bar, then title and sheet info */
    var fy = y1 + 5.5;
    s += '0.25 w ' + n(x0) + ' ' + n(fy) + ' m ' + n(x0 + 100) + ' ' + n(fy) + ' l S\n';
    for (var i = 0; i <= 10; i++) s += n(x0 + i * 10) + ' ' + n(fy - (i % 5 ? 1.2 : 2.2)) + ' m ' + n(x0 + i * 10) + ' ' + n(fy) + ' l S\n';
    s += pdfText(x0, fy + 4.2, '100 mm check: measure this bar. If it is not 100 mm, reprint at 100% (actual size).', 2.4, 'start', [0, 0, 0]);
    s += pdfText(x1, fy - 0.6, title + ' - SCALE 1:1 - SHEET ' + idx + ' OF ' + total + (total > 1 ? ' (row ' + (r + 1) + ', column ' + (col + 1) + ')' : ''), 2.6, 'end', [0, 0, 0]);
    s += pdfText(x1, fy + 4.2, summary, 2.4, 'end', [0.25, 0.25, 0.25]);
    s += 'Q\n';
    var cid = add('<< /Length ' + s.length + ' >>\nstream\n' + s + 'endstream');
    var pid = add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + n(PW) + ' ' + n(PH) + '] /Resources << /Font << /F1 3 0 R >> /XObject << /D 4 0 R >> >> /Contents ' + cid + ' 0 R >>');
    kids.push(pid + ' 0 R');
  }
  objs[1] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length + ' >>';
  var out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', offs = [];
  objs.forEach(function (o, i) { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
  var xref = out.length;
  out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
  offs.forEach(function (o) { out += ('0000000000' + o).slice(-10) + ' 00000 n \n'; });
  out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
  return { data: out, pages: total, layout: T };
}

if (typeof module !== 'undefined') module.exports = { DRIVETRAINS: DRIVETRAINS, TIRES: TIRES, STAYS: STAYS, BRAKES: BRAKES, DROPOUT_INFO: DROPOUT_INFO, RING_W: RING_W, DEFAULT_STATE: DEFAULT_STATE, PAPERS: PAPERS, buildModel: buildModel, makePDF: makePDF, chainParams: chainParams, chainEnd: chainEnd, chainGap: chainGap, chainDir: chainDir, tileLayout: tileLayout, tireGeom: tireGeom, tireHalf: tireHalf, fmt: fmt, STYLES: STYLES, textWidth: textWidth };
