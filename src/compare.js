// Plays the same walk through each interface and measures what the display covers.
const SCRIPT = [[.2, 'route'], [1.5, 'message'], [5, 'music'], [8, 'timer'], [11, 'dial']], LEN = 16, STEP = 1 / 30;
export async function runCompare(sim, lens, pause, say) {
  const { S, ctx, me, act } = sim, keep = { slots: { ...S.slots }, look: S.look, view: S.view, sound: S.sound, pos: me.pos.clone(), yaw: me.yaw, pitch: me.pitch, t: ctx.t }, out = [];
  sim.set('sound', false); sim.set('view', 'lens');
  try {
    for (const [id, L] of Object.entries(sim.LOOKS)) {
      say(`Measuring ${L.label}`); sim.set('look', id); act('clear'); pause(true); ctx.t = 0; me.pos.set(6.7, 1.65, 23); me.v.set(0, 0, 0); me.yaw = me.pitch = 0; ctx.head.pos.copy(me.pos); sim.body.yaw = sim.body.pitch = 0;
      const s = [], todo = [...SCRIPT]; let n = 0;
      while (ctx.t < LEN) { if (todo.length && ctx.t >= todo[0][0]) act(todo.shift()[1]); sim.tour.walk = me.v.clone().set(0, 0, me.pos.z > 4 ? -1.2 : 0); sim.tick(STEP); if (++n % 12 === 0) { sim.draw(); await new Promise((r) => setTimeout(r, 0)); while (sim.display.busy) await new Promise((r) => setTimeout(r, 4)); await sim.display.measure(lens); s.push({ ...sim.display.metrics }); } }
      const avg = (k) => s.reduce((a, b) => a + b[k], 0) / s.length, pc = (v) => `${(v * 100).toFixed(v < .0995 ? 1 : 0)}%`; out.push({ id, label: L.label, lit: pc(avg('lit')), centre: pc(avg('centre')), worst: pc(Math.max(...s.map((q) => q.centre))) });
    }
  } finally { act('clear'); sim.tour.walk = null; S.slots = keep.slots; for (const k in keep.slots) sim.setSlot(k, keep.slots[k]); sim.set('sound', keep.sound); sim.set('view', keep.view); me.pos.copy(keep.pos); ctx.head.pos.copy(me.pos); me.yaw = keep.yaw; me.pitch = keep.pitch; ctx.t = keep.t; pause(false); }
  return out;
}
