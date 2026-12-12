export function createExamAudio(folder = 'sa-hinh') {
  let context;
  let current;
  let sequence = Promise.resolve();
  let generation = 0;
  let motor;
  const buffers = new Map();
  const Audio = window.AudioContext || window.webkitAudioContext;

  function stop() {
    generation++;
    current?.stop();
    current = null;
    sequence = Promise.resolve();
  }

  function enable() {
    if (!Audio) return;
    context ||= new Audio();
    if (context.state === 'suspended') void context.resume().catch(() => {});
  }

  function buffer(name) {
    if (!buffers.has(name)) {
      const url = import.meta.env.BASE_URL + 'audio/' + folder + '/' + name + '.wav';
      buffers.set(name, fetch(url).then(response => {
        if (!response.ok) throw new Error('Không tải được âm báo');
        return response.arrayBuffer();
      }).then(data => context.decodeAudioData(data)).catch(() => {
        buffers.delete(name);
        return null;
      }));
    }
    return buffers.get(name);
  }

  function play(events) {
    if (!context || !events.length) return;
    const failure = events.findIndex(event => event.kind === 'failed');
    if (failure >= 0) {
      stop();
      events = events.slice(Math.max(0, failure - 1), failure + 1);
    } else {
      const urgent = events.findLastIndex(event => event.kind === 'hazard' || event.kind === 'hazard-clear');
      if (urgent >= 0) {
        stop();
        events = events.slice(urgent);
      }
    }

    const version = generation;
    for (const { audio } of events) {
      if (audio === 'silent') continue;
      const pending = buffer(audio);
      sequence = sequence.then(async () => {
        const clip = await pending;
        if (!clip || version !== generation || context.state !== 'running') return;
        await new Promise(resolve => {
          const source = context.createBufferSource();
          current = source;
          source.buffer = clip;
          source.connect(context.destination);
          source.onended = () => {
            if (current === source) current = null;
            source.disconnect();
            resolve();
          };
          source.start();
        });
      }).catch(() => {});
    }
  }

  function engine(active, rpm, electric) {
    if (!context || context.state !== 'running' || (!active && !motor)) return;
    if (!motor) {
      const oscillator = context.createOscillator();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      gain.gain.value = 0;
      oscillator.connect(filter).connect(gain).connect(context.destination);
      oscillator.start();
      motor = { oscillator, filter, gain };
    }
    const { oscillator, filter, gain } = motor;
    oscillator.type = electric ? 'sine' : 'triangle';
    oscillator.frequency.setTargetAtTime(Math.max(25, rpm / (electric ? 9 : 19)), context.currentTime, 0.12);
    filter.frequency.setTargetAtTime(electric ? 520 : 210, context.currentTime, 0.12);
    gain.gain.setTargetAtTime(active ? electric ? 0.026 : 0.045 : 0, context.currentTime, 0.10);
  }

  return {
    enable,
    preload(names) {
      if (context) names.forEach(name => { void buffer(name); });
    },
    play,
    engine,
    stop,
    close() {
      stop();
      motor?.oscillator.stop();
      if (context && context.state !== 'closed') void context.close().catch(() => {});
    },
  };
}
