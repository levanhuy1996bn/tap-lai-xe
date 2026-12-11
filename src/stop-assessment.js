export const STOP_TOLERANCE = 0.5;
const HILL_START_LIMIT = 30;
const ROUNDING = 1e-6;

export function newStopAssessment(course) {
  return course.stop ? { firstStop: null, passedLine: false, resolved: false, complete: false, failed: false, events: [] } : null;
}

function fault(state, label, points, audio, sample) {
  state.events.push({ kind: 'fault', label, points, audio, time: sample.time, x: sample.front.x, z: sample.front.z });
  if (!points) state.failed = true;
}

export function assessStop(state, course, sample) {
  if (state.complete || state.failed) return;
  const { stop, zone } = course;
  const hill = stop.type === 'hill';
  const { front, rear, axleX, stopped, time } = sample;
  const inLane = front.z >= zone.top && front.z <= zone.bottom;

  if (!state.resolved && stopped && inLane && front.x >= stop.judgeFrom) {
    const gap = stop.x - front.x;
    state.resolved = true;
    state.firstStop = { axleX, time, gap };
    if (gap > STOP_TOLERANCE + ROUNDING) {
      fault(state, 'Dừng xe chưa đúng vị trí · Dừng trước vạch quá 50 cm', 5, 'stop-early', sample);
    } else if (gap < -ROUNDING) {
      fault(state, 'Dừng xe chưa đúng vị trí · Dừng quá vạch', hill ? 0 : 5, hill ? 'hill-overrun' : 'stop-overrun', sample);
    } else {
      state.events.push({ kind: 'received', label: 'Đã nhận bài · Dừng đúng vị trí', audio: 'received' });
    }
  }

  if (!state.resolved && (front.x >= stop.x + stop.lateUntil || rear.x >= stop.exit)) {
    state.resolved = true;
    fault(state, 'Không dừng xe tại vạch', hill ? 0 : 5, hill ? 'hill-skipped' : 'stop-skipped', sample);
  }
  if (state.failed) return;

  if (hill && state.firstStop && !state.passedLine) {
    if (state.firstStop.axleX - axleX > STOP_TOLERANCE + ROUNDING) {
      fault(state, 'Tụt dốc quá 50 cm', 0, 'hill-rollback', sample);
    } else if (time - state.firstStop.time > HILL_START_LIMIT + ROUNDING) {
      fault(state, 'Quá 30 giây chưa qua vạch dừng trên dốc', 0, 'hill-time', sample);
    } else if (front.x > stop.x + ROUNDING) state.passedLine = true;
  }
  state.complete = !state.failed && rear.x >= stop.exit && rear.z >= zone.top && rear.z <= zone.bottom;
}
