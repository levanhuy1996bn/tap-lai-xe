import React from 'react';
import {calendar,welcome,dailyGift} from './game/attendance.js';
import {money} from './game/career.js';

function Prize({amount}){
  const chest=amount>=20000;
  return <svg viewBox="0 0 56 42" width="48" height="36" aria-hidden="true">
    <ellipse cx="28" cy="37" rx="23" ry="4" fill="#57401a" opacity=".15"/>
    {chest?<g stroke="#813e20" strokeWidth="1.5">
      <rect x="6" y="9" width="44" height="28" rx="5" fill="#ac4b29"/>
      <path d="M6 21v-4q0-10 10-10h24q10 0 10 10v4Z" fill="#ed8552"/>
      <path d="M13 8h5v28h-5zm25 0h5v28h-5zM6 19h44v5H6z" fill="#ffcb50"/>
      <rect x="23" y="18" width="10" height="11" rx="2" fill="#ffdf78"/><path d="M28 22v4"/>
    </g>:Array.from({length:amount>=10000?3:1},(_,i)=><g key={i} transform={'translate('+(i===0?0:i===1?-11:11)+' '+(i===0?0:5)+')'}>
      {[0,1,2].map(n=><g key={n} transform={'translate(0 '+(-5*n)+')'}>
        <rect x="15" y="23" width="26" height="7" rx="3" fill="#e59a28" stroke="#a46717"/>
        <ellipse cx="28" cy="23" rx="13" ry="5" fill="#ffdf70" stroke="#c5841a"/>
        <ellipse cx="28" cy="23" rx="8" ry="2.5" fill="#ffbf35"/>
      </g>)}
    </g>)}
    <path fill="#ffb522" d="M9 2l1.5 4L15 8l-4.5 1.5L9 14 7 9.5 3 8l4-2zm36 0 1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>
  </svg>;
}

export default function Attendance({day,stamp,disabled,attend}){
  const {date,year,month,days,offset}=calendar(day);
  const claimed=stamp?.month===year*100+month?stamp.days:[];
  const checked=stamp?.day>=day;
  const total=stamp?.total??0;
  function tile(amount,i,first){
    const done=first?i<total:claimed.includes(i+1);
    const current=first?i===total&&!checked:i+1===date;
    const missed=!first&&!done&&i+1<date;
    const label=done?'Đã nhận':missed?'Đã qua':current?'Hôm nay':'Chưa tới';
    return <div key={i} className={done?'taken':current?'today':missed?'missed':''}
      aria-label={'Ngày '+(i+1)+' · '+money(amount)+' · '+label} title={money(amount)+' · '+label}
      style={i===0&&!first?{gridColumnStart:offset+1}:undefined}>
      <small>{done?'✓ ':''}{first?'N':''}{i+1}</small><Prize amount={amount}/><b>{amount/1000}k</b>
    </div>;
  }
  return <section className="rewards">
    <div className="reward-head"><div><b>Tháng {month}/{year}</b><small>{claimed.length}/{days.length} ngày · {stamp?.day>=day-1?stamp.streak:0} ngày liên tiếp</small></div>
      <button className="button exam-primary" disabled={disabled||checked} onClick={attend}>
        {checked?'Đã nhận '+money(stamp.amount):'Nhận '+money(dailyGift(stamp,day))}</button>
    </div>
    <h3>Quà 7 ngày đầu · {Math.min(total,7)}/7</h3>
    <div className="gift-grid">{welcome.map((v,i)=>tile(v,i,true))}</div>
    <p>Quà cộng thêm vào 7 lần điểm danh đầu tiên. Nghỉ một ngày hoặc sang tháng mới vẫn giữ tiến độ.</p>
    <div className="gift-grid">{['T2','T3','T4','T5','T6','T7','CN'].map(d=><b key={d}>{d}</b>)}{days.map((v,i)=>tile(v,i,false))}</div>
    <p>1k = 1.000 ₫ trong ví Nghề nghiệp. Ngày mới bắt đầu lúc 0 giờ Việt Nam. Không nhận bù ngày đã qua.</p>
  </section>;
}
