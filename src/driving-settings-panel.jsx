import Offline from './offline.jsx';
import DeviceSettings from './device-settings.jsx';
import {stopTilt} from './device-input.js';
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

function DeviceSummary({graphics}){
  const {device,telemetry,quality,batterySaver}=graphics;
  const sample=telemetry.current;
  return <div className="device-summary">
    <b>Đang dùng · {QUALITY[quality].label}{batterySaver?' · Tiết kiệm pin '+graphics.saverFps+' FPS':''}</b>
    <div>{[device.memory&&'RAM khoảng '+device.memory+' GB',device.cores&&device.cores+' luồng CPU',
      device.maxTexture&&'GPU · kết cấu tối đa '+device.maxTexture+' px',
      device.battery&&'Pin '+Math.round(device.battery.level*100)+'%'+(device.battery.charging?' (sạc)':'')].filter(Boolean).join(' · ')}</div>
    {sample&&<div>Lần đo gần nhất · {sample.fps} FPS · {(sample.pixels/1e6).toFixed(2)} MP · {sample.textures} kết cấu · {sample.geometries} khối hình</div>}
    {sample?.frames>0&&<small>
      95% trong {Math.min(240,sample.frames)} khung gần đây mất tối đa khoảng {sample.p95} ms mỗi khung.
      Chậm nhất {sample.worst} ms. Trong lần đo gần nhất, mô phỏng tốn tối đa {sample.simulationMs} ms
      và chuẩn bị, gửi lệnh vẽ tốn tối đa {sample.drawMs} ms trên CPU.
      Tổng cộng {sample.slow}/{sample.frames} khung vượt 50 ms.
    </small>}
    {graphics.autoGraphics&&<small>Chuyển sang tiết kiệm khi pin còn tối đa 20% và không sạc nếu máy hỗ trợ đo pin. Tắt tự chọn để chỉnh tay.</small>}
  </div>;
}

