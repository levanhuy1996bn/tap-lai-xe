import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Building2, CircleAlert, Clock3, Flag, Maximize, Minimize, Mountain, Settings, Trees } from 'lucide-react';
import { datRpc, deliveryRpc, useProgress } from './account.jsx';
import {
  advanceDat, datHistory, DAT_LONG_ROUTE, DAT_ROUTES, DAT_SAVE_INTERVAL, DAT_TARGETS, formatDatDistance as distance, newDatRun,
  createDeliveryRoute, generateDatExploration, generateDatRoute,
} from './dat.js';
import { DELIVERY_BAY, deliveryCategories, deliveryGuidance } from './dat-delivery.js';
import { pendingDeliveryReceipts, saveDeliveryReceipt } from './dat-delivery-journal.js';
import { loadDrivingSettings, saveDrivingSettings } from './driving-settings.js';
import { DAT_WEATHER, datDayPart, datHour, datTimestamp } from './dat-clock.js';
import { isManual } from './manual-driving.js';
import { cancelDriveShift, continueDriveShift, driveShortcut, requestDriveShift,
  toggleDriveEngine, toggleDriveHandbrake } from './drive-controls.js';
import { DriveControls, DriveHud, DriveMirrors, DriveViews, TOUCH_LAYOUT, viewsFor } from './drive-ui.jsx';
import DrivingSettingsPanel from './driving-settings-panel.jsx';
import { MANUAL_QUALIFICATION_HOME } from './qualification.js';
import { Simulator } from './simulator.jsx';
import { DAT_EXPLORATION_VEHICLES, DAT_REGISTERED_VEHICLES, DAT_TRAINING_VEHICLES, DEFAULT_VEHICLE } from './vehicles.js';

const ICONS = { city: Building2, highlands: Mountain, plains: Trees };
const DATE = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' });
const SIM_DATE = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh',
});
const SIM_TIME = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Ho_Chi_Minh',
});
const elapsed = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const DEFAULT_INPUT = { throttle: false, brake: false, left: false, right: false, clutch: 0, slowClutch: false };
const MAP_SCALE = 1.65;
const MAP_WIDTH = 264;
const MAP_HEIGHT = 176;

