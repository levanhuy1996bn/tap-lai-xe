import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LocateFixed, Maximize, Minus, Plus, X } from 'lucide-react';
import { DELIVERY_BAY } from './dat-delivery.js';

const MAP_SCALE = 1.65;
const MAP_WIDTH = 264;
const MAP_HEIGHT = 176;

export function DatMiniMap({ route, x, z, yaw, onOpen }) {
  const ref = useRef(null);
  const roads = useMemo(() => {
    const { left, right, top, bottom } = route.bounds;
    const scale = Math.min(MAP_SCALE, 2048 / Math.max(right - left, bottom - top));
    const layer = document.createElement('canvas');
    layer.width = Math.ceil((right - left) * scale);
    layer.height = Math.ceil((bottom - top) * scale);
    const ctx = layer.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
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
    return { layer, scale };
  }, [route]);
  useEffect(() => {
    const ctx = ref.current.getContext('2d');
    const { left, top } = route.bounds;
    const anchorX = MAP_WIDTH / 2, anchorY = MAP_HEIGHT / 2;
    ctx.clearRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
    const factor = MAP_SCALE / roads.scale;
    ctx.drawImage(roads.layer, anchorX - (x - left) * MAP_SCALE, anchorY - (z - top) * MAP_SCALE,
      roads.layer.width * factor, roads.layer.height * factor);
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
    if (!route.ratedOffset) ctx.fillText('B', MAP_WIDTH - 24, 23);
  }, [roads, route, x, z, yaw]);
  return <button type="button" className="dat-map" onClick={onOpen} aria-label="Mở bản đồ DAT"
    aria-keyshortcuts="M" aria-haspopup="dialog" title="Mở bản đồ DAT (M)">
    <canvas ref={ref} width={MAP_WIDTH} height={MAP_HEIGHT} aria-hidden="true" />
    <kbd aria-hidden="true">M</kbd>
  </button>;
}

const mapPoints = points => points.map(({ x, z }) => `${x},${z}`).join(' ');

