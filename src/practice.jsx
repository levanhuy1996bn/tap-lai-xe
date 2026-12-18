import {padInput} from './device-input.js';
import {useGraphics} from './use-graphics.js';
import {engineFrame,premiumEngine} from './game/engine-sound.js';
import {newId} from './uuid.js';
import {useVehicleSounds} from './vehicle-sounds.jsx';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  CarFront, Check, ChevronRight,
  CircleAlert, Crosshair, Flag, Focus, History, KeyRound, Keyboard, Map, Maximize, Minimize, RotateCcw,
  ScanLine, Settings, Volume2, VolumeX, X,
} from 'lucide-react';
import { lessonStep, newSession, PENALTY, score, worldPoint } from './driving.js';
import { STOP_TOLERANCE } from './stop-assessment.js';
import { Simulator } from './simulator.jsx';
import YardGuide from './yard-guide.jsx';
import {
  advanceExam, advanceExamClock, examSignal, examSnapshot,
  FAIL_MESSAGE, newExam, PASS_MESSAGE, PASS_SCORE, startExam,
} from './driving-exam.js';
import { createExamAudio } from './exam-audio.js';
import { advanceRoadExam, newRoadExam, ROAD_DISTANCE, ROAD_FAIL, ROAD_PASS, roadSnapshot, startRoadExam } from './road-exam.js';
import { ROAD_START, ROAD_ACCELERATE, ROAD_DECELERATE, ROAD_STOP } from './road-layout.js';
import { loadDrivingSettings, saveDrivingSettings, SCENERY, WEATHER } from './driving-settings.js';
import DrivingSettingsPanel, { EnvironmentOptions } from './driving-settings-panel.jsx';
import { B2_PARKING_ROADS, C1_CURVE_ROADS, C1_PARKING_ROADS, C1_WHEEL_ROADS, EXAM_BOUNDS, examProfile, examRoadHeight, examStartPose, EXAM_ROUTE,
  pathPoint, toWorld } from './exam-layout.js';
import { DEFAULT_VEHICLE, SELECTABLE_VEHICLES, VEHICLES } from './vehicles.js';
import { recordExam } from './exam-history.js';
import { qualificationProgress } from './qualification.js';
import { HistoryList, useProgress, yardAttempts } from './account.jsx';
import { readHistory } from './progress.js';
import { isManual } from './manual-driving.js';
import { acceptsDriveGearKey, cancelDriveShift, coldStart, continueDriveShift, DRIVE_PEDALS, driveShortcut,
  requestDriveShift, toggleDriveEngine, toggleDriveHandbrake } from './drive-controls.js';
import {nextView} from './game/camera-views.js';
import { CycleView, MobileHome, DriveControls, DriveHud, DriveMirrors, DriveViews, TOUCH_LAYOUT, viewsFor } from './drive-ui.jsx';
import { advanceExamTraffic, botVehicles, newExamTraffic, trafficSnapshot } from './exam-traffic.js';

const VEHICLE_PREFERENCE = 'truong-lai-ao:vehicle';
const PORTRAIT = '(orientation: portrait)';
const freeDriveCourse = {
  id: 'lai-tu-do', title: 'Lái tự do', lines: [], heightAt: examRoadHeight,
  start: examStartPose(),
};

function savedVehicle(allowC1 = false) {
  try {
    const saved = localStorage.getItem(VEHICLE_PREFERENCE);
    const id = saved === 'electric' ? 'vf5' : saved;
    return SELECTABLE_VEHICLES.find(vehicle => vehicle.id === id && (allowC1 || vehicle.licence !== 'C1')) ?? DEFAULT_VEHICLE;
  } catch {
    return DEFAULT_VEHICLE;
  }
}