function DatMap({ route, x, z, yaw }) {
  const ref = useRef(null);
  const roads = useMemo(() => {
    const { left, right, top, bottom } = route.bounds;
    const layer = document.createElement('canvas');
    layer.width = Math.ceil((right - left) * MAP_SCALE);
    layer.height = Math.ceil((bottom - top) * MAP_SCALE);
    const ctx = layer.getContext('2d');
    ctx.setTransform(MAP_SCALE, 0, 0, MAP_SCALE, -left * MAP_SCALE, -top * MAP_SCALE);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    function trace(road, color, width) {
      ctx.beginPath();
      ctx.moveTo(road.points[0].x, road.points[0].z);
      for (const point of road.points) ctx.lineTo(point.x, point.z);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    for (const branch of route.sideRoads) trace(branch, branch.kind === 'trail' ? '#b59b71' : '#81918a', branch.width * 2);
    trace(route.main, '#cddbd5', 8);
    if (route.delivery) {
      const { left, right, top, bottom } = DELIVERY_BAY;
      ctx.fillStyle = '#e7bc55';
      ctx.fillRect(left, top, right - left, bottom - top);
    }
    return layer;
  }, [route]);
  useEffect(() => {
    const ctx = ref.current.getContext('2d');
    const { left, top } = route.bounds;
    const anchorX = MAP_WIDTH / 2, anchorY = MAP_HEIGHT / 2;
    ctx.clearRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
    ctx.drawImage(roads, anchorX - (x - left) * MAP_SCALE, anchorY - (z - top) * MAP_SCALE);
    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.rotate(-yaw);
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(7, 7);
    ctx.lineTo(0, 4);
    ctx.lineTo(-7, 7);
    ctx.closePath();
    ctx.fillStyle = '#ffd46e';
    ctx.strokeStyle = '#192b25';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#e7f2ed';
    ctx.font = 'bold 15px system-ui';
    ctx.fillText('B', MAP_WIDTH - 24, 23);
  }, [roads, route, x, z, yaw]);
  return <canvas ref={ref} className="dat-map" width={MAP_WIDTH} height={MAP_HEIGHT}
    aria-label="Bản đồ nhỏ DAT, hướng bắc ở phía trên" role="img" />;
}

const DELIVERY_ARROWS = { right: ArrowRight, left: ArrowLeft, straight: ArrowUp, reverse: ArrowDown, return: ArrowLeft };

function DeliveryGps({ run }) {
  const guidance = deliveryGuidance(run);
  const Arrow = DELIVERY_ARROWS[guidance.direction];
  return <aside className="delivery-gps" aria-label="GPS giao hàng">
    <Arrow size={24} aria-hidden="true" />
    <div><strong>{guidance.text}</strong>
      <span>{guidance.metres === null ? 'Chợ ven sông' : `${distance(guidance.metres)} · Chợ ven sông`}</span></div>
  </aside>;
}

function DeliveryScore({ result }) {
  return <ul className="delivery-score">
      {deliveryCategories(result).map(({ label, deduction }) => <li key={label}>
        <span>{label}</span><strong>{deduction ? `−${deduction}` : 'Đạt'}</strong>
      </li>)}
    </ul>;
}

function DeliveryResult({ result, save, retry, onExit }) {
  return <>
    <h2>Đã giao hàng · {result.score}/100</h2>
    <DeliveryScore result={result} />
    <p>{save?.saved ? 'Đã lưu vào nhật ký giao hàng.'
      : save?.migrationMissing ? 'Supabase cần cập nhật để nhận phiếu.'
      : save ? 'Chưa gửi được phiếu lên Supabase.' : 'Đang lưu phiếu kết quả…'}</p>
    {save?.queued && <p>Phiếu đã lưu tạm trên thiết bị. Mở nhật ký để gửi lại.</p>}
    {save && !save.saved && !save.queued && <p>Hãy thử gửi lại trước khi rời màn này.</p>}
    {save && !save.saved && <button type="button" className="button button-light" onClick={retry}>Thử lưu lại</button>}
    <button type="button" className="button exam-primary" onClick={() => onExit()}>Về danh sách chặng</button>
  </>;
}

function DatDrive({ run, onExit, weather, setWeather, userId }) {
  const { car, route } = run;
  const localTrip = Boolean(route.exploration || route.delivery);
  const manual = isManual(car.vehicle);
  const nextTransmission = manual ? 'automatic' : 'manual';
  const [view, setView] = useState(() => window.matchMedia(TOUCH_LAYOUT).matches ? 'chase' : 'driver');
  const [preferences, setPreferences] = useState(loadDrivingSettings);
  const [signal, setSignal] = useState(null);
  const [hazards, setHazards] = useState(null);
  const [belt, setBelt] = useState(false);
  const [expanded, setExpanded] = useState(() => window.matchMedia(TOUCH_LAYOUT).matches);
  const [touchLayout, setTouchLayout] = useState(() => window.matchMedia(TOUCH_LAYOUT).matches);
  useEffect(() => {
    const query = window.matchMedia(TOUCH_LAYOUT);
    const update = () => setTouchLayout(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const [clutchPosition, setClutchPosition] = useState(0);
  const settingsDialog = useRef(null);
  const clutchPositionRef = useRef(0);
  const wheel = useRef(null);
  const pendingGear = useRef(null);
  useEffect(() => saveDrivingSettings(preferences), [preferences]);
  const settings = useMemo(() => ({ ...preferences, weather }), [preferences, weather]);
  const [pausing, setPausing] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [deliverySave, setDeliverySave] = useState(null);
  const saving = useRef(null);
  const saveFailed = useRef(false);
  const paused = useRef(false);
  const [, render] = useState(0);
  const session = useRef(car);
  const inputs = useRef({ ...DEFAULT_INPUT });
  const mirrorRefs = useRef([]);
  const held = useRef(new Map());
  const compact = touchLayout && expanded;
  const [portrait, setPortrait] = useState(() => window.matchMedia('(orientation: portrait)').matches);
  const deliveryResult = run.delivery?.result;
  const saveDelivery = useCallback(async () => {
    if (!deliveryResult || !userId) return;
    setDeliverySave(null);
    const { line_crossed, misaligned, collision } = deliveryResult;
    setDeliverySave(await saveDeliveryReceipt({
      p_user: userId, p_trip: run.id, p_seconds: Math.min(86400, Math.max(1, Math.round(run.elapsed))),
      p_line_crossed: line_crossed, p_misaligned: misaligned, p_collision: collision,
    }));
  }, [deliveryResult, userId, run]);
  useEffect(() => { void saveDelivery(); }, [saveDelivery]);
  const syncInputs = useCallback(() => {
    const active = new Set(held.current.values());
    inputs.current = {
      throttle: active.has('throttle'), brake: active.has('brake'),
      left: wheel.current !== null ? Math.max(0, -wheel.current) : active.has('left'),
      right: wheel.current !== null ? Math.max(0, wheel.current) : active.has('right'),
      clutch: active.has('clutch') ? 1 : clutchPositionRef.current,
      slowClutch: active.has('slowClutch'), touchSteering: wheel.current !== null, mobileControls: touchLayout,
    };
  }, [touchLayout]);
  const updateControl = useCallback((source, action, down) => {
    if (down) held.current.set(source, action);
    else held.current.delete(source);
    syncInputs();
  }, [syncInputs]);
  const clear = useCallback(() => {
    held.current.clear();
    inputs.current = { ...DEFAULT_INPUT };
    wheel.current = null;
    clutchPositionRef.current = 0;
    setClutchPosition(0);
    pendingGear.current = null;
    cancelDriveShift(car);
  }, [car]);
  useEffect(() => {
    const orientation = window.matchMedia('(orientation: portrait)');
    const update = () => {
      clear();
      setPortrait(orientation.matches);
    };
    orientation.addEventListener('change', update);
    return () => orientation.removeEventListener('change', update);
  }, [clear]);
  const changeGear = useCallback(gear => {
    pendingGear.current = requestDriveShift(car, gear, inputs.current);
    render(value => value + 1);
  }, [car]);
  const changeEngine = useCallback(() => {
    toggleDriveEngine(car, inputs.current);
    render(value => value + 1);
  }, [car]);
  const changeHandbrake = useCallback(() => {
    toggleDriveHandbrake(car, inputs.current);
    render(value => value + 1);
  }, [car]);
  const toggleSignal = useCallback(direction => {
    const since = performance.now();
    setSignal(current => current?.direction === direction ? null : { direction, since });
  }, []);
  const toggleHazards = useCallback(() => {
    const since = performance.now();
    setHazards(current => current === null ? since : null);
  }, []);
  const toggleBelt = useCallback(() => setBelt(current => !current), []);

  useLayoutEffect(() => {
    function keydown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || car.done || settingsDialog.current?.open) return;
      if (event.target.closest?.('select, input, textarea')
        && (event.target.type !== 'range' || event.code.startsWith('Arrow'))) return;
      const { pedal, gear, signal, action } = driveShortcut(event, manual);
      if (!pedal && !gear && !signal && !action) return;
      event.preventDefault();
      if (pedal) updateControl(event.code, pedal, true);
      else if (!event.repeat) {
        syncInputs();
        if (gear) changeGear(gear);
        if (signal) toggleSignal(signal);
        if (action === 'engine') changeEngine();
        if (action === 'parking') changeHandbrake();
        if (action === 'belt') toggleBelt();
        if (action === 'hazards') toggleHazards();
        if (action === 'view') setView(current => current === 'driver' ? 'chase' : 'driver');
      }
    }
    function keyup(event) { updateControl(event.code, null, false); }
    window.addEventListener('keydown', keydown, true);
    window.addEventListener('keyup', keyup, true);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', keydown, true);
      window.removeEventListener('keyup', keyup, true);
      window.removeEventListener('blur', clear);
    };
  }, [car, changeEngine, changeGear, changeHandbrake, clear, manual, syncInputs, toggleBelt, toggleHazards, toggleSignal, updateControl]);
  const toggleExpanded = useCallback(() => {
    clear();
    setExpanded(current => !current);
  }, [clear]);
  useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function close(event) {
      if (event.code === 'Escape' && !settingsDialog.current?.open) toggleExpanded();
    }
    window.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', close);
    };
  }, [expanded, toggleExpanded]);

  const step = useCallback((input, dt) => {
    if (paused.current) return;
    advanceDat(run, input, dt);
    pendingGear.current = continueDriveShift(run.car, pendingGear.current, input);
  }, [run]);

  const saveMilestones = useCallback(() => {
    if (saving.current) return saving.current;
    saveFailed.current = false;
    setSaveError('');
    saving.current = (async () => {
      try {
        let target = run.completed ? Math.ceil(run.checkpoint / DAT_SAVE_INTERVAL) : Math.floor(run.checkpoint / DAT_SAVE_INTERVAL);
        while (run.savedMilestone < target) {
          const trip = await datRpc('save', {
            p_trip: run.id, p_milestone: run.savedMilestone + 1, p_seconds: Math.round(run.elapsed),
          });
          run.savedMilestone = trip.milestone;
          if (trip.completed_at) {
            run.completed = true;
            car.done = true;
            car.speed = 0;
            setReceipt(trip);
            break;
          }
          target = run.completed ? Math.ceil(run.checkpoint / DAT_SAVE_INTERVAL) : Math.floor(run.checkpoint / DAT_SAVE_INTERVAL);
        }
        return true;
      } catch {
        saveFailed.current = true;
        setSaveError('Chưa lưu được mốc DAT lên Supabase. Hãy thử lưu lại.');
        return false;
      } finally {
        saving.current = null;
      }
    })();
    return saving.current;
  }, [run, car]);

  const report = useCallback(() => {
    const target = (run.completed ? Math.ceil : Math.floor)(run.checkpoint / DAT_SAVE_INTERVAL);
    if (!localTrip && run.savedMilestone < target && !saveFailed.current) void saveMilestones();
    render(value => value + 1);
  }, [run, localTrip, saveMilestones]);

  async function pauseTrip(targetTransmission) {
    paused.current = true;
    setPausing(true);
    const target = Math.floor(run.checkpoint / DAT_SAVE_INTERVAL);
    if (localTrip || run.savedMilestone >= target || await saveMilestones()) onExit(targetTransmission);
    else {
      paused.current = false;
      setPausing(false);
    }
  }
  const metres = run.completed ? route.metres : Math.floor((run.progress - route.startAt) / (route.finishAt - route.startAt) * route.metres);
  const sector = route.sectorAt?.(run.progress);
  const region = sector && run.progress - sector.at >= (sector.route.destinationAt ?? Infinity)
    ? 'Phố ven sông' : sector?.route.title;
  const clock = new Date(datTimestamp(car));
  const switchTrip = run.completed ? null : <button type="button" className="button button-light" disabled={pausing}
    onClick={() => { settingsDialog.current.close(); void pauseTrip(localTrip ? undefined : nextTransmission); }}>
    {localTrip ? 'Thoát chuyến' : `Đổi sang ${TRANSMISSIONS[nextTransmission]}`}
  </button>;

  return <main className="shell dat-shell">
    <header className="intro">
      <div><h1>{route.title}<span>.</span></h1><p>{route.detail}</p></div>
      <div className="dat-run-actions">
        {!localTrip && switchTrip}
        <button type="button" className="button button-light" onClick={() => run.completed ? onExit() : void pauseTrip()}
          disabled={pausing || (run.completed && !localTrip && !receipt)}><ArrowLeft size={16} />
          {localTrip ? 'Thoát chuyến' : pausing ? 'Đang lưu…' : run.completed ? 'Về nhật ký DAT' : 'Lưu và dừng'}
        </button>
      </div>
    </header>
    <section className={'sim dat-sim hud-' + settings.hud + ' steer-' + settings.steerMode + (expanded ? ' sim-expanded' : '') + (compact ? ' compact-sim' : '')}
      aria-label="Mô phỏng chạy DAT">
      <div className="sim-bar">
        <div className="view-label"><Flag size={17} aria-hidden="true" /> {distance(metres)} / {distance(route.metres)}
          {region && <span> · {region}</span>}
        </div>
        <div className="dat-view-tools">
          <div className="sim-actions">
            <DriveViews views={viewsFor(car.vehicle)} view={view} setView={setView} />
            <button type="button" aria-label="Cài đặt mô phỏng" title="Cài đặt mô phỏng"
              onClick={() => { clear(); settingsDialog.current.showModal(); }}><Settings size={17} /></button>
            <button type="button" aria-label={expanded ? 'Thu nhỏ khung lái' : 'Mở rộng khung lái'} onClick={toggleExpanded}>
              {expanded ? <Minimize size={16} /> : <Maximize size={16} />}
            </button>
          </div>
          <select className="dat-weather-select" aria-label="Thời tiết DAT" value={weather}
            onChange={event => setWeather(event.target.value)}>
            {Object.entries(DAT_WEATHER).map(([id, option]) => <option key={id} value={id}>{option.label}</option>)}
          </select>
          <time className="dat-clock" dateTime={clock.toISOString()} aria-label="Ngày giờ mô phỏng">
            <Clock3 size={17} aria-hidden="true" />
            <strong>{SIM_TIME.format(clock)} <small>{SIM_DATE.format(clock)}</small></strong>
            <span>{datDayPart(datHour(car))}</span>
          </time>
        </div>
      </div>
      <div className="viewport dat-viewport">
        <Simulator course={car.course} session={session} inputs={inputs} view={view} signal={signal} hazards={hazards} belt={belt}
          vehicle={car.vehicle} onFrame={report} mirrorRefs={mirrorRefs} settings={settings} handbrake={car.handbrake}
          datRoute={route} stepExam={step} />
        <DriveMirrors view={view} settings={settings} xforce={car.vehicle.id === 'xforce'}
          truck={car.vehicle.commercial || car.vehicle.licence === 'C1'} mirrorRefs={mirrorRefs} />
        <DriveHud car={car} signal={signal} hazards={hazards} onSignal={toggleSignal} onHazards={toggleHazards} />
        {!run.completed && <DatMap route={route} x={car.x} z={car.z} yaw={car.yaw} />}
        {run.delivery && !run.completed && <DeliveryGps run={run} />}
        {!run.completed && (saveError || car.notice) && <div className="notice" role="status"><CircleAlert size={16} />{saveError || car.notice}</div>}
        {run.completed && <div className="exam-ready"><div className="exam-result" role="status">
          {run.delivery ? <DeliveryResult result={deliveryResult} save={deliverySave} retry={saveDelivery} onExit={onExit} /> : <>
          <h2>{route.exploration ? 'Đã đến cuối bản đồ' : 'Đã hoàn thành chặng DAT'}</h2>
          {route.exploration ? <button type="button" className="button exam-primary" onClick={() => onExit()}>Về trang chọn xe</button> : receipt ? <>
            <p>Supabase đã cộng {distance(receipt.credited_metres)} · {elapsed(receipt.seconds)}</p>
            <button type="button" className="button exam-primary" onClick={() => onExit()}>Xem nhật ký DAT</button>
          </> : saveError ? <button type="button" className="button exam-primary" onClick={saveMilestones}>Thử lưu lại</button>
            : <p>Đang chờ Supabase xác nhận…</p>}</>}
        </div></div>}
      </div>
      <DriveControls key={(portrait ? 'portrait' : 'landscape') + (compact ? '-compact' : '')} car={car} settings={settings} touchLayout={touchLayout} compact={compact} onInput={(action, down) => updateControl(action, action, down)}
        onSteer={value => { wheel.current = value; syncInputs(); }} clutchPosition={clutchPosition} clutchHeld={inputs.current.clutch === 1}
        onClutchPosition={position => {
          setClutchPosition(position);
          clutchPositionRef.current = position / 100;
          syncInputs();
        }}
        onGear={changeGear} onEngine={changeEngine} onHandbrake={changeHandbrake} pedalPressure={run.pedalPressure}
        signal={signal} onSignal={toggleSignal} belt={belt} onBelt={toggleBelt} hazards={hazards} onHazards={toggleHazards} />
    </section>
    <section className="card dat-drive-notes" aria-labelledby="dat-drive-help">
      <div><progress max={route.metres} value={metres} aria-label="Tiến độ chặng DAT" /></div>
      <div>
        <h2 id="dat-drive-help">Hướng dẫn chạy chặng</h2>
        <p>Giữ phanh chân{manual ? ' và đạp hết côn' : ''}, bấm <strong>Máy</strong> (<kbd>I</kbd>), vào số rồi hạ phanh tay.</p>
        <p>{route.delivery ? 'Đi theo GPS đến vạch căn lùi. Lùi vào ô viền vàng, dừng hẳn, về N rồi kéo phanh tay.'
          : route.exploration ? 'Bạn có thể rẽ nhánh để khám phá. Phiên này không cộng km DAT hạng B.'
          : 'Đi theo tuyến chính đến vạch kết thúc. Nếu rẽ nhánh, quay lại đúng điểm đã rời tuyến để tiếp tục ghi nhận.'}</p>
        <p>{manual ? <>Giữ <kbd>C</kbd> để đạp côn trước khi chuyển số. <kbd>Shift+1</kbd> · <kbd>Shift+2</kbd> · <kbd>3–5</kbd> Số tiến · <kbd>R</kbd> Lùi · <kbd>N</kbd> Số mo · <kbd>I</kbd> Nổ máy</>
          : <><kbd>D</kbd> Tiến · <kbd>R</kbd> Lùi · <kbd>N</kbd> Số mo · <kbd>P</kbd> Đỗ</>}</p>
        {saveError && <p className="dat-control-notice" role="alert">{saveError}{!run.completed && <> <button
          type="button" onClick={saveMilestones}>Thử lưu lại</button></>}</p>}
      </div>
    </section>
    <DrivingSettingsPanel dialog={settingsDialog} settings={preferences} vehicle={car.vehicle}
      update={(key, value) => setPreferences(current => ({ ...current, [key]: value }))}
      views={viewsFor(car.vehicle)} view={view} setView={setView} expanded={expanded} toggleExpanded={toggleExpanded} dat tripAction={switchTrip} datWeatherControl={<label>Thời tiết
        <select value={weather} onChange={event => setWeather(event.target.value)}>
          {Object.entries(DAT_WEATHER).map(([id, option]) => <option key={id} value={id}>{option.label}</option>)}
        </select>
      </label>} />
  </main>;
}

