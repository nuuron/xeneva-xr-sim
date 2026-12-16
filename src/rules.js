// The numbers the UI is held to. Sources are in research; edit here and everything follows.
export const RULES = {
  dist: 2,            // m. default depth of controls. The Air 3's real focal distance is unpublished: measure it and change this.
  textMin: 0.6,       // deg (em). Google's glasses guidance; HoloLens calls 0.6-0.75 comfortable.
  text: 0.78, title: 1.05, hero: 1.9,
  targetMin: 2,       // deg. HoloLens and Snap both use 2 or more for touch/hand targets.
  lookTol: 1.4,       // deg of forgiveness around a target when aiming with the head
  glance: 0.28,       // s of steady look before a message opens
  arrive: 1.8,        // s. Google found 500 ms entrances were missed and slowed them to about 2 s
  nearFade: 0.4,      // m. fade anything that gets closer than this
  centreClear: 5,     // deg radius kept empty while walking
};
export const INK = {
  live: '#62f0c2', alert: '#ff5c39', // the Xeneva look uses white, one accent, and this red for danger only
  white: '#fff4e4', place: '#74ecc8', people: '#ffa489', time: '#ffd166', media: '#c7b8ff', warn: '#ff7a3d', dim: '#b9b3a8',
};
