import {stations} from './game/street-audio.js';
export const WEATHER = {
  day: { label: 'Ban ngày', sky: '#bfd5df', fog: '#c4d3ce', ambient: 2.1, sun: 1.9, tint: '#fff1ce', position: [-42, 72, -33] },
  sunset: { label: 'Hoàng hôn', sky: '#eac1a6', fog: '#caad96', ambient: 1.38, sun: 2.1, tint: '#ffc484', position: [-72, 19, -35] },
  night: { label: 'Ban đêm', sky: '#17263d', fog: '#1c2c3f', ambient: 0.85, sun: 0.28, tint: '#a8c5ff', position: [-42, 72, -33] },
  cloudy: { label: 'Trời âm u', sky: '#a9b2b9', fog: '#afb9bd', ambient: 1.82, sun: 0.55, tint: '#eaf0fa', position: [-42, 72, -33] },
};

export const SCENERY = { plains: 'Đồng bằng', city: 'Nội thành', highlands: 'Cao nguyên' };
export const QUALITY = {
  low: { label: 'Thấp', dpr: 1, shadows: false },
  normal: { label: 'Trung bình', dpr: [1, 1.5], shadows: true },
  high: { label: 'Cao', dpr: [1, 1.75], shadows: true },
  ultra: { label: 'Ultra', dpr: [1, 2], shadows: true },
};

export const DEFAULT_SETTINGS = {
  weather: 'day', scenery: 'plains', quality: 'normal', autoGraphics:true, batterySaver:false, adaptive:true, christmas:true, showFps:false, steerMode: 'wheel', steeringReturn: true, wheelRange: null,
  padSize:46,padOpacity:100,padLift:0,cycleCenter:true,touchPulse:false,freeSpeedAssist:false,
  swapPedals:false,walkRight:false,arrowPad:false,highContrast:false,reduceMotion:false,saverFps:30,
  breakdowns:false,smallMap:false,hideArrows:false,dimArrows:false,quietHud:false,reverseOptIn:false,parkingAssist:true,recordDrive:false,controlLayout:"standard",controlSize:100,
  mirrors: true, shoulders: false, secondView: false, tireGuide: false, pathGuide: true,
  seatHeight: 0, seatDepth: 0, mirrorLeft: 0, mirrorRight: 0, hud: 'split',
  engineSound: false, engineVolume:75,trafficVolume:70,ambientVolume:55,radioStation:'off',radioVolume:40,sermonVoice:true,sermonCaptions:true, hornEnabled:true, signalSound:true, roadVolume: 75,
};

const STORAGE_KEY = 'truong-lai-ao:settings';

export function steeringWheelRange(vehicle, settings) {
  return settings.wheelRange ?? (vehicle.id === 'xforce' ? 1404 : vehicle.commercial || vehicle.licence === 'C1' ? 1440 : 1080);
}

export function loadDrivingSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || typeof saved !== 'object') {
      return globalThis.matchMedia?.('(pointer: coarse)').matches ? {...DEFAULT_SETTINGS,quality:'low'} : DEFAULT_SETTINGS;
    }
    const { wheelDegrees: oldRange, ...current } = saved;
    const settings = { ...DEFAULT_SETTINGS, ...current };
    // Older sessions saved the 540° default even when the driver never changed it.
    const wheelRange = Object.hasOwn(current, 'wheelRange') ? current.wheelRange : oldRange === 540 ? null : oldRange;
    const audio={};
    for(const key of ['engineVolume','trafficVolume','ambientVolume','radioVolume']){
      // Legacy engine preferences apply only to the player's vehicle. Keep explicit zeroes.
      const fallback=DEFAULT_SETTINGS[key];
      audio[key]=Number.isFinite(saved[key])?Math.max(0,Math.min(100,saved[key])):fallback;
    }
    return {
      ...settings,...audio,
      padSize:Number.isFinite(saved.padSize)?Math.max(44,Math.min(56,saved.padSize)):46,
      padLift:Number.isFinite(saved.padLift)?Math.max(0,Math.min(48,saved.padLift)):0,
      padOpacity:Number.isFinite(saved.padOpacity)?Math.max(55,Math.min(100,saved.padOpacity)):100,
      autoGraphics:saved.autoGraphics===true||(saved.autoGraphics==null&&!saved.quality),
      christmas:saved.christmas!==false,
      batterySaver:saved.batterySaver===true,
      saverFps:saved.saverFps===24?24:30,
      swapPedals:saved.swapPedals===true,walkRight:saved.walkRight===true,arrowPad:saved.arrowPad===true,
      highContrast:saved.highContrast===true,reduceMotion:saved.reduceMotion===true,
      smallMap:saved.smallMap===true,hideArrows:saved.hideArrows===true,dimArrows:saved.dimArrows===true,quietHud:saved.quietHud===true,
      breakdowns:saved.breakdowns===true,
      recordDrive:saved.recordDrive===true,
      controlSize:[90,100,110].includes(saved.controlSize)?saved.controlSize:100,
      controlLayout:saved.controlLayout==='left'?'left':'standard',
      radioStation:Object.hasOwn(stations,saved.radioStation)?saved.radioStation:'off',
      roadVolume: Number.isFinite(settings.roadVolume)?Math.max(0,Math.min(100,settings.roadVolume)):75,
      wheelRange: Number.isFinite(wheelRange) && wheelRange >= 360 && wheelRange <= 1440 ? wheelRange : null,
      weather: Object.hasOwn(WEATHER, settings.weather) ? settings.weather : DEFAULT_SETTINGS.weather,
      scenery: Object.hasOwn(SCENERY, settings.scenery) ? settings.scenery : DEFAULT_SETTINGS.scenery,
      quality: Object.hasOwn(QUALITY, settings.quality) ? settings.quality : DEFAULT_SETTINGS.quality,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveDrivingSettings(settings) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch { /* Keep changes in the running session. */ }
}
