import {stations} from './game/street-audio.js';
import {BetaButton} from './beta.jsx';
import PlateEditor from './plate-editor.jsx';
import React, { useState } from 'react';
import { CloudSun, Mountain, X } from 'lucide-react';
import { DEFAULT_SETTINGS, QUALITY, SCENERY, WEATHER, steeringWheelRange } from './driving-settings.js';

export function EnvironmentOptions({ settings, update }) {
  return <>
    <label className="environment-field"><span><CloudSun size={18} aria-hidden="true" /> Thời tiết</span>
      <select value={settings.weather} onChange={event => update('weather', event.target.value)}>
        {Object.entries(WEATHER).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
      </select>
    </label>
    <label className="environment-field"><span><Mountain size={18} aria-hidden="true" /> Bối cảnh sân</span>
      <select value={settings.scenery} onChange={event => update('scenery', event.target.value)}>
        {Object.entries(SCENERY).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
    </label>
  </>;
}

export default function DrivingSettingsPanel({ startPhoto,online, dialog, onClose, settings, vehicle, update, views, view, setView, expanded, toggleExpanded, exam, muted, toggleSound, dat, tripAction, datWeatherControl, dataSources }) {
  const [section, setSection] = useState('controls');
  const check = (key, label) => <label className="setting-check">
    <input type="checkbox" checked={settings[key]} onChange={event => update(key, event.target.checked)} /> {label}
  </label>;
  const range = (key, label, min, max, step, unit) => <label>
    <span>{label} <output>{settings[key]}{unit}</output></span>
    <input type="range" min={min} max={max} step={step} value={settings[key]} onChange={event => update(key, Number(event.target.value))} />
  </label>;
  return <dialog ref={dialog} onClose={onClose} className="help driving-settings" aria-labelledby="driving-settings-title">
    <header><h2 id="driving-settings-title">Cài đặt mô phỏng</h2>
      <form method="dialog"><button className="button button-light" aria-label="Đóng cài đặt"><X size={18} /></button></form>
    </header>
    <div className="setting-tabs" aria-label="Nhóm cài đặt">
      {Object.entries({ controls: 'Điều khiển', cameras: 'Camera', display: 'Hiển thị và âm thanh',
        ...(dataSources && { sources: 'Nguồn dữ liệu' }) }).map(([id, label]) =>
        <button key={id} type="button" className="button button-light" aria-pressed={section === id} onClick={() => setSection(id)}>{label}</button>)}
    </div>
    {section === 'controls' && <div className="setting-options">
      <label>Đánh lái trên điện thoại
        <select value={settings.steerMode} onChange={event => update('steerMode', event.target.value)}>
          <option value="wheel">Vô lăng</option><option value="buttons">Nút trái và phải</option>
        </select>
      </label>
      {check('steeringReturn', 'Tự trả lái khi nhả')}
      <label>
        <span>Góc xoay từ hết trái sang hết phải <output>{steeringWheelRange(vehicle, settings)}° · {Number((steeringWheelRange(vehicle,settings)/360).toFixed(2)).toLocaleString('vi-VN')} vòng</output></span>
        <input type="range" min={360} max={1440} step={1} value={steeringWheelRange(vehicle, settings)}
          onChange={event => update('wheelRange', Number(event.target.value))} />
      </label>
      <div className="setting-tabs" aria-label="Góc xoay có sẵn">
        <button type="button" className="button button-light" aria-pressed={settings.wheelRange === null}
          onClick={() => update('wheelRange', null)}>Theo xe</button>
        {[540, 720, 900, 1080, 1440].map(degrees => <button key={degrees} type="button" className="button button-light"
          aria-pressed={settings.wheelRange === degrees} onClick={() => update('wheelRange', degrees)}>{degrees}°</button>)}
      </div>
      <p>Hỗ trợ tay cầm chuẩn Gamepad. Gạt cần trái để lái, giữ cò phải để ga, cò trái để phanh.</p>
    </div>}
    {section === 'cameras' && <div className="setting-options">
      <label>Góc nhìn
        <select value={view} onChange={event => setView(event.target.value)}>
          {views.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      {check('mirrors', 'Gương chiếu hậu')}{check('shoulders', 'Camera qua vai trái và phải')}{check('secondView', 'Khung phụ từ trên cao')}
      {!exam && !dat && check('tireGuide', 'Vệt dự đoán đường bánh xe')}
      {!dat && check('pathGuide', 'Dải dự báo hướng xe trên sân sa hình')}
      {range('seatHeight', 'Độ cao ghế', -15, 15, 1, ' cm')}
      {range('seatDepth', 'Ghế tới/lùi', -18, 18, 1, ' cm')}
      {range('mirrorLeft', 'Chỉnh hướng gương trái', -15, 15, 1, '°')}
      {range('mirrorRight', 'Chỉnh hướng gương phải', -15, 15, 1, '°')}
      <div className="setting-tabs">
        <button type="button" className="button button-light" onClick={() => {
          for (const key of ['seatHeight', 'seatDepth', 'mirrorLeft', 'mirrorRight']) update(key, DEFAULT_SETTINGS[key]);
        }}>Đặt lại ghế và gương</button>
        {startPhoto&&<button type="button" className="button exam-primary" onClick={startPhoto}>Chụp ảnh điện ảnh</button>}
        <button type="button" className="button button-light" onClick={() => { dialog.current.close(); toggleExpanded(); }}>
          {expanded ? 'Thu nhỏ sân' : 'Mở rộng sân'}
        </button>
      </div>
    </div>}
    {section === 'display' && <div className="setting-options">
      {dat ? datWeatherControl : <EnvironmentOptions settings={settings} update={update} />}
      <label>Vị trí cụm điều khiển
        <select value={settings.hud} onChange={event => update('hud', event.target.value)}>
          <option value="split">Chia đều</option><option value="left">Trái</option>
          <option value="center">Giữa</option><option value="right">Phải</option>
        </select>
      </label>
      <label>Chất lượng đồ họa
        <select value={settings.quality} onChange={event => update('quality', event.target.value)}>
          {Object.entries(QUALITY).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      {check('batterySaver','Tiết kiệm pin · mục tiêu 30 FPS, tối đa 1×')}
      {check('adaptive','Tự điều chỉnh độ phân giải và chi tiết cảnh theo FPS')}
      {check('showFps','Hiện FPS và tỉ lệ điểm ảnh')}
      {!dat && <>
        <label className="setting-check"><input type="checkbox" checked={!muted} onChange={toggleSound} /> Âm báo sa hình</label>
      </>}
      {check('hornEnabled','Còi xe (K)')}
      {check('signalSound','Tiếng xi nhan và đèn cảnh báo')}
      {dat&&(!settings.roadVolume||!settings.trafficVolume||!settings.ambientVolume)&&<div className="street-muted">
        <p>Đang tắt âm thanh { !settings.roadVolume?'khi lái':!settings.ambientVolume&&!settings.trafficVolume?'xe lưu thông và môi trường':!settings.trafficVolume?'xe lưu thông':'đường phố và thiên nhiên'}.</p>
        <button className="button button-light" type="button" onClick={()=>{
          for(const key of ['roadVolume','trafficVolume','ambientVolume']){
            if(!settings[key])update(key,DEFAULT_SETTINGS[key]);
          }
        }}>Bật âm thanh đường phố</button>
      </div>}
      {(dat || settings.engineSound || settings.hornEnabled || settings.signalSound) && range('roadVolume','Âm lượng khi lái',0,100,5,'%')}
      {check('engineSound', dat ? 'Động cơ, lốp và thao tác lái' : 'Âm thanh xe, lốp và thao tác lái')}
      {dat&&<>
        {settings.engineSound&&range('engineVolume','Xe của bạn',0,100,5,'%')}
        {range('trafficVolume','Xe lưu thông',0,100,5,'%')}
        {range('ambientVolume','Đường phố và thiên nhiên',0,100,5,'%')}
        <small>Đóng cài đặt để nghe. Nhạc quán cà phê phát khi bạn ở gần quán đang mở và radio trong xe tắt.</small>
        {check('streetVoices','Tiếng trò chuyện (cần giọng Việt trên máy)')}
        <label>Radio trong xe<select value={settings.radioStation} onChange={e=>update('radioStation',e.target.value)}>
          {Object.entries(stations).map(([key,label])=><option key={key} value={key}>{label}</option>)}
        </select></label>
        {settings.radioStation!=='off'&&range('radioVolume','Nhạc radio',0,100,5,'%')}
      </>}
      {!online && <PlateEditor id={vehicle.id}/>}
    </div>}
    {section === 'sources' && dataSources && <div className="setting-options">{dataSources}</div>}
    <BetaButton/>
    {tripAction && <div className="setting-tabs">{tripAction}</div>}
  </dialog>;
}