const ROUTES = [DAT_LONG_ROUTE, ...DAT_ROUTES];
// The DAT RPC accepts only models registered in the server's training fleet.
const vehicleFor = id => DAT_REGISTERED_VEHICLES.find(vehicle => vehicle.id === id);
const routeFor = id => ROUTES.find(route => route.id === id);
const hasVehicleChoices = state => Array.isArray(state?.open);
const vehicleTransmission = vehicle => isManual(vehicle) ? 'manual' : 'automatic';
const TRANSMISSIONS = { automatic: 'B số tự động', manual: 'B số sàn' };

function DatTripList({ trips }) {
  return trips.length ? <ul>{trips.map(trip => <li key={trip.id}>
    <div><strong>{trip.route}</strong><small>{trip.vehicle} · {DATE.format(new Date(trip.date))}</small></div>
    <div><strong>{distance(trip.metres)}</strong><small>{elapsed(trip.seconds)}</small></div>
  </li>)}</ul> : <p>Chưa có chuyến nào hoàn thành.</p>;
}

export default function Dat() {
  const { records, user } = useProgress();
  const userId = user?.id;
  const [run, setRun] = useState(null);
  const [vehicleId, setVehicleId] = useState(null);
  const [remote, setRemote] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [weather, setWeather] = useState('clear');
  const [explorationVehicle, setExplorationVehicle] = useState(DEFAULT_VEHICLE.id);
  const [deliveryHistory, setDeliveryHistory] = useState(null);
  const [deliveryError, setDeliveryError] = useState('');
  const [deliveryLoading, setDeliveryLoading] = useState(false);
  const legacy = datHistory(records);
  const swapAvailable = hasVehicleChoices(remote);
  const vehicle = vehicleFor(vehicleId ?? remote?.active?.vehicle_id) ?? DEFAULT_VEHICLE;
  const transmission = vehicleTransmission(vehicle);
  const openTrips = swapAvailable ? remote.open : remote?.active ? [remote.active] : [];
  const active = openTrips.find(trip => trip.transmission === transmission);
  const currentVehicle = vehicleFor(active?.vehicle_id);
  const otherTrip = openTrips.find(trip => trip.transmission !== transmission);
  const blockedByLegacy = !swapAvailable && Boolean(otherTrip);
  const models = DAT_TRAINING_VEHICLES.filter(model => vehicleTransmission(model) === transmission
    && (swapAvailable || ['xforce', 'electric', 'manual'].includes(model.id)));

  const refresh = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      setRemote(await datRpc('state'));
    } catch {
      setError('Chưa tải được tiến độ DAT từ Supabase.');
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const refreshDeliveries = useCallback(async () => {
    if (!userId) return;
    setDeliveryLoading(true);
    setDeliveryError('');
    try {
      const pending = pendingDeliveryReceipts(userId);
      const synced = await Promise.all(pending.map(saveDeliveryReceipt));
      setDeliveryHistory(await deliveryRpc('history'));
      if (synced.some(receipt => !receipt.saved)) setDeliveryError('Còn phiếu giao hàng chờ đồng bộ.');
    } catch (error) {
      setDeliveryError(['PGRST202', '42883'].includes(error?.code)
        ? 'Cần cập nhật Supabase để mở nhật ký giao hàng.'
        : 'Chưa tải được nhật ký giao hàng.');
    } finally {
      setDeliveryLoading(false);
    }
  }, [userId]);
  useEffect(() => { void refreshDeliveries(); }, [refreshDeliveries]);

  function openExploration() {
    const model = DAT_EXPLORATION_VEHICLES.find(vehicle => vehicle.id === explorationVehicle);
    const seed = Array.from(crypto.getRandomValues(new Uint32Array(2)), word => word.toString(36)).join('-');
    setRun(newDatRun(generateDatExploration(seed), model));
    window.scrollTo(0, 0);
  }

  function openDelivery() {
    const truck = DAT_EXPLORATION_VEHICLES.find(vehicle => vehicle.licence === 'C1');
    setRun(newDatRun(createDeliveryRoute(), truck));
    window.scrollTo(0, 0);
  }

  function chooseTransmission(mode) {
    if (mode === transmission) return;
    const otherVehicle = otherTrip?.transmission === mode && vehicleFor(otherTrip.vehicle_id);
    setVehicleId((otherVehicle || DAT_TRAINING_VEHICLES.find(model => vehicleTransmission(model) === mode)).id);
  }

  async function openTrip(route) {
    if (busy || !remote || blockedByLegacy || (active && route.id !== active.route_id)) return;
    setBusy(true);
    setError('');
    try {
      const saved = await datRpc('start', {
        p_route: route.id, p_vehicle: !swapAvailable && active ? active.vehicle_id : vehicle.id,
      });
      const savedVehicle = vehicleFor(saved.vehicle_id);
      if (saved.route_id !== route.id || saved.transmission !== transmission || !savedVehicle) {
        await refresh();
        setError('Chuyến DAT đã thay đổi. Hãy chọn lại chuyến đang dở hoặc chặng muốn chạy.');
        return;
      }
      setRun(newDatRun(generateDatRoute(saved.route_id, saved.id), savedVehicle, saved));
      window.scrollTo(0, 0);
    } catch {
      setError('Chưa mở được chuyến DAT. Hãy thử lại.');
    } finally {
      setBusy(false);
    }
  }

  if (run) return <DatDrive key={run.id} run={run} weather={weather} setWeather={setWeather} userId={userId}
    onExit={mode => {
      if (mode) chooseTransmission(mode);
      setRun(null);
      if (run.delivery?.result) void refreshDeliveries();
      if (!run.route.exploration && !run.route.delivery) void refresh();
      window.scrollTo(0, 0);
    }} />;

  const trips = remote?.trips.map(trip => ({
    id: trip.id, route: routeFor(trip.route_id)?.title ?? trip.route_id,
    vehicle: vehicleFor(trip.vehicle_id)?.label ?? trip.vehicle_id,
    date: trip.completed_at, metres: trip.credited_metres, seconds: trip.seconds,
  })) ?? [];

  return <main className="shell dat-shell">
    <header className="intro">
      <div><h1>Chạy DAT<span>.</span></h1><p>Lái qua ba khu trên một tuyến dài hoặc chọn một chặng ngắn.</p></div>
      <div className="dat-vehicle-controls">
        <div className="dat-transmissions" role="group" aria-label="Hộp số DAT">
          {Object.entries(TRANSMISSIONS).map(([mode, label]) => <button key={mode} type="button"
            className={'button ' + (mode === transmission ? 'exam-primary' : 'button-light')}
            aria-pressed={mode === transmission} disabled={!remote || busy} onClick={() => chooseTransmission(mode)}>{label}</button>)}
        </div>
        <label className="dat-picker">Xe tập lái
          <select disabled={busy || !remote || Boolean(active && !swapAvailable)}
            value={!swapAvailable && active ? active.vehicle_id : vehicle.id}
            onChange={event => setVehicleId(event.target.value)}>
            {currentVehicle?.retired && <option value={currentVehicle.id}>{currentVehicle.label} · Chuyến cũ</option>}
            {models.map(model => <option key={model.id} value={model.id}>{model.label}</option>)}
          </select>
        </label>
      </div>
    </header>
    {error && <section className="card dat-history" role="alert"><p>{error}</p>
      <button type="button" className="button button-light" onClick={refresh}>Tải lại</button></section>}
    {active && <section className="card dat-history">
      <h2>Chuyến đang dở · {routeFor(active.route_id)?.title}</h2>
      <p>{TRANSMISSIONS[active.transmission]} · {currentVehicle?.label} · {elapsed(active.seconds)}. Chuyến tiếp tục từ mốc đã lưu.</p>
      {!swapAvailable && <p>Chuyến này đang dùng danh mục DAT cũ. Chạy tiếp bằng xe đã lưu.</p>}
    </section>}
    {blockedByLegacy && <section className="card dat-history">
      <p role="status">Cần cập nhật Supabase để mở chuyến {TRANSMISSIONS[transmission]} khi còn chuyến {TRANSMISSIONS[otherTrip.transmission]} đang dở. Tiến độ chuyến cũ vẫn được lưu.</p>
      <button type="button" className="button button-light" disabled={busy} onClick={refresh}>Tải lại tiến độ</button>
    </section>}
    {otherTrip && swapAvailable && <p className="dat-other-trip">Chuyến {TRANSMISSIONS[otherTrip.transmission]} vẫn lưu riêng. Chọn lại hộp số đó để chạy tiếp.</p>}
    <ul className="dat-routes">
      {ROUTES.map(route => {
        const Icon = ICONS[route.scenery] ?? Flag;
        const resumes = active?.route_id === route.id;
        const canOpen = remote && !blockedByLegacy && (!active || resumes);
        return <li className="card dat-card" key={route.id}>
          <div className={`dat-route-heading dat-${route.scenery ?? 'city'}`}><Icon size={25} aria-hidden="true" /><strong>{distance(route.metres)}</strong></div>
          <div className="dat-route-body">
            <h2>{route.title}</h2><p>{route.detail}</p>
            {canOpen && <button type="button" className="button exam-primary" disabled={busy} onClick={() => openTrip(route)}>
              {resumes ? (swapAvailable && active.vehicle_id !== vehicle.id ? 'Đổi xe và chạy tiếp' : 'Chạy tiếp')
                : route === DAT_LONG_ROUTE ? 'Chạy liên tuyến' : 'Chạy chặng'} <ArrowRight size={16} />
            </button>}
          </div>
        </li>;
      })}
    </ul>
    <section className="card dat-history dat-explore" aria-labelledby="dat-explore-title">
      <div><h2 id="dat-explore-title">Khám phá liên vùng</h2>
        <p>Bản đồ mới mỗi chuyến · Khoảng 4 km · Có xe tải C1 và đầu kéo container.</p>
        <p>Chạy thử tự do, không cộng km DAT hạng B.</p></div>
      <label className="dat-picker">Xe khám phá
        <select value={explorationVehicle} onChange={event => setExplorationVehicle(event.target.value)}>
          {DAT_EXPLORATION_VEHICLES.map(model => <option key={model.id} value={model.id}>{model.label}</option>)}
        </select>
      </label>
      <button type="button" className="button exam-primary" onClick={openExploration}>Lái khám phá <ArrowRight size={16} /></button>
    </section>
    <section className="card dat-history dat-explore" aria-labelledby="dat-delivery-title">
      <div><h2 id="dat-delivery-title">Giao hàng C1</h2>
        <p>Lái xe tải từ kho ra chợ theo GPS. Lùi vào ô giao hàng để nhận điểm chuyến.</p></div>
      <button type="button" className="button exam-primary" onClick={openDelivery}>Nhận chuyến <ArrowRight size={16} /></button>
    </section>
    <section className="card dat-history" aria-labelledby="delivery-history-title">
      <div className="dat-history-heading">
        <h2 id="delivery-history-title">Nhật ký giao hàng C1</h2>
        <button type="button" className="button button-light" disabled={deliveryLoading} onClick={refreshDeliveries}>Tải lại</button>
      </div>
      {deliveryError && <p role="status">{deliveryError}</p>}
      {deliveryLoading && <p role="status">Đang tải phiếu giao hàng…</p>}
      {deliveryHistory?.length ? <div className="delivery-journal">
        {deliveryHistory.map(result => <details key={result.trip_id}>
          <summary><span>Kho → Chợ ven sông <small>{DATE.format(new Date(result.completed_at))} · {elapsed(result.seconds)}</small></span>
            <strong>{result.score}/100</strong></summary>
          <DeliveryScore result={result} />
        </details>)}
      </div> : deliveryHistory && !deliveryError && <p>Chưa có chuyến giao hàng đã lưu.</p>}
    </section>
    <section className="card dat-history" aria-labelledby="dat-history-title">
      <div className="dat-history-heading"><h2 id="dat-history-title">Nhật ký DAT</h2>
        {remote && <strong>{distance(remote.automatic + remote.manual)}</strong>}
      </div>
      {remote && <div className="dat-targets">{Object.entries(DAT_TARGETS).map(([mode, target]) =>
        <div key={mode}>
          <strong>{TRANSMISSIONS[mode]}</strong>
          <p>{distance(remote[mode])} / {distance(target)}{remote[mode] >= target ? ' · Đã đạt mốc' : ''}</p>
          <progress max={target} value={Math.min(target, remote[mode])} aria-label={TRANSMISSIONS[mode]} />
        </div>)}</div>}
      <div className="account-actions"><a className="button button-light" href={MANUAL_QUALIFICATION_HOME}>
        Hồ sơ học B số sàn <ArrowRight size={16} />
      </a></div>
      {remote ? <DatTripList trips={trips} /> : busy && <p role="status">Đang tải tiến độ DAT…</p>}
    </section>
    {legacy.trips.length > 0 && <section className="card dat-history">
      <div className="dat-history-heading"><h2>Chuyến chạy thử trước đây</h2><strong>{distance(legacy.metres)}</strong></div>
      <p>Các chuyến thử được lưu vào nhật ký trước khi có mốc tích lũy 710 và 810 km.</p>
      <DatTripList trips={legacy.trips} />
    </section>}
  </main>;
}
