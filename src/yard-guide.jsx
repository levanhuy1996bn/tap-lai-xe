import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Minus, Plus, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { C1_CURVE_ROADS, C1_PARKING_ROADS, C1_PROFILE, C1_WHEEL_ROADS, examProfile, pathPoint, ROAD_HALF_WIDTH } from './exam-layout.js';
import { yardGuideFaults, yardGuideSteps } from './yard-guide-content.js';

const B_PROFILE = examProfile();
const B_ALTERNATES = [...C1_WHEEL_ROADS, ...C1_CURVE_ROADS, ...C1_PARKING_ROADS];
const TRUCK_PHOTOS = new Set(['vet-banh', 'chu-s', 'ghep-doc', 'tang-toc']);
const IMAGE_ROOT = import.meta.env.BASE_URL + 'sa-hinh/huong-dan/';
const AUDIO_ROOT = import.meta.env.BASE_URL + 'audio/huong-dan-sa-hinh/';
const isExercise = stage => stage.kind !== 'link' && (stage.kind !== 'intersection' || stage.pass === 1);
const pathData = (stage, scale) => stage.points.map(({ x, z }, index) =>
  (index ? 'L' : 'M') + (x * scale).toFixed(2) + ' ' + (z * scale).toFixed(2)).join(' ');

function YardGuideMap({ profile, selected, onSelect, zoom = 1 }) {
  const geometry = useMemo(() => ({
    roads: profile.route.map(stage => ({ d: pathData(stage, 1), lesson: stage.lesson, exercise: isExercise(stage) })),
    alternate: (profile.id === 'B' ? B_ALTERNATES : B_PROFILE.route).map(stage => pathData(stage, profile.scale)),
    markers: profile.courses.map((_, index) => {
      const stage = profile.route.find(item => item.lesson === index + 1 && isExercise(item));
      return pathPoint(stage, stage.length * .46);
    }),
  }), [profile]);
  const { left, right, top, bottom } = profile.bounds;
  const pad = 7 * profile.scale;
  const fullWidth = right - left + pad * 2;
  const fullHeight = bottom - top + pad * 2;
  const width = fullWidth / zoom;
  const height = fullHeight / zoom;
  const { x, z } = geometry.markers[selected];
  const viewX = Math.min(right + pad - width, Math.max(left - pad, x - width / 2));
  const viewZ = Math.min(bottom + pad - height, Math.max(top - pad, z - height / 2));
  return <svg className="yard-guide-map" viewBox={`${viewX} ${viewZ} ${width} ${height}`}
    role="group" aria-label={`Bản đồ 2D hạng ${profile.id}`}>
    <rect x={left} y={top} width={right - left} height={bottom - top} rx={4 * profile.scale} className="yard-guide-field" />
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {geometry.alternate.map((d, index) => <path key={index} d={d} stroke="#98a99d" strokeWidth={ROAD_HALF_WIDTH * 1.65 * profile.scale} />)}
      {geometry.roads.map(({ d }, index) => <path key={index} d={d} stroke="#344e44" strokeWidth={ROAD_HALF_WIDTH * 1.8 * profile.scale} />)}
      {geometry.roads.map(({ d }, index) => <path key={index} d={d} stroke="#a6bead" strokeWidth={.48 * profile.scale}
        strokeDasharray={`${2.2 * profile.scale} ${1.8 * profile.scale}`} />)}
      {geometry.roads.filter(road => road.lesson === selected + 1 && road.exercise).map(({ d }, index) =>
        <path key={index} d={d} stroke="#ffcf61" strokeWidth={2.25 * profile.scale} />)}
    </g>
    {geometry.markers.map((point, index) => <g key={index} role="button" tabIndex={0}
      className="yard-guide-marker" aria-label={`Mốc ${index + 1} · ${profile.courses[index].title}`} aria-pressed={selected === index}
      transform={`translate(${point.x} ${point.z}) scale(${profile.scale})`}
      onClick={() => onSelect(index)} onKeyDown={event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        onSelect(index);
      }}>
      <circle r="7" fill="transparent" />
      <circle r="4.45" className="yard-guide-marker-dot" strokeWidth=".65" />
      <text textAnchor="middle" dominantBaseline="central" fontSize="4.7" fontWeight="700">{index + 1}</text>
    </g>)}
  </svg>;
}

