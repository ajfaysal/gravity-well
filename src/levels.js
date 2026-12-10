// Gravity Well — level data. 12 hand-designed levels.
// Coordinates are in the 960x600 world. Planets bend the comet with
// gravity; asteroids end the flight on touch; stars are optional
// collectibles; the beacon is the goal. `par` is the shot count a good
// player should need; `shots` is how many the player gets.
(function (root) {
  'use strict';

  var LEVELS = [
    {
      name: 'First Light', hint: 'Drag back from the comet and release to launch. Hit the beacon.',
      par: 1, shots: 3,
      launch: { x: 90, y: 300 },
      beacon: { x: 870, y: 300, r: 26 },
      planets: [],
      asteroids: [],
      stars: [{ x: 480, y: 300 }]
    },
    {
      name: 'Gentle Pull', hint: 'A small planet tugs your comet down. Aim a little high.',
      par: 1, shots: 3,
      launch: { x: 90, y: 300 },
      beacon: { x: 870, y: 300, r: 26 },
      planets: [{ x: 480, y: 380, r: 26, mass: 500, color: '#7dd3fc' }],
      asteroids: [],
      stars: [{ x: 480, y: 210 }]
    },
    {
      name: 'Slingshot', hint: 'Curve around the planet — gravity is a tool, not just a trap.',
      par: 2, shots: 4,
      launch: { x: 90, y: 480 },
      beacon: { x: 870, y: 120, r: 26 },
      planets: [{ x: 480, y: 300, r: 34, mass: 900, color: '#f0abfc' }],
      asteroids: [],
      stars: [{ x: 480, y: 130 }, { x: 700, y: 430 }]
    },
    {
      name: 'Two Stars', hint: 'Collect both stars, then the beacon. One good arc can do it.',
      par: 2, shots: 4,
      launch: { x: 90, y: 120 },
      beacon: { x: 870, y: 480, r: 26 },
      planets: [{ x: 480, y: 300, r: 30, mass: 700, color: '#86efac' }],
      asteroids: [],
      stars: [{ x: 330, y: 430 }, { x: 640, y: 180 }]
    },
    {
      name: 'The Gate', hint: 'Thread the gap between two planets. Slow and steady wins.',
      par: 2, shots: 4,
      launch: { x: 90, y: 300 },
      beacon: { x: 870, y: 300, r: 26 },
      planets: [
        { x: 480, y: 170, r: 30, mass: 650, color: '#fda4af' },
        { x: 480, y: 430, r: 30, mass: 650, color: '#fda4af' }
      ],
      asteroids: [],
      stars: [{ x: 480, y: 300 }]
    },
    {
      name: 'Asteroid Field', hint: 'Rocks end your flight on touch. Fly between them.',
      par: 2, shots: 4,
      launch: { x: 90, y: 300 },
      beacon: { x: 870, y: 300, r: 26 },
      planets: [{ x: 480, y: 480, r: 26, mass: 500, color: '#fde68a' }],
      asteroids: [
        { x: 350, y: 240, r: 18 }, { x: 350, y: 360, r: 18 },
        { x: 560, y: 200, r: 16 }, { x: 620, y: 380, r: 16 }
      ],
      stars: [{ x: 480, y: 120 }, { x: 700, y: 300 }]
    },
    {
      name: 'Twin Suns', hint: 'Two heavy planets. The space between them is the safe lane.',
      par: 2, shots: 5,
      launch: { x: 90, y: 300 },
      beacon: { x: 870, y: 300, r: 26 },
      planets: [
        { x: 380, y: 180, r: 36, mass: 1000, color: '#fdba74' },
        { x: 580, y: 420, r: 36, mass: 1000, color: '#fdba74' }
      ],
      asteroids: [],
      stars: [{ x: 480, y: 300 }, { x: 760, y: 130 }]
    },
    {
      name: 'The Maze', hint: 'Three planets, one winding path. Watch the dotted preview.',
      par: 3, shots: 5,
      launch: { x: 90, y: 500 },
      beacon: { x: 870, y: 100, r: 26 },
      planets: [
        { x: 300, y: 380, r: 28, mass: 700, color: '#a5b4fc' },
        { x: 500, y: 220, r: 28, mass: 700, color: '#a5b4fc' },
        { x: 700, y: 400, r: 28, mass: 700, color: '#a5b4fc' }
      ],
      asteroids: [],
      stars: [{ x: 300, y: 150 }, { x: 700, y: 180 }]
    },
    {
      name: 'Black Hole', hint: 'A heavy world guards the beacon. Skim its edge, never touch it.',
      par: 2, shots: 5,
      launch: { x: 90, y: 300 },
      beacon: { x: 870, y: 300, r: 26 },
      planets: [{ x: 600, y: 300, r: 40, mass: 1400, color: '#c4b5fd' }],
      asteroids: [{ x: 420, y: 150, r: 16 }, { x: 420, y: 450, r: 16 }],
      stars: [{ x: 600, y: 120 }, { x: 760, y: 470 }]
    },
    {
      name: 'Star Collector', hint: 'Three stars, three arcs, one beacon. Plan the order.',
      par: 3, shots: 6,
      launch: { x: 90, y: 300 },
      beacon: { x: 870, y: 300, r: 26 },
      planets: [
        { x: 330, y: 300, r: 26, mass: 600, color: '#67e8f9' },
        { x: 630, y: 300, r: 26, mass: 600, color: '#67e8f9' }
      ],
      asteroids: [],
      stars: [{ x: 180, y: 130 }, { x: 480, y: 480 }, { x: 780, y: 130 }]
    },
    {
      name: 'The Gauntlet', hint: 'Everything at once. Patience beats power.',
      par: 3, shots: 6,
      launch: { x: 90, y: 500 },
      beacon: { x: 870, y: 100, r: 26 },
      planets: [
        { x: 320, y: 300, r: 30, mass: 800, color: '#f9a8d4' },
        { x: 620, y: 300, r: 30, mass: 800, color: '#f9a8d4' }
      ],
      asteroids: [
        { x: 470, y: 150, r: 16 }, { x: 470, y: 460, r: 16 },
        { x: 760, y: 300, r: 16 }
      ],
      stars: [{ x: 470, y: 300 }, { x: 760, y: 480 }]
    },
    {
      name: 'Final Orbit', hint: 'One last giant. Let gravity carry you all the way around.',
      par: 2, shots: 5,
      launch: { x: 90, y: 300 },
      beacon: { x: 870, y: 300, r: 26 },
      planets: [{ x: 480, y: 300, r: 52, mass: 1600, color: '#fca5a5' }],
      asteroids: [{ x: 250, y: 120, r: 15 }, { x: 250, y: 480, r: 15 }],
      stars: [{ x: 480, y: 90 }, { x: 700, y: 510 }]
    }
  ];

  var api = { LEVELS: LEVELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GravityWellLevels = api;
})(typeof self !== 'undefined' ? self : this);
