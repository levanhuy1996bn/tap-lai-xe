// Parse only the room and optional private invite. Never navigate to pasted URLs.
const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export function roomInvite(value){
  const text=value.trim();
  const path=text.includes('#')?text.slice(text.indexOf('#')+1):text;
  const [room,invite,...rest]=path.replace(/^(?:room|doan-xe)\//,'').split('/');
  if(rest.length||!uuid.test(room)||(invite!==undefined&&!uuid.test(invite)))return null;
  return {room:room.toLowerCase(),invite:invite?.toLowerCase()};
}
