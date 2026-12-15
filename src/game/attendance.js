import {checkIn,dayInVietnam} from './lobby.js';

// The welcome track counts claims across months. Calendar rewards follow Vietnam dates.
export const welcome=[5000,8000,10000,12000,15000,20000,30000];
export function calendar(day){
  const d=new Date(day*86400000),year=d.getUTCFullYear(),month=d.getUTCMonth()+1;
  const length=new Date(Date.UTC(year,month,0)).getUTCDate();
  const first=day-d.getUTCDate()+1;
  return {year,month,date:d.getUTCDate(),offset:(new Date(first*86400000).getUTCDay()+6)%7,
    days:Array.from({length},(_,i)=>i+1===length?25000:(i+1)%7===0?12000:4000)};
}
export function dailyGift(stamp,day){
  const c=calendar(day);
  return c.days[c.date-1]+(welcome[stamp?.total??0]??0);
}
export function claimAttendance(profile,now=Date.now()){
  const day=dayInVietnam(now),old=profile.attendance??{day:-1,streak:0,total:0};
  if(old.day>=day)throw Error('Already claimed');
  const {month,year,date}=calendar(day);
  const key=year*100+month;
  const amount=dailyGift(old,day);
  return {...profile,revision:profile.revision+1,balance:profile.balance+amount,
    attendance:{...checkIn(old,day),month:key,days:[...(old.month===key?old.days:[]),date],amount}};
}