export function DatMapDialog({ dialog, open, onClose, route, car, trail, region }) {
  const localZoom = region?.includes('Bùi Xá') ? 1.7 : 1;
  const [zoom, setZoom] = useState(localZoom);
  const [overview, setOverview] = useState(false);
  const [offset, setOffset] = useState({ x: 0, z: 0 });
  const [dragging, setDragging] = useState(false);
  const close = useRef(null);
  const drag = useRef(null);
  useEffect(() => {
    if (open) close.current?.focus();
    else {
      drag.current = null;
      setDragging(false);
      setOffset({ x: 0, z: 0 });
      setOverview(false);
      setZoom(localZoom);
    }
  }, [open, localZoom]);
  const map = useMemo(() => ({
    main: mapPoints(route.main.points),
    branches: route.sideRoads.map(branch => ({
      points: mapPoints(branch.points), trail: branch.kind === 'trail', width: branch.width * 2,
    })),
    buildings: route.objects.filter(object => object.kind === 'building' || object.kind === 'delivery-building'),
    village: route.objects.find(object => object.style === 'place-name' && object.text === 'BÙI XÁ'),
  }), [route]);

  if (!open) {
    return <dialog ref={dialog} className="dat-map-dialog" aria-labelledby="dat-map-title" onClose={onClose} />;
  }

  const { left, right, top, bottom } = route.bounds;
  const width = overview ? right - left + 48 : 600 / zoom;
  const height = overview ? bottom - top + 48 : 400 / zoom;
  const centerX = overview ? (left + right) / 2 : car.x;
  const centerZ = overview ? (top + bottom) / 2 : car.z;
  const x0 = centerX + offset.x - width / 2;
  const z0 = centerZ + offset.z - height / 2;
  const markerScale = Math.max(width, height * 1.5) / 720;
  const visibleBuildings = map.buildings.filter(({ x, z }) =>
    x >= x0 - 15 && x <= x0 + width + 15 && z >= z0 - 15 && z <= z0 + height + 15);
  function pan(x, z) {
    setOffset({
      x: Math.max(left - centerX, Math.min(right - centerX, x)),
      z: Math.max(top - centerZ, Math.min(bottom - centerZ, z)),
    });
  }
  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const scale = event.currentTarget.getScreenCTM()?.a;
    if (!scale) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, offset, scale };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }
  function moveDrag(event) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    pan(start.offset.x - (event.clientX - start.x) / start.scale,
      start.offset.z - (event.clientY - start.y) / start.scale);
  }
  function endDrag(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
  }
  function changeZoom(delta) {
    if (overview) setOffset({ x: 0, z: 0 });
    setOverview(false);
    setZoom(current => Math.max(.5, Math.min(4, current * delta)));
  }

  return <dialog ref={dialog} className="dat-map-dialog" aria-labelledby="dat-map-title" onClose={onClose}>
    <header className="dat-map-heading">
      <div><h2 id="dat-map-title">Bản đồ DAT</h2>
        <p>{region ? `${region} · ` : ''}Đang tạm dừng</p></div>
      <button ref={close} type="button" className="button button-light" aria-label="Đóng bản đồ"
        aria-keyshortcuts="M Escape" onClick={() => dialog.current.close()}><X size={19} /></button>
    </header>
    <div className="dat-map-stage">
      <svg viewBox={`${x0} ${z0} ${width} ${height}`} role="img" aria-label="Đường xung quanh và vị trí xe. Kéo để di chuyển bản đồ."
        className={dragging ? 'is-dragging' : undefined} onPointerDown={startDrag} onPointerMove={moveDrag}
        onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        <g className="dat-map-buildings" fill="#ab9776">
          {visibleBuildings.map(building => {
            const { x, z, cos, sin, halfLength, halfWidth } = building.footprint;
            const w = Math.max(halfLength, markerScale * .85);
            const h = Math.max(halfWidth, markerScale * .85);
            return <rect key={`${x}:${z}`} x={-w} y={-h} width={w * 2} height={h * 2}
              transform={`translate(${x} ${z}) rotate(${Math.atan2(sin, cos) * 180 / Math.PI})`} />;
          })}
        </g>
        <g className="dat-map-roads" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {map.branches.map((branch, i) => <polyline key={i} points={branch.points}
            stroke={branch.trail ? '#997e5b' : '#859b90'} strokeWidth={branch.width} />)}
          <polyline points={map.main} stroke="#d4e2d9" strokeWidth="8" />
          {route.delivery && <rect x={DELIVERY_BAY.left} y={DELIVERY_BAY.top}
            width={DELIVERY_BAY.right - DELIVERY_BAY.left} height={DELIVERY_BAY.bottom - DELIVERY_BAY.top}
            fill="#ddbf67" />}
          <polyline points={mapPoints([...trail, car])} stroke="#64d6bd" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        </g>
        {!overview && map.village && <text x={map.village.x + 19 * markerScale} y={map.village.z - 19 * markerScale}
          fill="#f1e9d1" stroke="#172d26" strokeWidth={4 * markerScale} paintOrder="stroke"
          fontSize={17 * markerScale} fontWeight="700">Bùi Xá</text>}
        <g transform={`translate(${car.x} ${car.z}) scale(${markerScale}) rotate(${-car.yaw * 180 / Math.PI})`}>
          <circle r="15" fill="#1d332e" opacity=".88" />
          <path d="M0 -11 7 8 0 4 -7 8Z" fill="#ffd46e" stroke="#17271e" strokeWidth="1.5" />
        </g>
      </svg>
      <div className="dat-map-tools" role="group" aria-label="Điều khiển bản đồ">
        <button type="button" className="button button-light" title="Về vị trí xe" aria-label="Về vị trí xe"
          onClick={() => { setOffset({ x: 0, z: 0 }); setZoom(localZoom); setOverview(false); }}><LocateFixed size={18} /></button>
        <button type="button" className="button button-light" title="Toàn cảnh" aria-label="Toàn cảnh"
          aria-pressed={overview} onClick={() => { setOffset({ x: 0, z: 0 }); setOverview(true); }}><Maximize size={18} /></button>
        <button type="button" className="button button-light" aria-label="Phóng to"
          disabled={!overview && zoom >= 4} onClick={() => changeZoom(1.5)}><Plus size={18} /></button>
        <button type="button" className="button button-light" aria-label="Thu nhỏ"
          disabled={!overview && zoom <= .5} onClick={() => changeZoom(1 / 1.5)}><Minus size={18} /></button>
      </div>
    </div>
    <footer className="dat-map-key">
      <span><i aria-hidden="true" /> Xe của bạn</span>
      <span><i aria-hidden="true" /> Đường đã đi</span>
      <span className="dat-map-building-key"><i aria-hidden="true" /> Nhà và công trình</span>
      <span className="dat-map-pan-hint">Kéo để di chuyển bản đồ</span>
    </footer>
  </dialog>;
}
