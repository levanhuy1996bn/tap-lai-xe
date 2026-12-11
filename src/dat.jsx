import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Building2, CircleAlert, Clock3, Flag, Maximize, Minimize, Mountain, Settings, Trees } from 'lucide-react';
import { datRpc, useProgress } from './account.jsx';
import {
  advanceDat, datHistory, DAT_LONG_ROUTE, DAT_ROUTES, DAT_SAVE_INTERVAL, DAT_TARGETS, formatDatDistance as distance, newDatRun,
  generateDatRoute,
} from './dat.js';
import { loadDrivingSettings, saveDrivingSettings } from './driving-settings.js';
import { DAT_WEATHER, datDayPart, datHour, datTimestamp } from './dat-clock.js';
import { isManual } from './manual-driving.js';
import { cancelDriveShift, continueDriveShift, driveShortcut, requestDriveShift,
  toggleDriveEngine, toggleDriveHandbrake } from './drive-controls.js';
import { DriveControls, DriveHud, DriveMirrors, DriveViews, TOUCH_LAYOUT, viewsFor } from './drive-ui.jsx';
import DrivingSettingsPanel from './driving-settings-panel.jsx';
import { MANUAL_QUALIFICATION_HOME } from './qualification.js';
import { Simulator } from './simulator.jsx';
import { DAT_REGISTERED_VEHICLES, DAT_TRAINING_VEHICLES, DEFAULT_VEHICLE } from './vehicles.js';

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
function DatMap({ run }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const { left, right, top, bottom } = run.route.bounds;
    const zoom = Math.min((canvas.width - 20) / (right - left), (canvas.height - 16) / (bottom - top));
    const x = value => (value - (left + right) / 2) * zoom + canvas.width / 2;
    const y = value => (value - (top + bottom) / 2) * zoom + canvas.height / 2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    function trace({ points }, color, width) {
      ctx.beginPath();
      for (const [i, point] of points.entries()) {
        if (i) ctx.lineTo(x(point.x), y(point.z));
        else ctx.moveTo(x(point.x), y(point.z));
      }
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    run.route.sideRoads.forEach(branch => trace(branch, '#a9b8a0', 4));
    trace(run.route.main, '#476957', 7);
    ctx.beginPath();
    ctx.arc(x(run.car.x), y(run.car.z), 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#f4d06b';
    ctx.fill();
    ctx.strokeStyle = '#21392d';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
  return <canvas ref={ref} className="dat-map" width="400" height="130" aria-label="Sơ đồ tuyến DAT và vị trí xe" role="img" />;
}

function DatDrive({ run, onExit, weather, setWeather }) {
  const { car, route } = run;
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
    window.addEventListener('keydown', keydown);
    window.addEventListener('keyup', keyup);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', clear);
    };
  }, [car, changeEngine, changeGear, changeHandbrake, clear, manual, toggleBelt, toggleHazards, toggleSignal, updateControl]);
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
    if (run.savedMilestone < target && !saveFailed.current) void saveMilestones();
    render(value => value + 1);
  }, [run, saveMilestones]);

  async function pauseTrip(targetTransmission) {
    paused.current = true;
    setPausing(true);
    const target = Math.floor(run.checkpoint / DAT_SAVE_INTERVAL);
    if (run.savedMilestone >= target || await saveMilestones()) onExit(targetTransmission);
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
    onClick={() => { settingsDialog.current.close(); void pauseTrip(nextTransmission); }}>
    Đổi sang {TRANSMISSIONS[nextTransmission]}
  </button>;

  return <main className="shell dat-shell">
    <header className="intro">
      <div><h1>{route.title}<span>.</span></h1><p>{route.detail}</p></div>
      <div className="dat-run-actions">
        {switchTrip}
        <button type="button" className="button button-light" onClick={() => run.completed ? onExit() : void pauseTrip()}
          disabled={pausing || (run.completed && !receipt)}><ArrowLeft size={16} />
          {pausing ? 'Đang lưu…' : run.completed ? 'Về nhật ký DAT' : 'Lưu và dừng'}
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
        <DriveMirrors view={view} settings={settings} xforce={car.vehicle.id === 'xforce'} mirrorRefs={mirrorRefs} />
        <DriveHud car={car} signal={signal} hazards={hazards} onSignal={toggleSignal} onHazards={toggleHazards} />
        {!run.completed && (saveError || car.notice) && <div className="notice" role="status"><CircleAlert size={16} />{saveError || car.notice}</div>}
        {run.completed && <div className="exam-ready"><div className="exam-result" role="status">
          <h2>Đã hoàn thành chặng DAT</h2>
          {receipt ? <>
            <p>Supabase đã cộng {distance(receipt.credited_metres)} · {elapsed(receipt.seconds)}</p>
            <button type="button" className="button exam-primary" onClick={() => onExit()}>Xem nhật ký DAT</button>
          </> : saveError ? <button type="button" className="button exam-primary" onClick={saveMilestones}>Thử lưu lại</button>
            : <p>Đang chờ Supabase xác nhận…</p>}
        </div></div>}
      </div>
      <DriveControls key={(portrait ? 'portrait' : 'landscape') + (compact ? '-compact' : '')} car={car} settings={settings} touchLayout={touchLayout} compact={compact} onInput={(action, down) => updateControl(action, action, down)}
        onSteer={value => { wheel.current = value; syncInputs(); }} clutchPosition={clutchPosition}
        onClutchPosition={position => {
          setClutchPosition(position);
          clutchPositionRef.current = position / 100;
          syncInputs();
        }}
        onGear={changeGear} onEngine={changeEngine} onHandbrake={changeHandbrake} pedalPressure={run.pedalPressure}
        signal={signal} onSignal={toggleSignal} belt={belt} onBelt={toggleBelt} hazards={hazards} onHazards={toggleHazards} />
    </section>
    <section className="card dat-drive-notes" aria-labelledby="dat-drive-help">
      <div><DatMap run={run} /><progress max={route.metres} value={metres} aria-label="Tiến độ chặng DAT" /></div>
      <div>
        <h2 id="dat-drive-help">Hướng dẫn chạy chặng</h2>
        <p>Giữ phanh chân{manual ? ' và đạp hết côn' : ''}, bấm <strong>Máy</strong> (<kbd>I</kbd>), vào số rồi hạ phanh tay.</p>
        <p>Đi theo tuyến chính đến vạch kết thúc. Nếu rẽ nhánh, quay lại đúng điểm đã rời tuyến để tiếp tục ghi nhận.</p>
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
  const { records } = useProgress();
  const [run, setRun] = useState(null);
  const [vehicleId, setVehicleId] = useState(null);
  const [remote, setRemote] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [weather, setWeather] = useState('clear');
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

  if (run) return <DatDrive key={run.id} run={run} weather={weather} setWeather={setWeather}
    onExit={mode => {
      if (mode) chooseTransmission(mode);
      setRun(null);
      void refresh();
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