export default function YardGuide({ examProfile: selectedProfile, previewRef }) {
  const [profileName, setProfileName] = useState('B');
  const profile = selectedProfile ?? (profileName === 'C1' ? C1_PROFILE : B_PROFILE);
  const [lessonId, setLessonId] = useState(profile.courses[0].id);
  const selected = Math.max(0, profile.courses.findIndex(course => course.id === lessonId));
  const course = profile.courses[selected];
  const [view, setView] = useState('photo');
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const player = useRef(null);
  const playback = useRef(0);
  const list = useRef(null);
  const selection = useRef(null);
  const truckPhoto = profile.id === 'C1' && TRUCK_PHOTOS.has(course.id);
  const audioName = profile.id === 'C1' && course.id === 'tang-toc' ? 'tang-toc-c1' : course.id;

  useEffect(() => {
    // Keep the selected lesson visible without scrolling the main page.
    const listBox = list.current;
    const itemBox = selection.current;
    if (listBox && itemBox) {
      const listBounds = listBox.getBoundingClientRect();
      const itemBounds = itemBox.getBoundingClientRect();
      if (itemBounds.top < listBounds.top) listBox.scrollTop += itemBounds.top - listBounds.top;
      else if (itemBounds.bottom > listBounds.bottom) listBox.scrollTop += itemBounds.bottom - listBounds.bottom;
    }
  }, [selected, profile]);

  useEffect(() => {
    const audio = player.current;
    return () => audio?.pause();
  }, []);

  function stopAudio() {
    playback.current++;
    player.current?.pause();
    if (player.current) player.current.currentTime = 0;
    setPlaying(false);
    setAudioError(false);
  }

  function select(index) {
    const item = profile.courses[index];
    if (!item || item.id === course.id) return;
    stopAudio();
    setLessonId(item.id);
  }

  async function toggleAudio() {
    if (playing) {
      stopAudio();
      return;
    }
    const ticket = ++playback.current;
    setAudioError(false);
    try {
      await player.current.play();
      if (playback.current === ticket) setPlaying(true);
    } catch {
      if (playback.current === ticket) setAudioError(true);
    }
  }

  function changeView(nextView, enlarge = false) {
    setView(nextView);
    setExpanded(enlarge);
    setZoom(1);
  }

  return <section className="yard-guide card" ref={previewRef} aria-labelledby="yard-guide-title" tabIndex={-1}>
    <div className="yard-guide-header">
      <h2 id="yard-guide-title">Hướng dẫn {profile.courses.length} bài thi sa hình</h2>
      {!selectedProfile && <label>Hạng xe
        <select value={profileName} onChange={event => { stopAudio(); setProfileName(event.target.value); }}>
          <option value="B">Hạng B</option><option value="C1">Hạng C1</option>
        </select>
      </label>}
    </div>
    <div className="yard-guide-grid">
      <div className={'yard-guide-visual' + (expanded ? ' is-expanded' : '')}>
        <div className="yard-guide-toolbar">
          <button type="button" aria-label="Bài trước" disabled={selected === 0} onClick={() => select(selected - 1)}><ChevronLeft size={18} /></button>
          <button type="button" aria-pressed={view === 'photo'} onClick={() => changeView('photo')}>Ảnh sân</button>
          <button type="button" aria-pressed={view === 'map'} onClick={() => changeView('map', expanded)}>Bản đồ 2D</button>
          <button type="button" aria-expanded={expanded} aria-controls="yard-guide-display" onClick={() => changeView('map', !expanded)}>
            {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            {expanded ? 'Thu gọn 2D' : 'Phóng to 2D'}
          </button>
          <button type="button" aria-label="Bài sau" disabled={selected === profile.courses.length - 1} onClick={() => select(selected + 1)}><ChevronRight size={18} /></button>
        </div>
        {expanded && <div className="yard-guide-toolbar yard-guide-zoom" role="group" aria-label="Điều chỉnh độ phóng bản đồ">
          <button type="button" aria-label="Thu bản đồ" disabled={zoom === 1} onClick={() => setZoom(Math.max(1, zoom - .4))}><Minus size={18} /></button>
          <button type="button" onClick={() => setZoom(1)}><RotateCcw size={16} /> Toàn sân</button>
          <button type="button" aria-label="Phóng bản đồ" disabled={zoom >= 2.6} onClick={() => setZoom(Math.min(2.6, zoom + .4))}><Plus size={18} /></button>
        </div>}
        <div className="yard-guide-display" id="yard-guide-display">
          {view === 'photo' ? <img key={course.id + truckPhoto} src={IMAGE_ROOT + (truckPhoto ? 'c1-' : '') + course.id + '.webp'}
            alt={`Sân sa hình tại bài ${course.title}`} loading="lazy" decoding="async" />
            : <YardGuideMap profile={profile} selected={selected} onSelect={select} zoom={zoom} />}
        </div>
        <nav className="yard-guide-numbers" aria-label="Chọn bài theo số">
          {profile.courses.map((item, index) => <button key={item.id} type="button"
            aria-label={`Bài ${index + 1} · ${item.title}`} aria-pressed={index === selected} onClick={() => select(index)}>{index + 1}</button>)}
        </nav>
      </div>
      <aside className="yard-guide-sidebar" aria-label="Danh sách và nội dung bài thi">
        <ol className="yard-guide-list" ref={list}>
          {profile.courses.map((item, index) => <li key={item.id}>
            <button type="button" ref={index === selected ? selection : null} aria-pressed={index === selected}
              onClick={() => select(index)}><span>{index + 1}</span>{item.title}</button>
          </li>)}
        </ol>
        <div className="yard-guide-detail" aria-live="polite">
          <h3>Bài {selected + 1} · {course.title}</h3>
          <p>{yardGuideSteps(course, profile)}</p>
          <div className="yard-guide-faults"><strong>Lỗi cần tránh</strong><p>{yardGuideFaults(course, profile)}</p></div>
          <button type="button" className="button button-light" onClick={toggleAudio}>
            {playing ? <VolumeX size={16} /> : <Volume2 size={16} />} {playing ? 'Dừng đọc' : 'Nghe hướng dẫn'}
          </button>
          {audioError && <p role="status">Chưa phát được giọng đọc. Bấm nghe lại để thử.</p>}
        </div>
      </aside>
    </div>
    <audio ref={player} preload="none" src={AUDIO_ROOT + audioName + '.wav'} onEnded={() => setPlaying(false)} />
  </section>;
}
