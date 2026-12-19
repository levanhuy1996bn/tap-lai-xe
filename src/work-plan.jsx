import React,{useState} from 'react';
import {money} from './game/career.js';
import {purchasePlan} from './game/work-plan.js';
import './work-plan.css';

export function useGoal(owner){
  const key='vdo:vehicle-goal:'+owner;
  const [goal,select]=useState(()=>{try{return localStorage.getItem(key)}catch{return null}});
  const [temporary,warn]=useState(false);
  function choose(id){
    select(id);
    try{localStorage.setItem(key,id);warn(false)}catch{warn(true)}
  }
  return {goal,choose,temporary};
}

export default function WorkPlan({vehicles,profile,selection,sort,order,ready,filter}){
  const {goal,choose,temporary}=selection;
  const plan=purchasePlan(profile,goal);
  const {target,price,missing,xp,trips}=plan;
  return <section className="work-plan" aria-label="Kế hoạch mua xe">
    {target&&<div className="saving-plan">
      <label>Mục tiêu mua xe<select value={target.id} onChange={e=>choose(e.target.value)}>
        {plan.targets.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}
      </select></label>
      <div aria-live="polite">
        <strong>{missing?'Còn thiếu '+money(missing):'Đủ tiền'} · {xp?'Còn '+xp+' XP':'Đã mở khóa'}</strong>
        <progress aria-label="Tiền mua xe" value={price-missing} max={price}/>
        <small>Giá {money(price)}{trips>0?' · Khoảng '+trips+' chuyến theo cước trung bình, chưa trừ chi phí.':''}</small>
        {temporary&&<small>Không lưu được mục tiêu trên máy.</small>}
      </div>
      <button onClick={vehicles}>GPS đến gara →</button>
    </div>}
    {plan.count>0&&<p>{plan.count} chuyến gần nhất · Tổng cước <b>{money(plan.total)}</b> · Trung bình <b>{money(plan.average)}</b>/chuyến</p>}
    <div className="work-filters">
      <label>Sắp xếp đơn lẻ<select value={sort} onChange={e=>order(e.target.value)}>
        <option value="">Mặc định</option><option value="fare">Cước cao nhất</option>
        <option value="rate">Cước/km cao nhất</option><option value="distance">Quãng giao ngắn nhất</option>
        <option value="xp">Nhiều XP nhất</option>
      </select></label>
      <label><input type="checkbox" checked={ready} onChange={e=>filter(e.target.checked)}/> Đủ điều kiện xe và XP</label>
    </div>
  </section>;
}
