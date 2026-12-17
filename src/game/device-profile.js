// Coarse capability hints only. Do not collect renderer identifiers.
export function deviceProfile({memory,cores,touch,saveData,battery,maxTexture}){
  const lowBattery=battery?.charging===false&&battery.level<=.2;
  const constrained=(memory>0&&memory<=4)||(cores>0&&cores<=4)||(maxTexture>0&&maxTexture<=4096);
  const saver=!!(saveData||lowBattery||(memory>0&&memory<=2));
  const quality=saver||constrained||touch?'low':memory>=8&&cores>=8?'high':'normal';
  return {quality,saver};
}

export function resolveGraphics(preferences,hints){
  const {quality,saver}=deviceProfile(hints);
  const batterySaver=preferences.batterySaver||(preferences.autoGraphics&&saver);
  return {...preferences,batterySaver,quality:batterySaver?'low':preferences.autoGraphics?quality:preferences.quality};
}
