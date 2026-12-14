import { datHighway, datPoint, datRoadWidth, datTrunkAt } from './dat.js';
import { datPavementIndex } from './dat-streets.js';
import { DAT_TRUNK_LANES } from './dat-geometry.js';

export const DAT_EDGE_PAINT = '#eeeede';
export const DAT_CENTRE_PAINT = '#e9c761';

export function datPaintPlan(route, pavement = datPavementIndex(route, datRoadWidth)) {
  const lines = [];
  const arrows = [];
  const { main } = route;
  const keepClear = at => route.junctions.some(({ crossingAt, stopAt, reverseCrossingAt, reverseStopAt }) =>
    (at >= (stopAt ?? crossingAt - 2.2) - .25 && at <= crossingAt + 1.2)
      || (at >= reverseCrossingAt - 1.2 && at <= reverseStopAt + .25));
  const clear = (road, at, offset, halfWidth, margin) => [-halfWidth, halfWidth].every(inset =>
    !pavement(datPoint(road, at, offset + inset), { ignore: road, margin }));
  function addLine(road, from, to, offsetAt, width, color, allowed = () => true) {
    const steps = Math.ceil((to - from) / .85);
    for (let i = 0; i < steps; i++) {
      const a = from + (to - from) * i / steps;
      const b = from + (to - from) * (i + 1) / steps;
      if (![a, (a + b) / 2, b].every(at => allowed(at) && clear(road, at, offsetAt(at), width / 2, .18))) continue;
      lines.push({ road, a, b, fromOffset: offsetAt(a), toOffset: offsetAt(b), width, color });
    }
  }
  const fixed = value => () => value;
  const dash = (road, step, length, offset, width, color, allowed = () => true, start = 2, end = road.length - 2) => {
    for (let at = start; at + length <= end; at += step) {
      if ([at, at + length / 2, at + length].every(sample => allowed(sample)
        && clear(road, sample, offset, width / 2, .7))) {
        addLine(road, at, at + length, fixed(offset), width, color, allowed);
      }
    }
  };

  for (const road of [main, ...route.sideRoads.filter(road => road.kind !== 'trail')]) {
    const widthAt = road === main ? at => datRoadWidth(route, at) : fixed(road.width);
    for (const side of [-1, 1]) {
      addLine(road, .28, road.length - .28, at => side * (widthAt(at) - .23), .12, DAT_EDGE_PAINT);
    }
    if (road === main || route.delivery || road.width < 2.9) continue;
    // Each local branch carries traffic both ways and has one lane per direction.
    dash(road, 7.5, 2.5, 0, .15, DAT_CENTRE_PAINT, undefined, 9, road.length - 9);
  }

  const divided = at => datTrunkAt(route, at) || datHighway(route, at);
  const twoWay = at => !keepClear(at);
  dash(main, 7.5, 2.5, 0, .15, DAT_CENTRE_PAINT, at => twoWay(at) && !divided(at));
  for (const side of [-1, 1]) {
    addLine(main, 2, main.length - 2, fixed(side * .15), .15, DAT_CENTRE_PAINT, at => twoWay(at) && divided(at));
    dash(main, 9, 3, side * DAT_TRUNK_LANES.carDivider, .12, DAT_EDGE_PAINT, at => twoWay(at) && datTrunkAt(route, at));
    dash(main, 9, 3, side * 3.55, .12, DAT_EDGE_PAINT, at => twoWay(at) && !datTrunkAt(route, at) && datHighway(route, at));
    addLine(main, 2, main.length - 2, fixed(side * DAT_TRUNK_LANES.motorcycleDivider), .15,
      DAT_EDGE_PAINT, at => twoWay(at) && datTrunkAt(route, at));
  }

  if (!route.delivery) {
    for (const junction of route.junctions) {
      for (const direction of [-1, 1]) {
        const at = direction > 0 ? (junction.stopAt ?? junction.at - 8.2) - 9
          : (junction.reverseStopAt ?? junction.at + 7.7) + 9;
        if (at < 4 || at > main.length - 4) continue;
        const inset = datTrunkAt(route, at) ? DAT_TRUNK_LANES.carCentres : [datRoadWidth(route, at) / 2];
        for (const lane of inset) {
          const offset = direction * lane;
          if (![-1.8, 0, 1.8].every(delta => clear(main, at + delta, offset, .5, .6))) continue;
          const point = datPoint(main, at, offset);
          if (arrows.some(other => Math.hypot(other.x - point.x, other.z - point.z) < 2.65)) continue;
          arrows.push({ ...point, yaw: -point.angle - direction * Math.PI / 2 });
        }
      }
    }
  }
  return { lines, arrows };
}