function VehiclePicker({ vehicle, onChange, allowC1 = false, transmission }) {
  const { body, wheelbase, steerLimit } = vehicle;
  return <>
    {transmission === 'manual' ? <p className="vehicle-specs">Xe sát hạch B số sàn · {vehicle.label}</p> :
      <label className="vehicle-picker">Xe sát hạch
      <select value={vehicle.id} onChange={onChange}>
        <optgroup label="B số tự động">
          {SELECTABLE_VEHICLES.filter(item => !isManual(item)).map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </optgroup>
        {!transmission && <optgroup label="B số sàn">
          {SELECTABLE_VEHICLES.filter(item => isManual(item) && item.licence !== 'C1').map(item => <option key={item.id} value={item.id}>B số sàn · {item.label}</option>)}
        </optgroup>}
        {allowC1 && <optgroup label="C1 số sàn">
          {SELECTABLE_VEHICLES.filter(item => item.licence === 'C1').map(item => <option key={item.id} value={item.id}>{item.label} số sàn</option>)}
        </optgroup>}
      </select>
    </label>}
    <p className="vehicle-specs">
      {(body.rear - body.front).toFixed(2).replace('.', ',')} m dài · {(body.halfWidth * 2).toFixed(2).replace('.', ',')} m rộng
      {' · Bán kính quay '}{(wheelbase / Math.tan(steerLimit)).toFixed(2).replace('.', ',')} m theo bánh sau
    </p>
  </>;
}

function snapshot(car) {
  return { ...car, score: score(car), step: lessonStep(car), faults: car.faults.slice() };
}

function clock(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(Math.floor(seconds % 60)).padStart(2, '0');
  return m + ':' + s;
}

function MapView({ car, guides }) {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = ref.current.getContext('2d');
    const w = ref.current.width;
    const h = ref.current.height;
    const { zone, finish, lines, map, staging, turn, entry, start, axis, gates, stop } = car.course;
    const { scale } = map;
    const mapX = gates ? map.x + Math.min(0, (car.x - map.x) / 2) : map.x;
    const x = value => w / 2 + (value - mapX) * scale;
    const y = value => h / 2 + (value - map.z) * scale;
    function paintArea(area, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x(area.left), y(area.top), (area.right - area.left) * scale, (area.bottom - area.top) * scale);
    }

    ctx.fillStyle = '#e8ece1';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#dfe5d8';
    ctx.fillRect(0, y(-8.6), w, 2);
    paintArea(zone, finish ? '#accbd2' : stop ? '#dce4d9' : '#d4e3d2');
    if (finish && !gates) paintArea(finish, '#d4e3d2');
    ctx.fillStyle = '#f9fbf4';
    for (const line of lines) {
      ctx.fillRect(x(line.x - line.width / 2), y(line.z - line.length / 2), line.width * scale, line.length * scale);
    }
    const target = finish || zone;
    if (gates) {
      for (const gate of [gates.entry, gates.exit]) {
        ctx.fillRect(x(gate) - 1, y(gates.top), 2, (gates.bottom - gates.top) * scale);
      }
    } else if (finish) {
      ctx.fillRect(x(finish.left) - 1, y(finish.top), 2, (finish.bottom - finish.top) * scale);
    }
    if (stop) {
      ctx.fillRect(x(stop.x) - 1, y(zone.top), 3, (zone.bottom - zone.top) * scale);
      if (guides) paintArea({ ...zone, left: stop.x - STOP_TOLERANCE, right: stop.x }, '#e7be56');
    } else if (!finish || !gates) {
      ctx.fillStyle = '#526a57';
      ctx.font = '700 16px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('P', x((target.left + target.right) / 2), y((target.top + target.bottom) / 2) + 5);
    }

    if (guides && !stop) {
      const startMark = entry || staging;
      ctx.strokeStyle = '#8a7332';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      if (entry) {
        ctx.moveTo(x(start.x), y(axis));
        ctx.lineTo(x(zone.right), y(axis));
      } else {
        ctx.moveTo(x(staging.x), y(staging.z - 1.8));
        ctx.lineTo(x(staging.x), y(staging.z + 1.8));
      }
      ctx.stroke();
      ctx.setLineDash([]);
      for (const point of turn ? [startMark, turn] : [startMark]) {
        ctx.fillStyle = '#f2cb5c';
        ctx.strokeStyle = '#6d5520';
        ctx.beginPath();
        ctx.arc(x(point.x), y(point.z), 5.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      if (turn) {
        ctx.fillStyle = '#483a20';
        ctx.font = '700 11px system-ui';
        ctx.fillText('Đổi lái', x(turn.x) - 6, y(turn.z) + 16);
      }
    }

    for (const fault of [...car.faults, ...(car.stopAssessment?.events.filter(event => event.kind === 'fault') ?? [])]) {
      ctx.fillStyle = '#c34f36';
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(x(fault.x), y(fault.z), 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(x(car.x), y(car.z));
    ctx.rotate(-car.yaw);
    ctx.fillStyle = '#304d3d';
    ctx.beginPath();
    const { front, rear, halfWidth } = car.vehicle.body;
    ctx.roundRect(-halfWidth * scale, front * scale, 2 * halfWidth * scale, (rear - front) * scale, 4);
    ctx.fill();
    ctx.fillStyle = '#f6efd4';
    ctx.fillRect(-0.65 * scale, -2.77 * scale, 1.3 * scale, 0.47 * scale);
    ctx.fillStyle = '#ffd664';
    ctx.fillRect(-0.9 * scale, -1.15, 1.8 * scale, 2.3);
    ctx.restore();
  }, [car, guides]);

  return <canvas ref={ref} width="340" height="248" role="img"
    aria-label={'Sơ đồ ' + car.course.title + ', vị trí xe và các điểm cán vạch'} />;
}

function ExamMapView({ car, routeIndex, traffic = [], parkingBay, profile = examProfile(car.vehicle) }) {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = ref.current.getContext('2d');
    const { width, height } = ref.current;
    const { left, right, top, bottom } = profile.bounds;
    const scale = Math.min((width - 20) / (right - left), (height - 14) / (bottom - top));
    const x = value => width / 2 + (value - (left + right) / 2) * scale;
    const y = value => height / 2 + (value - (top + bottom) / 2) * scale;
    ctx.fillStyle = '#dce7d5';
    ctx.fillRect(0, 0, width, height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    function draw(stage, color, lineWidth) {
      ctx.beginPath();
      stage.points.forEach(({ x: px, z }, i) => i ? ctx.lineTo(x(px), y(z)) : ctx.moveTo(x(px), y(z)));
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
    function direction(stage, at, color, size) {
      const point = pathPoint(stage, at);
      ctx.save();
      ctx.translate(x(point.x), y(point.z));
      ctx.rotate(point.angle);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(-size / 2, -size / 2);
      ctx.lineTo(size / 2, 0);
      ctx.lineTo(-size / 2, size / 2);
      ctx.stroke();
      ctx.restore();
    }
    const alternate = profile.id === 'B' ? [...C1_WHEEL_ROADS, ...C1_CURVE_ROADS, ...C1_PARKING_ROADS, ...B2_PARKING_ROADS]
      : [...EXAM_ROUTE.filter(stage => stage.lesson === 4 || stage.kind === 'curves' || stage.site === 'B1'), ...B2_PARKING_ROADS];
    alternate.forEach(stage =>
      draw({ points: stage.points.map(p => ({ x: p.x * profile.scale, z: p.z * profile.scale })) }, '#8ca49d', 3));
    profile.route.forEach(stage => draw(stage, '#52645a', 6));
    if (routeIndex !== undefined) {
      const activeStage = profile.route[routeIndex];
      draw(activeStage, '#ffe08a', 3);
      direction(activeStage, activeStage.length * 0.65, '#304640', 5);
    }
    for (const [index, stage] of profile.route.entries()) {
      for (const bay of stage.bays ?? []) {
        const center = toWorld(stage.frame, (bay.zone.left + bay.zone.right) / 2, (bay.zone.top + bay.zone.bottom) / 2);
        ctx.fillStyle = routeIndex === index && bay.bay === parkingBay ? '#ffdd78' : '#6d8274';
        ctx.fillRect(x(center.x) - 2, y(center.z) - 2, 4, 4);
      }
    }
    for (const bot of traffic) {
      if (!bot.visible) continue;
      ctx.fillStyle = bot.paint;
      ctx.beginPath();
      ctx.arc(x(bot.x), y(bot.z), 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#392e24';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = '#233c34';
    ctx.beginPath();
    ctx.arc(x(car.x), y(car.z), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fffdf1';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }, [car.x, car.z, profile, routeIndex, traffic, parkingBay]);
  return <canvas ref={ref} width={340} height={248} role="img" aria-label="Sân sa hình nhìn từ trên cao" />;
}

function RoadMap({ layout, progress = ROAD_START }) {
  const canvas = useRef(null);
  useEffect(() => {
    const { width, height } = canvas.current;
    const ctx = canvas.current.getContext('2d');
    const scale = (width - 30) / layout.main.length;
    const x = coordinate => 15 + coordinate * scale;
    const y = coordinate => height * .63 + coordinate * scale;
    ctx.fillStyle = '#e5ede0';
    ctx.fillRect(0, 0, width, height);
    ctx.beginPath();
    layout.main.points.forEach((point, index) => index ? ctx.lineTo(x(point.x), y(point.z)) : ctx.moveTo(x(point.x), y(point.z)));
    ctx.strokeStyle = '#52665e';
    ctx.lineWidth = 7;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
    [ROAD_START, ROAD_ACCELERATE.from, ROAD_DECELERATE.from, ROAD_STOP.start].forEach((at, i) => {
      const point = layout.point(at);
      ctx.fillStyle = '#ecce76';
      ctx.beginPath();
      ctx.arc(x(point.x), y(point.z), 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#233c34';
      ctx.font = 'bold 9px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(i + 1, x(point.x), y(point.z));
    });
    const car = layout.point(progress);
    ctx.fillStyle = '#263e34';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x(car.x), y(car.z), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }, [layout, progress]);
  return <canvas ref={canvas} width="340" height="125" role="img" aria-label="Sơ đồ tuyến đường trường và bốn điểm sát hạch" />;
}

function guideFor(car) {
  if (car.done) return null;
  const { course } = car;
  if (course.stop) {
    const assessment = car.stopAssessment;
    if (assessment.resolved) {
      const hill = course.stop.type === 'hill';
      const text = hill && !assessment.passedLine ? 'Lên ga qua vạch, không để xe tụt dốc' : 'Đi tiếp qua vạch ra bài';
      return { text };
    }
    const front = worldPoint(car, 0, car.vehicle.body.front);
    front.x += Math.abs(Math.cos(car.yaw)) * car.vehicle.body.halfWidth;
    const gap = course.stop.x - front.x;
    if (gap < -0.01) return { text: 'Xe đã qua vạch dừng' };
    if (gap <= STOP_TOLERANCE) return { text: 'Trong khoảng dừng · Giữ phanh', highlight: true };
    return { text: 'Cản trước cách vạch ' + gap.toFixed(1).replace('.', ',') + ' m' };
  }
  if (car.step === 3) return { text: isManual(car.vehicle) ? 'Dừng xe, về N và kéo phanh tay' : 'Dừng xe và về P', highlight: true };
  if (course.finish) {
    if (car.trackPasses.includes('missed')) return { text: 'Lùi về trước vệt để căn lại' };
    if (car.step === 2) return { text: 'Tiến qua vạch đích' };
    if (car.step === 1) return { text: 'Giữ thẳng để bánh phải đi hết vệt' };
    const drift = car.z - course.axis;
    if (Math.abs(drift) <= 0.08) return { text: 'Đã gần tim đường căn, giữ thẳng lái', highlight: true };
    return { text: drift < 0 ? 'Căn xe nhẹ sang phải' : 'Căn xe nhẹ sang trái' };
  }
  if (!car.reversed) {
    const distance = course.staging.x - car.x;
    if (Math.abs(distance) <= 0.22) return { text: 'Đã ngang điểm căn', highlight: true };
    if (distance < 0) return { text: 'Đã qua điểm căn' };
    return { text: 'Còn ' + distance.toFixed(1).replace('.', ',') + ' m tới điểm căn' };
  }
  if (course.turn && car.step === 2) {
    return car.steer < -0.2 ? { text: 'Lùi chậm đến khi xe song song với lề' }
      : { text: 'Đến mốc đổi lái · Phanh rồi đánh trái', highlight: true };
  }
  if (course.turn) return { text: 'Lùi chậm đến mốc đổi lái' };
  return car.step === 2 ? { text: 'Trả lái và quan sát hai gương' } : null;
}

function manualInstruction(text) {
  return text.replace('Vào D', 'Đạp côn, vào số 1')
    .replace('Giữ phanh, về R', 'Giữ phanh, đạp côn rồi vào R')
    .replace('Giữ phanh, vào R', 'Giữ phanh, đạp côn rồi vào R')
    .replace('Thả phanh để lùi chậm', 'Nhả phanh và nhả côn từ từ để lùi chậm')
    .replace('Thả phanh để xe tự bò', 'Nhả phanh và nhả côn từ từ để xe bò')
    .replace('về P', 'về N và kéo phanh tay');
}

function ExamProgress({ result }) {
  return <section className="card lesson-card">
    <div className="card-label"><span className="icon-chip"><ScanLine size={17} /></span> Tiến trình thi</div>
    <ol>
      {result.profile.courses.map((course, index) => {
        const complete = index < result.stageIndex || result.status === 'passed';
        const current = !complete && index === result.stageIndex;
        const hasFault = result.profile.id === 'road' && result.journal.some(fault => fault.stage === index);
        return <li key={course.id} className={current ? 'current-step' : ''} aria-current={current ? 'step' : undefined}>
          <span className={'step-number' + (complete && !hasFault ? ' step-done' : '')}>
            {complete ? hasFault ? <CircleAlert size={13} /> : <Check size={13} /> : index + 1}
          </span>
          <div><strong>{course.title}</strong>
            {complete && hasFault && <p>Có lỗi</p>}
            {current && <p>{result.status === 'failed' ? 'Dừng thi' : result.received ? 'Đã nhận bài' :
              result.stageStartedAt !== null ? 'Đang chấm' : 'Chờ vào bài'}</p>}
          </div>
        </li>;
      })}
    </ol>
  </section>;
}

export default function Practice({ trial, course: practiceCourse, exam = false, tour = false, road = false, qualification = false }) {
  const assessed = exam || road;
  const audioFolder = road ? 'duong-truong' : 'sa-hinh';
  const traffic = useRef([]);
  const [withBots, setWithBots] = useState(true);
  const [bots, setBots] = useState([]);
  const run = useRef(null);
  if (assessed && !run.current) {
    let vehicle = savedVehicle(!qualification && !road);
    if (qualification?.transmission === 'manual') vehicle = VEHICLES.find(model => model.id === 'manual');
    if (qualification?.transmission === 'automatic' && isManual(vehicle)) vehicle = DEFAULT_VEHICLE;
    run.current = road ? newRoadExam(vehicle, newId()) : newExam({ vehicle });
  }
  const session = useRef(null);
  if (!session.current) session.current = coldStart(assessed ? run.current.car
    : tour ? newSession(freeDriveCourse, EXAM_BOUNDS, SELECTABLE_VEHICLES.find(v=>v.id===trial) ?? savedVehicle()) : newSession(practiceCourse, undefined, savedVehicle()));
  const audio = useRef(null);
  const heard = useRef(0);
  const [muted, setMuted] = useState(false);
  const [stored,setSettings]=useState(loadDrivingSettings);
  const premium=premiumEngine(session.current.vehicle);
  const preferences=useMemo(()=>premium?{...stored,engineSound:stored.premiumSound??true}:stored,[stored,premium]);
  const settings=useGraphics(preferences);
  const settingsDialog = useRef(null);
  const historyDialog = useRef(null);
  const yardGuide = useRef(null);
  const recordedRun = useRef(null);
  const attempt = useRef({ id: null, pending: false, revision: 0 });
  const mounted = useRef(false);
  const [attemptsLeft, setAttemptsLeft] = useState(null);
  const [starting, setStarting] = useState(false);
  const [attemptError, setAttemptError] = useState('');
  const { store, records } = useProgress();
  const qualificationIndex = road ? 2 : 1;
  const qualificationStage = useMemo(() => qualification ? qualificationProgress(records, qualification).stages[qualificationIndex] : null,
    [qualification, qualificationIndex, records]);
  const history = useMemo(() => readHistory(records, road ? 'road' : 'yard'), [records, road]);
  const updateSetting = useCallback((key, value) => {
    if (key === 'engineSound' && value) {
      audio.current ??= createExamAudio(audioFolder);
      audio.current.enable();
    }
    setSettings(current => ({ ...current, [premium&&key==='engineSound'?'premiumSound':key]: value }));
  }, [audioFolder,premium]);
  useEffect(() => saveDrivingSettings(stored), [stored]);
  const [result, setResult] = useState(() => road ? roadSnapshot(run.current) : exam ? examSnapshot(run.current) : null);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => {
    if (!exam || result.status !== 'ready') return;
    let active = true;
    let latestRequest = 0;
    async function refresh() {
      if (attempt.current.pending) return;
      const request = ++latestRequest;
      const revision = attempt.current.revision;
      const valid = () => active && request === latestRequest && revision === attempt.current.revision && !attempt.current.id;
      try {
        const remaining = await yardAttempts();
        if (valid()) setAttemptsLeft(remaining);
      } catch {
        if (valid()) setAttemptsLeft(null);
      }
    }
    refresh();
    const timer = setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [exam, result?.status]);
  const inputs = useRef({ throttle: false, brake: false, left: false, right: false, clutch: 0, slowClutch: false });
  const held = useRef(new Set());
  const pointer = useRef(new Set());
  const wheelInput = useRef(null);
  const [clutchPosition, setClutchPosition] = useState(0);
  const clutchPositionRef = useRef(0);
  const pendingGear = useRef(null);
  const [car, setCar] = useState(() => snapshot(session.current));
  const course = car.course;
  const manual = isManual(car.vehicle);
  const truck = car.vehicle.licence === 'C1';
  const transmissionLabel = truck ? 'C1 số sàn' : manual ? 'B số sàn' : 'B tự động';
  const [view, setView] = useState('chase');
  const activeView=settings.reverseOptIn&&car.gear==='R'&&view!=='surround'?'rear':view;
  const surveyStart = useRef(performance.now());
  const [signal, setSignal] = useState(null);
  const [hazards, setHazards] = useState(null);
  const [belt, setBelt] = useState(false);
  const [guides, setGuides] = useState(true);
  const mirrorRefs = useRef([]);
  const help = useRef(null);
  const [expanded, setExpanded] = useState(() => tour && window.matchMedia(TOUCH_LAYOUT).matches);
  const [examMapVisible, setExamMapVisible] = useState(() => !window.matchMedia(TOUCH_LAYOUT).matches);
  const [touchLayout, setTouchLayout] = useState(() => window.matchMedia(TOUCH_LAYOUT).matches);
  const [portrait, setPortrait] = useState(() => window.matchMedia(PORTRAIT).matches);
  const compact = touchLayout && expanded;
  const viewToggle = useCallback(() => setView(current => nextView(session.current.vehicle,current)), []);
  const {honk,hornButton,enableSignal}=useVehicleSounds(car.vehicle,settings,hazards??signal?.since,muted||car.done);
  const toggleSignal = useCallback(direction => {
    enableSignal();
    const since = performance.now();
    setSignal(current => current?.direction === direction ? null : { direction, since });
  }, [enableSignal]);
  const toggleHazards = useCallback(() => {
    enableSignal();
    const since = performance.now();
    setHazards(current => current === null ? since : null);
  }, [enableSignal]);
  const guideToggle = useCallback(() => setGuides(current => !current), []);

  const syncInputs = useCallback(() => {
    const actions = [...held.current].map(key => DRIVE_PEDALS[key]);
    for (const action of ['throttle', 'brake', 'left', 'right', 'clutch', 'slowClutch']) {
      inputs.current[action] = pointer.current.has(action) || actions.includes(action);
    }
    inputs.current.touchSteering = wheelInput.current !== null;
    inputs.current.mobileControls = touchLayout;
    if (wheelInput.current !== null) {
      inputs.current.left = Math.max(0, -wheelInput.current);
      inputs.current.right = Math.max(0, wheelInput.current);
    }
    inputs.current.clutch = inputs.current.clutch ? 1 : clutchPositionRef.current;
    inputs.current.slowClutch ||= touchLayout;
  }, [touchLayout]);

  const clearInputs = useCallback(() => {
    held.current.clear();
    pointer.current.clear();
    wheelInput.current = null;
    clutchPositionRef.current = 0;
    setClutchPosition(0);
    syncInputs();
    pendingGear.current = null;
    cancelDriveShift(session.current);
  }, [syncInputs]);

  const onInput = useCallback((action, active) => {
    if (active) pointer.current.add(action);
    else pointer.current.delete(action);
    syncInputs();
  }, [syncInputs]);
  const onSteer = useCallback(value => {
    wheelInput.current = value;
    syncInputs();
  }, [syncInputs]);

  useEffect(() => {
    const mobile = window.matchMedia(TOUCH_LAYOUT);
    const orientation = window.matchMedia(PORTRAIT);
    function update() {
      clearInputs();
      setTouchLayout(mobile.matches);
      setPortrait(orientation.matches);
    }
    mobile.addEventListener('change', update);
    orientation.addEventListener('change', update);
    return () => {
      mobile.removeEventListener('change', update);
      orientation.removeEventListener('change', update);
    };
  }, [clearInputs]);

  function toggleExpanded() {
    clearInputs();
    setExpanded(current => !current);
  }

  useEffect(() => {
    if (!expanded) return;
    function exitOnEscape(event) {
      if (event.code !== 'Escape' || help.current?.open) return;
      clearInputs();
      setExpanded(false);
    }
    const { body } = document;
    const oldOverflow = body.style.overflow;
    body.style.overflow = 'hidden';
    window.addEventListener('keydown', exitOnEscape);
    return () => {
      body.style.overflow = oldOverflow;
      window.removeEventListener('keydown', exitOnEscape);
    };
  }, [expanded, clearInputs]);

  const changeGear = useCallback(gear => {
    if (assessed && run.current.status !== 'running') return;
    if (!assessed && session.current.course.stop && !muted) {
      audio.current ??= createExamAudio(audioFolder);
      audio.current.enable();
    }
    const current = session.current;
    pendingGear.current = requestDriveShift(current, gear, padInput(inputs.current));
    setCar(snapshot(current));
  }, [assessed, audioFolder, muted]);
  const changeEngine = useCallback(() => {
    if (assessed && run.current.status !== 'running') return;
    toggleDriveEngine(session.current, padInput(inputs.current));
    setCar(snapshot(session.current));
  }, [assessed]);
  const changeHandbrake = useCallback(() => {
    if (assessed && run.current.status !== 'running') return;
    toggleDriveHandbrake(session.current, padInput(inputs.current));
    setCar(snapshot(session.current));
  }, [assessed]);
  const toggleBelt = useCallback(() => setBelt(current => !current), []);

  const tickExam = useCallback(() => {
    advanceExamClock(run.current, performance.now(), hazards === null ? signal?.direction : null);
  }, [hazards, signal]);
  const stepExam = useCallback((input, dt) => {
    const controls = { ...input, signal: hazards === null ? signal?.direction : null, hazards: hazards !== null, belt, handbrake: session.current.handbrake };
    if (road) {
      advanceRoadExam(run.current, { ...controls, scenery: settings.scenery }, dt);
      return;
    }
    const nearbyCars = traffic.current.filter(bot => bot.visible).map(bot => bot.exam.car);
    advanceExam(run.current, controls, dt, nearbyCars);
    const runStatus = run.current.status;
    if (runStatus === 'running' || (runStatus === 'passed' && run.current.profile.id === 'C1'
      && traffic.current.some(bot => bot.visible || bot.exam.status === 'ready'))) {
      advanceExamTraffic(traffic.current, run.current, dt);
    }
  }, [belt, hazards, road, signal, settings.scenery]);
  const reportFrame = useCallback(frame => {
    const current = session.current;
    if (pendingGear.current) {
      pendingGear.current = continueDriveShift(current, pendingGear.current, padInput(inputs.current));
      frame = { ...snapshot(current), pedalInputs: frame.pedalInputs };
    }
    setCar(frame);
    const phase = assessed ? run.current : null;
    if(audio.current){
      const audible=settings.engineSound&&!muted&&!current.done&&(!phase||phase.startedAt!==null)
        &&!document.hidden&&document.hasFocus()&&!document.querySelector('dialog[open]');
      audio.current.mix(settings.roadVolume,view==='driver'||view==='cabin');
      audio.current.driving(audible?current:null,belt);
      audio.current.engine(audible?engineFrame(current,inputs.current,phase?.rpm):null,settings.batterySaver);
    }
    const events = assessed ? run.current.events : frame.stopAssessment?.events;
    if (events) {
      if (!muted) audio.current?.play(events.slice(heard.current));
      heard.current = events.length;
    }
    if (assessed && current.done && recordedRun.current !== phase) {
      recordedRun.current = phase;
      recordExam(store, phase, settings, road ? 'road' : 'yard', qualification);
    }
    if (road) setResult(roadSnapshot(run.current));
    if (exam) {
      setResult(examSnapshot(run.current));
      if (traffic.current.length) setBots(trafficSnapshot(traffic.current));
    }
  }, [assessed, belt, exam, muted, qualification, road, settings, store, view]);

  useEffect(()=>{
    const silence=()=>{audio.current?.engine(null);audio.current?.driving(null)};
    window.addEventListener('blur',silence);
    document.addEventListener('visibilitychange',silence);
    return ()=>{
      window.removeEventListener('blur',silence);
      document.removeEventListener('visibilitychange',silence);
      audio.current?.close();
    };
  },[]);

  function reset(nextCourse = tour ? freeDriveCourse : practiceCourse, vehicle = session.current.vehicle, keepView = false) {
    clearInputs();
    audio.current?.stop();
    heard.current = 0;
    if (assessed) {
      setExpanded(false);
      traffic.current = [];
      setBots([]);
      run.current = road ? newRoadExam(vehicle, keepView ? run.current.layout.seed : newId()) : newExam({ vehicle });
      session.current = run.current.car;
      setResult(road ? roadSnapshot(run.current) : examSnapshot(run.current));
    } else session.current = newSession(nextCourse, tour ? EXAM_BOUNDS : undefined, vehicle);
    coldStart(session.current);
    setCar(snapshot(session.current));
    if (!keepView || (view === 'cabin' && !viewsFor(vehicle).some(option => option.id === view))) setView(touchLayout ? 'chase' : 'driver');
    setSignal(null);
    setHazards(null);
    setBelt(false);
  }

  function chooseVehicle(event) {
    const vehicle = SELECTABLE_VEHICLES.find(item => item.id === event.target.value);
    if (!vehicle || (qualification && vehicle.licence === 'C1') || attempt.current.pending || (assessed && run.current.status !== 'ready')) return;
    if (qualification?.transmission && qualification.transmission !== (vehicle.transmission ?? 'automatic')) return;
    try { localStorage.setItem(VEHICLE_PREFERENCE, vehicle.id); } catch { /* The choice still applies to this session. */ }
    reset(tour ? course : practiceCourse, vehicle, true);
  }

  async function beginExam() {
    if (run.current.status !== 'ready' || attempt.current.pending) return;
    if (qualification) {
      const stage = qualificationProgress(store.getSnapshot(), qualification).stages[qualificationIndex];
      if (!stage.unlocked || stage.passed) return;
    }
    audio.current ??= createExamAudio(audioFolder);
    if (!muted) {
      audio.current.enable();
      if (exam) audio.current.preload(['start', 'entry-nhuong-nguoi-di-bo', 'received', 'hazard', 'hazard-clear']);
    }
    if (exam) {
      attempt.current.pending = true;
      attempt.current.revision++;
      setStarting(true);
      setAttemptError('');
      try {
        attempt.current.id ??= newId();
        const allowance = await yardAttempts(attempt.current.id);
        if (!mounted.current) return;
        attempt.current.id = null;
        setAttemptsLeft(allowance.remaining);
        if (!allowance.allowed) return;
      } catch {
        if (mounted.current) setAttemptError('Chưa xác nhận được lượt thi. Hãy bấm Bắt đầu thi để thử lại.');
        return;
      } finally {
        attempt.current.pending = false;
        if (mounted.current) setStarting(false);
      }
    }
    clearInputs();
    if (exam) {
      const { intersection, profile } = run.current;
      traffic.current = withBots ? newExamTraffic(intersection, profile) : [];
    }
    if (road) startRoadExam(run.current);
    else startExam(run.current);
    if (touchLayout) setExpanded(true);
    reportFrame(snapshot(session.current));
  }

  function toggleSound() {
    if (!muted) audio.current?.stop();
    else audio.current?.enable();
    setMuted(!muted);
  }

  useLayoutEffect(() => {
    function keyDown(event) {
      if (event.metaKey || event.ctrlKey || event.altKey || help.current?.open) return;
      if (/^(SELECT|INPUT|TEXTAREA)$/.test(event.target.tagName)
        && (event.target.type !== 'range' || event.code.startsWith('Arrow'))) return;
      if (settingsDialog.current?.open || historyDialog.current?.open) return;
      if(event.code==='KeyK'){
        event.preventDefault();
        if(!event.repeat)honk(true);
        return;
      }
      const manual = isManual(session.current.vehicle);
      const { gear, pedal, signal, action } = driveShortcut(event, manual);
      const toggleGuide = !assessed && !tour && event.code === 'KeyG';
      if (!pedal && !gear && !signal && !action && !toggleGuide) return;
      event.preventDefault();
      if (pedal) {
        held.current.add(event.code);
        syncInputs();
      } else if (gear) {
        syncInputs();
        if (acceptsDriveGearKey(event, gear, pendingGear.current)) changeGear(gear);
      } else if (!event.repeat) {
        syncInputs();
        if (signal) toggleSignal(signal);
        if (action === 'view') viewToggle();
        if (action === 'belt') toggleBelt();
        if (action === 'hazards') toggleHazards();
        if (action === 'parking') changeHandbrake();
        if (action === 'engine') changeEngine();
        if (toggleGuide) guideToggle();
      }
    }

    function keyUp(event) {
      if(event.code==='KeyK')honk(false);
      if (!held.current.delete(event.code)) return;
      if (event.code === 'Space') event.preventDefault();
      syncInputs();
    }

    window.addEventListener('keydown', keyDown, true);
    window.addEventListener('keyup', keyUp, true);
    window.addEventListener('blur', clearInputs);
    return () => {
      window.removeEventListener('keydown', keyDown, true);
      window.removeEventListener('keyup', keyUp, true);
      window.removeEventListener('blur', clearInputs);
    };
  }, [honk, assessed, changeEngine, changeGear, changeHandbrake, clearInputs, tour, guideToggle, syncInputs, toggleBelt, toggleHazards, toggleSignal, viewToggle]);

  useEffect(() => {
    if (!settings.engineSound || muted) return;
    function enableEngine() {
      audio.current ??= createExamAudio(audioFolder);
      audio.current.enable();
    }
    window.addEventListener('pointerdown', enableEngine, { once: true });
    window.addEventListener('keydown', enableEngine, { once: true });
    return () => {
      window.removeEventListener('pointerdown', enableEngine);
      window.removeEventListener('keydown', enableEngine);
    };
  }, [audioFolder, settings.engineSound, muted]);

  const examReady = result?.status === 'ready';
  const showGuides = !assessed && !tour && guides;
  const guide = showGuides ? guideFor(car) : null;
  const finished = result?.status === 'passed' || result?.status === 'failed';
  const remaining = (result?.profile.duration ?? 0) - (result?.elapsed ?? 0);
  const countdown = remaining >= 0 ? clock(Math.ceil(remaining)) : '+' + clock(-remaining);
  const practiceStop = !assessed && car.stopAssessment;
  const stopEvent = practiceStop ? practiceStop.events.at(-1) : null;
  const faults = assessed ? result.journal : practiceStop ? practiceStop.events.filter(event => event.kind === 'fault') : car.faults;
  const points = assessed ? result.score : car.score;
  const faultReason = result?.status === 'failed' ? result.journal.at(-1)?.label : null;
  const examNote = touchLayout ? result?.note?.replace(/ \([B12F]\)/g, '') : result?.note;
  const autoGear = tour ? car.autoGear ?? 1 : result?.autoGear;
  const sceneResult = tour ? { intersectionLights: [1, 2].map(pass =>
    examSignal({ intersection: { now: (performance.now() - surveyStart.current) / 1000 } }, pass)) } : result;

  return <>
    <main className="shell">
      <div className="intro">
        <div>
          <div className="breadcrumb"><Flag size={15} /> {qualification ? <a href={qualification.home}>{qualification.title}</a> : road ? 'Tuyến luyện' : 'Sân tập'} <ChevronRight size={14} /> {tour ? 'Sân B và C1' : transmissionLabel}</div>
          <h1>{qualification ? 'Sát hạch ' + (road ? 'đường trường' : 'sa hình') : exam ? 'Thi thử liên hoàn' : course.title}<span>.</span></h1>
          <p>{road ? 'Lái tuyến ' + ROAD_DISTANCE + ' m và thực hiện bốn hiệu lệnh của sát hạch viên.' : exam ? result.profile.courses.length + ' bài liên hoàn, dùng chung thời gian và điểm.' : tour
            ? 'Chọn xe và luyện lái trên sân sa hình theo ý bạn.' : course.summary}</p>
        </div>
        {tour&&trial&&<a className="button button-light" href={'/xem-xe/'+trial}>Về showroom</a>}
        <button className="button button-light keyboard-help" onClick={() => { clearInputs(); help.current.showModal(); }}>
          <Keyboard size={19} /> Phím điều khiển
        </button>
      </div>

      <div className="workbench">
        <section data-contrast={settings.highContrast} className={'sim hud-' + settings.hud + ' steer-' + settings.steerMode
          + (expanded ? ' sim-expanded' : '') + (truck ? ' sim-c1' : '')
          + (compact ? ' compact-sim' : '') + (exam ? ' sim-yard-exam' : '')} aria-label={road ? 'Tuyến lái xe đường trường' : 'Sân tập lái xe'}>
          {compact&&<MobileHome onLeave={()=>{
            clearInputs();
            return !assessed||examReady||finished||window.confirm('Rời bài đang làm và về sảnh?');
          }}/>}
          <div className="sim-bar">
            <div className="view-label"><Focus size={18} /><span>Góc nhìn</span></div>
            <div className="sim-actions">
              {!examReady&&hornButton}
              {compact&&<CycleView vehicle={car.vehicle} view={view} setView={setView}/>}
              {!compact&&<DriveViews views={viewsFor(car.vehicle)} view={view} setView={setView} />}
              <button type="button" aria-label="Cài đặt mô phỏng" title="Cài đặt mô phỏng"
                onClick={() => { clearInputs(); settingsDialog.current.showModal(); }}><Settings size={17} /></button>
              {!compact && !examReady && <button type="button" onClick={toggleExpanded}
                aria-label={expanded ? 'Thu nhỏ sân' : 'Mở rộng sân'} title={expanded ? 'Thu nhỏ sân' : 'Mở rộng sân'}>
                {expanded ? <Minimize size={16} /> : <Maximize size={16} />}
              </button>}
              {(assessed || practiceStop) && <button className="drive-bar-detail" type="button" aria-pressed={!muted} onClick={toggleSound}>
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />} Âm báo
              </button>}
              {!assessed && !tour && <button className="drive-bar-detail" type="button" aria-pressed={showGuides} title="Bật hoặc tắt điểm căn (G)" onClick={guideToggle}>
                <Crosshair size={16} /><span>Điểm căn</span><kbd>G</kbd>
              </button>}
            </div>
          </div>

          {examReady && <section className="exam-preview" aria-labelledby="exam-preview-title">
            <div className="exam-preview-heading">
              <div>
                <h2 id="exam-preview-title">{road ? 'Chuẩn bị lái đường trường' : 'Chuẩn bị thi sa hình'}</h2>
                <p>{result.profile.courses.length} bài · {result.profile.duration / 60} phút · Đạt từ {PASS_SCORE}/100 điểm.</p>
              </div>
              {qualificationStage?.passed ? <a className="button exam-primary" href={qualification.home}>Đã đạt · Xem tiến độ</a> :
                <button type="button" className="button exam-primary" onClick={beginExam}
                  disabled={starting || (exam && attemptsLeft === 0 && !attemptError)}>{starting ? 'Đang xác nhận…' : 'Bắt đầu thi'}</button>}
            </div>
            {exam && <div className="yard-allowance">
              <strong role="status">{attemptsLeft === null ? 'Tối đa 5 lượt thi miễn phí mỗi ngày' : `Còn ${attemptsLeft}/5 lượt thi miễn phí hôm nay`}</strong>
              <span>{attemptsLeft === 0 ? 'Đã hết lượt hôm nay. Bạn vẫn có thể lái tự do.' : 'Lái tự do không tính lượt.'} Làm mới lúc 00:00 giờ Việt Nam.</span>
              {attemptError && <p role="alert">{attemptError}</p>}
            </div>}
            <div className="exam-setup">
              <div className="exam-environment"><EnvironmentOptions settings={settings} update={updateSetting} /></div>
              <div className="exam-setup-actions">
                {exam && <label className="traffic-choice"><input type="checkbox" checked={withBots}
                  onChange={event => setWithBots(event.target.checked)} /> Thi cùng {botVehicles(result.profile).length} {truck ? 'xe tải bot' : 'xe bot'}</label>}
                {exam && <a className="button" href="/lai-tu-do"><CarFront size={16} aria-hidden="true" /> Lái tự do</a>}
                <button className="button" type="button" onClick={() => historyDialog.current.showModal()}><History size={16} aria-hidden="true" /> Lịch sử thi</button>
              </div>
            </div>
            {road ? <figure>
              <div className="yard-preview-map"><RoadMap layout={result.roadLayout} /></div>
              <figcaption>Tuyến luyện rút gọn gồm khởi hành, tăng tốc, giảm tốc và dừng vào ô bên phải.</figcaption>
            </figure> : <button type="button" className="button exam-guide-link" aria-controls="yard-guide-title"
              onClick={() => yardGuide.current?.focus()}>
              <Map size={17} aria-hidden="true" /> Xem bản đồ và hướng dẫn từng bài
            </button>}
            <p className="exam-view-note">{!touchLayout && <kbd>X</kbd>} Chuyển lần lượt qua các góc nhìn của xe.</p>
          </section>}

          {!examReady && <div className="viewport">
            <Simulator course={course} session={session} inputs={inputs} view={activeView} signal={signal} hazards={hazards}
              vehicle={car.vehicle} guides={showGuides} onFrame={reportFrame} mirrorRefs={mirrorRefs}
              settings={settings} handbrake={car.handbrake} belt={belt} exam={exam} road={road} tour={tour}
              result={sceneResult} traffic={traffic} showBots={bots.length > 0} tickExam={tickExam} stepExam={stepExam} />
            <DriveMirrors view={activeView} settings={settings} xforce={car.vehicle.id === 'xforce'} truck={truck} mirrorRefs={mirrorRefs} />
            {guide && <div className={'waypoint' + (guide.highlight ? ' reached' : '')}><Crosshair size={15} />{guide.text}</div>}
            <DriveHud car={car} autoGear={autoGear} rpm={car.engineOn ? result?.rpm : (result?.rpm == null ? null : 0)} signal={signal} hazards={hazards}
              onSignal={toggleSignal} onHazards={toggleHazards} />
            {road && <div className="fullscreen-score">{points}/100 · {countdown}</div>}
            {exam && expanded && !finished && <div className="yard-exam-hud">
              <div className="yard-exam-status" aria-label="Tiến độ lượt thi">
                <strong>{result.pass ? `Ngã tư · Lượt ${result.pass}`
                  : result.profile.courses[result.stageIndex].title}</strong>
                <time aria-label={remaining < 0 ? 'Thời gian quá giờ' : 'Thời gian còn lại'}>{countdown}</time>
                <span aria-label={`${points} trên 100 điểm`}>{points}/100</span>
                <button type="button" aria-label="Bản đồ thu nhỏ" aria-expanded={examMapVisible}
                  aria-controls="yard-exam-map" onClick={() => setExamMapVisible(current => !current)}><Map size={17} /></button>
              </div>
              <div id="yard-exam-map" className="yard-exam-map" hidden={!examMapVisible}>
                {examMapVisible && <ExamMapView car={car} routeIndex={result.routeIndex} traffic={bots}
                  parkingBay={result.parkingBay} profile={result.profile} />}
              </div>
            </div>}
            {tour && expanded && !compact && <a className="free-drive-exit button button-light" href={trial?'/xem-xe/'+trial:'/truong-lai'}>{trial?'Về showroom':'Thoát lái tự do'}</a>}
            {car.notice && !finished && <div className="notice" role="status"><CircleAlert size={16} />{car.notice}</div>}
            {road && result.status === 'running' && <div className="road-cue" role="status" aria-label="Hiệu lệnh sát hạch viên">
              <small>Sát hạch viên</small><strong>{result.cue.message}</strong>{examNote && <span>{examNote}</span>}
            </div>}
            {assessed && result.status === 'running' && (road ? result.lastEvent?.kind === 'fault' : result.danger || result.lastEvent) && <div className="exam-event" role="status">
              {result.danger ? 'Nguy hiểm · Phanh dừng và bật đèn cảnh báo' + (touchLayout ? '' : ' (H)') : result.lastEvent?.message}
            </div>}
            {exam && result.status === 'running' && (examNote || result.signal) && <div className="exam-instruction">
              {result.signal && <strong className={result.signal.color}>{result.signal.color === 'red'
                ? 'Đèn đỏ · ' + result.signal.seconds + ' giây' : (result.signal.color === 'amber' ? 'Đèn vàng · ' : 'Đèn xanh · ') + result.signal.seconds + ' giây'}</strong>}
              {examNote && <span>{examNote}</span>}
            </div>}
            {assessed && finished && <div className="exam-ready">
              <div className="exam-result" role="status">
                <h2>{result.status === 'passed' ? (road ? ROAD_PASS : PASS_MESSAGE) : (road ? ROAD_FAIL : FAIL_MESSAGE)}</h2>
                {faultReason && <p>{faultReason}{result.score < PASS_SCORE && ' · Điểm dưới ' + PASS_SCORE}.</p>}
                <p>{result.score}/100 điểm · {clock(result.elapsed)} · {faults.length} lỗi</p>
                {qualification && result.status === 'passed'
                  ? <a className="button exam-primary" href={qualification.home}>{road ? 'Xem phiếu kết quả' : 'Xem tiến độ'}</a>
                  : <button type="button" className="button exam-primary" onClick={() => reset()}><RotateCcw size={16} /> Thi lại</button>}
              </div>
            </div>}
            {stopEvent && !car.done && <div className="exam-event" role="status">
              {stopEvent.label}{stopEvent.points > 0 && ' · Trừ ' + stopEvent.points + ' điểm'}
            </div>}
            {!assessed && car.done && <div className="done" role="status">
              {practiceStop?.failed ? <CircleAlert size={22} /> : <Check size={22} />}
              <div>
                <strong>{practiceStop?.failed ? stopEvent.label : 'Hoàn thành bài tập'}</strong>
                <span>{practiceStop?.failed ? 'Đình chỉ bài tập · ' : ''}{points}/100 điểm · {faults.length} lỗi · {clock(car.elapsed)}</span>
              </div>
            </div>}
          </div>}

          <DriveControls key={(portrait ? 'portrait' : 'landscape') + (compact ? '-compact' : '')} car={car} settings={settings} touchLayout={touchLayout} compact={compact} showMobileBelt={assessed}
            hidden={examReady} onInput={onInput} onSteer={onSteer} clutchPosition={clutchPosition} clutchHeld={inputs.current.clutch === 1}
            onClutchPosition={position => {
              setClutchPosition(position);
              clutchPositionRef.current = position / 100;
              syncInputs();
            }}
            onGear={changeGear} onEngine={changeEngine} onHandbrake={changeHandbrake}
            signal={signal} onSignal={toggleSignal} belt={belt} onBelt={toggleBelt} hazards={hazards} onHazards={toggleHazards} />
        </section>

        <aside className="side-panel">
          {tour ? <section className="card" aria-label="Lái tự do">
            <div className="card-label"><span className="icon-chip"><Flag size={17} /></span> Lái tự do</div>
            <p>Xuất phát từ đầu sân. Tập tăng tốc và đổi số đến 40 km/h. Tự do tập lại bất kỳ lúc nào.</p>
            <VehiclePicker vehicle={car.vehicle} onChange={chooseVehicle} />
          </section> : <section className="card score-card" aria-label={assessed ? 'Điểm toàn lượt thi' : 'Điểm lượt tập'}>
            <div className="card-label"><span className="icon-chip"><Flag size={17} /></span> {assessed ? 'Lượt thi' : 'Lượt tập'}
              <span className="vehicle"><CarFront size={14} /> {transmissionLabel}</span>
            </div>
            {(!assessed || examReady) && <VehiclePicker vehicle={car.vehicle} onChange={chooseVehicle}
              allowC1={exam && !qualification} transmission={qualification?.transmission} />}
            {assessed && !examReady && <p className="vehicle-specs">{car.vehicle.label}</p>}
            <div className="score-line">
              <div className="score-value">{points}<span> / 100</span></div>
              <span className={'fault-count' + (faults.length || (!assessed && car.stalls) ? ' has-fault' : '')}>
                <span /> {faults.length + (assessed ? 0 : car.stalls)} lỗi
              </span>
            </div>
            <div className="score-rail" role="meter" aria-label="Điểm" aria-valuemin={0} aria-valuemax={100} aria-valuenow={points}>
              <span style={{ width: points + '%' }} />
            </div>
            {assessed ? <div className={'exam-countdown' + (remaining < 0 ? ' exam-overtime' : '')}>
              <span>{remaining < 0 ? 'Quá giờ' : 'Thời gian còn lại'}</span>
              <time aria-label={remaining < 0 ? 'Quá thời gian toàn lượt' : 'Thời gian còn lại'}>{countdown}</time>
            </div> : <div className="score-foot"><span> {practiceStop ? 'Chấm theo vị trí dừng' : '−' + PENALTY + ' điểm mỗi lần cán vạch'}</span><time>{clock(car.elapsed)}</time></div>}
            {!assessed && car.stalls > 0 && <p className="vehicle-specs">Chết máy {car.stalls} lần · −{car.stalls * PENALTY} điểm</p>}
            {!assessed && faults.length > 0 && <ol className="faults" aria-label="Lỗi trong bài tập">
              {faults.map((fault, i) => <li key={i}><CircleAlert size={13} />{fault.label}
                <time>{clock(fault.time)}</time><strong>{fault.points === 0 ? 'Đình chỉ' : '−' + (fault.points ?? PENALTY)}</strong></li>)}
            </ol>}
          </section>}

          {!(exam && expanded) && <section className="card map-card" aria-label="Sơ đồ sân tập">
            <div className="card-label"><span className="icon-chip"><Map size={17} /></span> Sơ đồ sân</div>
            <div className="mini-map">{road ? <RoadMap layout={result.roadLayout} progress={result.progress} /> : exam || tour ? <ExamMapView car={car} routeIndex={result?.routeIndex} traffic={bots} parkingBay={result?.parkingBay} profile={result?.profile} />
              : <MapView car={car} guides={showGuides} />}</div>
            <div className="map-legend">
              <span><i className="vehicle-dot" /> Xe</span>
              {showGuides && <span><i className="guide-dot" /> Điểm căn</span>}
              {road ? <span>{Math.round(result.progress)} m / {ROAD_DISTANCE} m</span> : exam || tour ? <>{exam && <span><i className="guide-dot" /> Đoạn và hướng đang đi</span>}<span><i className="other-road-dot" /> Các nhánh khác</span></> : <>
                <span><i className="bay-dot" /> {course.stop ? 'Vạch dừng' : course.finish ? 'Vùng đích' : 'Ô đỗ'}</span>
                {course.finish && <span><i className="track-dot" /> Vệt bánh</span>}
              </>}
              {bots.length > 0 && <span><i className="bot-dot" /> Xe bot</span>}
              {(car.faults.length > 0 || (practiceStop && faults.length > 0)) && <span><i className="fault-dot" /> Vị trí lỗi</span>}
            </div>
            {bots.length > 0 && <ul className="traffic-status" aria-label="Tiến độ xe bot">
              {bots.map(bot => <li key={bot.id}><strong>{bot.label}</strong><span>{
                bot.status === 'ready' ? 'Chờ xuất phát' : bot.status === 'passed' ? 'Đã hoàn thành · ' + bot.score + '/100'
                  : bot.status === 'failed' ? ['Đình chỉ', bot.failure].filter(Boolean).join(' · ')
                    : bot.status === 'withdrawn' ? 'Đã rời lượt'
                    : bot.holding || ('Bài ' + bot.lesson + ((truck ? bot.lesson === 7 : [7, 10].includes(bot.lesson)) ? ' · Ô ' + bot.bay : ''))}</span></li>)}
            </ul>}
          </section>}

          {assessed && <>
            <ExamProgress result={result} />
            <section className="card exam-journal" aria-label="Nhật ký lỗi">
              <div className="card-label"><span className="icon-chip"><CircleAlert size={17} /></span> Nhật ký lỗi</div>
              {faults.length ? <ol className="faults">
                {faults.map((fault, i) => <li key={i}>
                  <time>{clock(fault.time)}</time>
                  <div><strong>{fault.course}</strong><span>{fault.label}</span></div>
                  <strong>{fault.points ? '−' + fault.points : 'Đình chỉ'}</strong>
                </li>)}
              </ol> : <p>Chưa ghi nhận lỗi.</p>}
            </section>
          </>}

          {!assessed && !tour && <section className="card lesson-card">
            <div className="card-label"><span className="icon-chip"><ScanLine size={17} /></span> Trình tự luyện tập</div>
            <ol>
              {course.steps.map((step, i) => {
                const completed = !practiceStop?.failed && (car.done || i < car.step);
                const active = !car.done && i === car.step;
                return <li key={step.title} className={active ? 'current-step' : ''}
                  aria-current={active ? 'step' : undefined}>
                  <span className={'step-number' + (completed ? ' step-done' : '')}>{completed ? <Check size={13} /> : i + 1}</span>
                  <div><strong>{manual ? manualInstruction(step.title) : step.title}</strong>
                    {active && <p>{manual ? manualInstruction(step.detail) : step.detail}</p>}</div>
                </li>;
              })}
            </ol>
          </section>}
        </aside>

        <div className="workbench-footer">
          {manual ? <span><KeyRound size={15} /> Giữ phanh và <kbd>C</kbd>, bấm <kbd>I</kbd> để nổ máy. Dùng <kbd>Shift+1</kbd> để vào số 1 rồi bấm <kbd>F</kbd> hạ phanh tay.</span>
            : <span><KeyRound size={15} /> Giữ <kbd>Space</kbd>, bấm <kbd>I</kbd> để nổ máy, chọn <kbd>D</kbd> tiến hoặc <kbd>R</kbd> lùi, rồi hạ phanh tay bằng <kbd>F</kbd>.</span>}
          {!assessed && <button type="button" className="button button-light" onClick={() => reset()}><RotateCcw size={16} /> {tour ? 'Đặt lại xe' : 'Tập lại'}</button>}
        </div>
      </div>
      {examReady && exam && <YardGuide examProfile={result.profile} previewRef={yardGuide} />}
    </main>

    <DrivingSettingsPanel tripAction={compact&&tour&&trial&&<a className="button button-light" href={'/xem-xe/'+trial}>Về showroom</a>} dialog={settingsDialog} graphics={settings} settings={preferences} vehicle={car.vehicle} update={updateSetting} views={viewsFor(car.vehicle)} view={view}
      setView={setView} expanded={expanded} toggleExpanded={toggleExpanded} exam={assessed} muted={muted} toggleSound={toggleSound} />
    {assessed && <dialog ref={historyDialog} className="help exam-history">
      <div className="help-heading"><h2>Lịch sử thi</h2>
        <form method="dialog"><button aria-label="Đóng lịch sử thi" className="button button-light"><X size={19} /></button></form>
      </div>
      <HistoryList entries={history} detail={entry => [clock(entry.seconds), WEATHER[entry.weather]?.label, SCENERY[entry.scenery]].filter(Boolean).join(' · ')} />
    </dialog>}
    <dialog ref={help} className="help">
      <div className="help-heading"><h2>Phím điều khiển</h2>
        <form method="dialog"><button aria-label="Đóng" className="button button-light"><X size={19} /></button></form>
      </div>
      <dl>
        <div><dt>Ga</dt><dd><kbd>W</kbd> <kbd>↑</kbd></dd></div>
        <div><dt>Phanh</dt><dd><kbd>S</kbd> <kbd>Space</kbd></dd></div>
        <div><dt>Đánh lái</dt><dd><kbd>←</kbd> <kbd>→</kbd></dd></div>
        {manual ? <>
          <div><dt>Đạp côn · Nhả côn chậm</dt><dd><kbd>C</kbd> <kbd>V</kbd></dd></div>
          <div><dt>Số tiến · Lùi · Mo</dt><dd><kbd>Shift+1</kbd> <kbd>Shift+2</kbd> <kbd>3–5</kbd> <kbd>R</kbd> <kbd>N</kbd></dd></div>
        </> : <div><dt>Tiến · Lùi · Mo · Đỗ</dt><dd><kbd>D</kbd> <kbd>R</kbd> <kbd>N</kbd> <kbd>P</kbd></dd></div>}
        <div><dt>Chuyển sang góc nhìn tiếp theo</dt><dd><kbd>X</kbd></dd></div>
        <div><dt>Xi nhan trái · phải</dt><dd><kbd>1</kbd> <kbd>2</kbd></dd></div>
        <div><dt>Động cơ · Phanh tay</dt><dd><kbd>I</kbd> <kbd>F</kbd></dd></div>
        <div><dt>Dây an toàn · Đèn cảnh báo</dt><dd><kbd>B</kbd> <kbd>H</kbd></dd></div>
        {!assessed && !tour && <div><dt>Bật hoặc tắt điểm căn</dt><dd><kbd>G</kbd></dd></div>}
      </dl>
    </dialog>
  </>;
}
