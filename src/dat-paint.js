import { datHighway, datPoint, datRoadWidth, datTrunkAt } from './dat.js';
import { datPavementIndex } from './dat-streets.js';
import { DAT_TRUNK_LANES, datSurfacePoint } from './dat-geometry.js';

export const DAT_EDGE_PAINT = '#eeeede';
export const DAT_CENTRE_PAINT = '#e9c761';

export function datJunctionClear(route, at, padding = 0) {
  return !route.junctions.some(j => at >= (j.stopAt ?? j.crossingAt - 2.2) - .25 - padding
    && at <= (j.reverseStopAt ?? j.reverseCrossingAt + 2.2) + .25 + padding);
}

export function datPaintPlan(route, pavement = datPavementIndex(route, datRoadWidth), onlyRoad = null) {
  const lines = [];
  const arrows = [];
  const { main } = route;
  const clear = (road, at, offset, halfWidth, margin) => [-halfWidth, halfWidth].every(inset =>
    !pavement(datSurfacePoint(road, at, offset + inset), { ignore: road, margin, flatEnds: true }));
  function addLine(road, from, to, offsetAt, width, color, allowed = () => true) {
    const startIndex = lines.length;
    const steps = Math.ceil((to - from) / .85);
    for (let i = 0; i < steps; i++) {
      const a = from + (to - from) * i / steps;
      const b = from + (to - from) * (i + 1) / steps;
      if (![a, (a + b) / 2, b].every(at => allowed(at) && clear(road, at, offsetAt(at), width / 2, .18))) continue;
      lines.push({ road, a, b, fromOffset: offsetAt(a), toOffset: offsetAt(b), width, color });
    }
    return { startIndex, steps };
  }
  const fixed = value => () => value;
  const dash = (road, step, length, offset, width, color, allowed = () => true, start = 2, end = road.length - 2) => {
    for (let at = start; at + length <= end; at += step) {
      if ([at, at + length / 2, at + length].every(sample => allowed(sample)
        && clear(road, sample, offset, width / 2, .7))) {
        const { startIndex, steps } = addLine(road, at, at + length, fixed(offset), width, color, allowed);
        // A dash at a junction must either fit completely or be omitted.
        if (lines.length !== startIndex + steps) lines.length = startIndex;
      }
    }
  };

  for (const road of onlyRoad ? [onlyRoad] : [main, ...route.sideRoads]) {
    if (road !== main && road.kind === 'trail') continue;
    const widthAt = road === main ? at => datRoadWidth(route, at) : fixed(road.width);
    for (const side of [-1, 1]) {
      addLine(road, 0, road.length, at => side * (widthAt(at) - .23), .12, DAT_EDGE_PAINT);
    }
    if (road === main || route.delivery || road.width < 2.9) continue;
    // Each local branch carries traffic both ways and has one lane per direction.
    dash(road, 7.5, 2.5, 0, .15, DAT_CENTRE_PAINT, undefined, 9, road.length - 9);
  }

  if (onlyRoad && onlyRoad !== main) return { lines, arrows };

  const divided = at => datTrunkAt(route, at) || datHighway(route, at);
  // Stop both halves of a double centre line together at an unmarked
  // side-road opening. Keep the opposite edge line intact.
  const openings = new Map();
  const twoWay = at => {
    if (!datJunctionClear(route, at)) return false;
    const key = Math.round(at * 2);
    if (!openings.has(key)) {
      const edge = datRoadWidth(route, key / 2) - .23;
      openings.set(key, [-edge, edge, 0].some(offset =>
        pavement(datSurfacePoint(main, key / 2, offset), { ignore: main, margin: .35, surface: 'paved', flatEnds: true })));
    }
    return !openings.get(key);
  };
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
        if (at < 4 || at > main.length - 4 || !datJunctionClear(route, at, 1.8)) continue;
        const inset = datTrunkAt(route, at) ? DAT_TRUNK_LANES.carCentres : [datRoadWidth(route, at) / 2];
        for (const lane of inset) {
          const offset = direction * lane;
          if (![-1.8, 0, 1.8].every(delta => lane + .6 < datRoadWidth(route, at + delta)
            && clear(main, at + delta, offset, .5, .6) && clear(main, at + delta, offset, 0, .6))) continue;
          const point = datPoint(main, at, offset);
          if (arrows.some(other => Math.hypot(other.x - point.x, other.z - point.z) < 2.65)) continue;
          arrows.push({ ...point, yaw: -point.angle - direction * Math.PI / 2 });
        }
      }
    }
  }
  return { lines, arrows };
}