export default function DrivingSettingsPanel({ graphics, tech, startPhoto,online, dialog, onClose, settings, vehicle, update, views, view, setView, expanded, toggleExpanded, exam, muted, toggleSound, dat, tripAction, datWeatherControl, dataSources }) {
  React.useEffect(()=>()=>stopTilt(),[]);
  const [section, setSection] = useState('controls');
  const check = (key, label) => <label className="setting-check">
    <input type="checkbox" checked={settings[key]} onChange={event => update(key, event.target.checked)} /> {label}
  </label>;
  const range = (key, label, min, max, step, unit) => <label>
    <span>{label} <output>{settings[key]}{unit}</output></span>
    <input type="range" min={min} max={max} step={step} value={settings[key]} onChange={event => update(key, Number(event.target.value))} />
  </label>;
  return <dialog ref={dialog} onClose={onClose} onToggle={e=>{if(!e.currentTarget.open)setSection("controls")}} className="help driving-settings" aria-labelledby="driving-settings-title">
    <header><h2 id="driving-settings-title">Cài đặt mô phỏng</h2>
      <form method="dialog"><button className="button button-light" aria-label="Đóng cài đặt"><X size={18} /></button></form>
    </header>
    <div className="setting-tabs" aria-label="Nhóm cài đặt">
      {Object.entries({ controls: 'Điều khiển', cameras: 'Camera', display: 'Hiển thị và âm thanh',
        ...(!online&&import.meta.env.PROD&&{device:'Thiết bị'}),...(tech&&{tech:'Tiện ích xe'}),...(dataSources && { sources: 'Nguồn dữ liệu' }) }).map(([id, label]) =>
        <button key={id} type="button" className="button button-light" aria-pressed={section === id} onClick={() => setSection(id)}>{label}</button>)}
    </div>
    {section==='device'&&!online&&<div className="setting-options"><Offline/></div>}
    {section==='tech'&&<div className="setting-options">
      {check('parkingAssist','Cảm biến đỗ xe và điểm mù')}
      {check('recordDrive','Camera hành trình · 15 giây')}
      <small>Ghi góc đang xem, không tiếng, 4 hình/giây. Tự giữ đoạn khi va chạm. Tắt hoặc rời chuyến để xóa.</small>
      {tech}
    </div>}
    {section === 'controls' && <div className="setting-options">
      <DeviceSettings dialog={dialog}/>
      <label>Vị trí bàn đạp<select value={settings.controlLayout} onChange={e=>update('controlLayout',e.target.value)}>
        <option value="standard">Bên phải</option><option value="left">Bên trái</option>
      </select></label>
      {check('swapPedals','Đổi chỗ ga và phanh trên điện thoại')}
      {dat&&<>
        {check('touchPulse','Rung nhẹ khi chạm điều khiển nếu máy hỗ trợ')}
        {check('freeSpeedAssist','Tự nhả ga ô tô khi đạt giới hạn đường trong lái tự do')}
        {check('cycleCenter','Tự căn góc khi xe hai bánh chạy')}
        {range('padSize','Cỡ nút',44,56,2,' px')}
        {range('padOpacity','Độ rõ nút',55,100,5,'%')}
        {range('padLift','Nâng cụm nút',0,48,4,' px')}
        <button type="button" onClick={()=>{for(const [key,v] of Object.entries({padSize:46,padOpacity:100,padLift:0,walkRight:false,swapPedals:false}))update(key,v)}}>Khôi phục nút điều khiển</button>
      </>}
      {dat&&check('walkRight','Đặt nút di chuyển bên phải khi đi bộ hoặc đi xe hai bánh')}
      <label>Cỡ vô lăng và chiều cao bàn đạp<select value={settings.controlSize} onChange={e=>update('controlSize',Number(e.target.value))}>
        {[90,100,110].map(n=><option key={n} value={n}>{n}%</option>)}
      </select></label>
      <small>Kích thước tự giới hạn khi màn hình hẹp.</small>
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
        <select aria-label="Góc nhìn" value={view} onChange={event => setView(event.target.value)}>
          <option value="rear">Camera sau</option><option value="surround">360° · Nhìn từ trên</option>
          {views.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      {check('reverseOptIn','Tự mở camera sau khi vào số R')}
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
        {toggleExpanded&&<button type="button" className="button button-light" onClick={() => { dialog.current.close(); toggleExpanded(); }}>
          {expanded ? 'Thu nhỏ sân' : 'Mở rộng sân'}
        </button>}
      </div>
    </div>}
    {section === 'display' && <div className="setting-options">
      {check('highContrast','Tăng tương phản nút và thông tin lái xe')}
      {check('reduceMotion','Giảm rung camera và hiệu ứng chuyển động')}
      {dat ? datWeatherControl : <EnvironmentOptions settings={settings} update={update} />}
      {dat&&<>
        {check('smallMap','Thu bản đồ nhỏ thành nút mở')}
        {check('hideArrows','Ẩn mũi tên GPS trên đường')}
        {!settings.hideArrows&&check('dimArrows','Giảm sáng mũi tên GPS')}
        {check('quietHud','HUD gọn · Chỉ hiện nhiên liệu, độ bền khi cần chú ý')}
      </>}
      <label>Vị trí cụm điều khiển
        <select value={settings.hud} onChange={event => update('hud', event.target.value)}>
          <option value="split">Chia đều</option><option value="left">Trái</option>
          <option value="center">Giữa</option><option value="right">Phải</option>
        </select>
      </label>
      {dat&&<div className="season-option">
        <label><span>Trang trí Giáng sinh</span>
          <input type="checkbox" role="switch" checked={settings.christmas!==false}
            onChange={e=>update('christmas',e.target.checked)}/>
        </label>
        <small>Đèn, cây thông, trang phục và Jingle Bells ở Hồ Sen và lúc 19h ngày 24/12 tại nhà thờ. Giờ lễ vẫn giữ nguyên. <a href={import.meta.env.BASE_URL+'audio/credits.html'} target="_blank" rel="noreferrer">Nguồn âm thanh</a></small>
      </div>}
      {check('autoGraphics','Tự chọn cấu hình theo thiết bị và pin')}
      {graphics&&<DeviceSummary graphics={graphics}/>}
      <label>Chất lượng đồ họa
        <select disabled={settings.autoGraphics} value={settings.autoGraphics?graphics?.quality??settings.quality:settings.quality} onChange={event => update('quality', event.target.value)}>
          {Object.entries(QUALITY).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      {check('batterySaver','Tiết kiệm pin')}
      <label>Mức tiết kiệm pin
        <select value={settings.saverFps} onChange={e=>update('saverFps',Number(e.target.value))}>
          <option value={30}>Cân bằng · 30 FPS</option>
          <option value={24}>Giảm tải · 24 FPS</option>
        </select>
      </label>
      <small>Áp dụng khi bật tiết kiệm pin hoặc khi máy tự chuyển sang chế độ này. Mức 24 FPS giảm độ phân giải và có thể làm chuyển động kém mượt.</small>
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
        {check('sermonVoice','Giọng linh mục trong nhà thờ')}
        {check('sermonCaptions','Phụ đề bài giảng khi ngồi')}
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
