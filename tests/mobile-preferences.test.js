import test from 'node:test';
import assert from 'node:assert/strict';
import {loadDrivingSettings,saveDrivingSettings,DEFAULT_SETTINGS} from '../src/driving-settings.js';

test('mobile preferences persist and invalid settings keep the original controls',()=>{
  let data;
  globalThis.localStorage={getItem:()=>data,setItem:(_,s)=>{data=s}};
  try{
    const prefs={saverFps:24,highContrast:true,swapPedals:true,walkRight:true,reduceMotion:true};
    saveDrivingSettings(prefs);
    const loaded=loadDrivingSettings();
    for(const key in prefs)assert.equal(loaded[key],prefs[key]);
    saveDrivingSettings(Object.fromEntries(Object.keys(prefs).map(key=>[key,'yes'])));
    const safe=loadDrivingSettings();
    for(const key in prefs)assert.equal(safe[key],DEFAULT_SETTINGS[key]);
  }finally{delete globalThis.localStorage}
});
