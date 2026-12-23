import React,{useState,useEffect} from 'react';
import {money,market,careerPosition} from './game/career.js';
import {housingScale} from './game/homes.js';
import {atHome} from './game/walk-home.js';
import {construction,stages} from './game/construction.js';
import {cells,roofs,packages,buyers,tenants,listingTypes,sample,inspect,estimate,listings,report} from './game/property.js';
import './property.css';

function Choice({label,options,value,onChange}){
 return <label>{label} <select aria-label={label} value={value} onChange={e=>onChange(+e.target.value)}>
 {options.map((s,i)=><option key={i} value={i}>{s}</option>)}</select></label>
}
function Plan({p,r,button,now}){
 const [history,set]=useState([r.plan??{grid:sample,roof:0}]),[tool,pick]=useState('W');
 const {grid,roof}=history.at(-1),error=inspect(grid),quote=estimate(p,grid,roof),j=r.job;
 const edit=!j&&!r.finished,dirty=grid!==r.plan?.grid||roof!==r.plan?.roof;
 return <>
 {edit&&<><div>{Object.entries(cells).map(([k,name])=><button key={k} aria-pressed={tool===k} onClick={()=>pick(k)}>{name}</button>)}</div>
 <Choice label="Kiểu mái" options={roofs} value={roof} onChange={roof=>set([...history,{grid,roof}])}/></>}
 <div className="grid77">{Array.from(grid,(k,i)=><button key={i} disabled={!edit} data-kind={k}
 aria-label={'Ô '+(i+1)+' '+cells[k]} onClick={()=>set([...history,{roof,grid:grid.slice(0,i)+tool+grid.slice(i+1)}])}>{k==='.'?'·':cells[k]}</button>)}</div>
 <center>↓ Mặt đường · {roofs[roof]}</center>
 <p>{error||'✓ Lối đi, khoảng mở cửa và đường ra gara thông suốt'}</p>
 {edit&&<><button disabled={history.length<2} onClick={()=>set(history.slice(0,-1))}>Hoàn tác</button>
 <button onClick={()=>set([...history,{grid:sample,roof:0}])}>Bản mẫu</button>
 {button('Lưu bản vẽ','save:'+grid+':'+roof,!dirty)}
 <p>{Object.values(construction).map(c=>c.title).join(' · ')}<br/>Kinh nghiệm công trường · {stages[p.construction??0]}<br/>Công và thiết bị {money(quote.crew)} + 4 kiện × {money(quote.materials)} = <b>{money(quote.total)}</b></p>
 {button('Thuê đội thi công','hire',dirty||error||p.balance<quote.crew)}</>}
 {j&&<><p>Đã trả {money(j.paid)} / {money(j.total)} · Kho {j.stock} kiện</p>
 {packages.map((s,i)=><div key={s}>{i<j.stage?'✓':i===j.stage?'→':'○'} {s}</div>)}
 {button(j.paused?'Tiếp tục':'Tạm dừng','pause')}
 {!j.paused&&(j.stage===4?button('Bàn giao nhà','finish'):<>
 {button('Đặt vật liệu '+money(j.materials),'order',j.stock+j.stage>=4||p.balance<j.materials)}
 {button('Nghiệm thu '+packages[j.stage],'accept',!j.stock||now<j.ready)}
 <p>{!j.stock?'Cần bổ sung vật liệu':now<j.ready?'Đang thi công…':'Sẵn sàng nghiệm thu'}</p></>)}</>}
 {r.finished&&<p>Đã bàn giao · {money(r.cost)}</p>}
 </>
}
function Unit({i,r,scale,button,now}){
 const [fee,setFee]=useState(0),[term,setTerm]=useState(0),[service,setService]=useState(0),[meter,setMeter]=useState('');
 const u=r.units?.[i],price=(fee+1)*1000*scale;
 return <article><b>{r.split?'Phòng '+(i+1):'Cả căn'} · {tenants[i]}</b>
 {!u?<><Choice label="Giá mỗi kỳ" options={[1,2,3,4,5].map(f=>money(f*1000*scale))} value={fee} onChange={setFee}/>
 <Choice label="Kỳ hạn" options={['1 phút','2 phút']} value={term} onChange={setTerm}/>
 <Choice label="Điện nước" options={['Khách trả','Chủ trả']} value={service} onChange={setService}/>
 <p>Cọc một kỳ {money(price)}</p>
 {button('Niêm yết','list:'+i+':'+(fee+1)+':'+(term+1)+':'+service)}</>:<>
 <p>{money(u.price)} × {u.term} kỳ · Cọc {money(u.deposit)} · {u.service?'Chủ':'Khách'} trả điện nước</p>
 {u.tenant==null?<>{button(u.seen?'Ký và giao chìa khóa':'Dẫn khách thuê xem',(u.seen?'sign:':'inspect:')+i)}{button('Gỡ tin','unlist:'+i)}</>:<>
 <p>🔑 {u.items.join(', ')} · Còn {Math.max(0,Math.ceil((u.due-now)/1000))} giây</p>
 {button('Gia hạn','renew:'+i,u.meter||now<u.due-15000||now>u.due+60000)}
 {!u.manager?button('Nhận ca quản lý','manage:'+i):<>
 {!u.issue?button('Nhận báo rò nước','report:'+i):u.issue==='open'?button('Gọi thợ '+money(200*scale),'repair:'+i):<p>✓ Đã sửa đường nước</p>}
 {!u.meter?<><label>Công tơ cuối kỳ · {12+i} kWh <input type="number" placeholder="Nhập chỉ số" value={meter} onChange={e=>setMeter(e.target.value)}/></label>
 {button('Đối chiếu','meter:'+i+':'+meter,now<u.due||meter!==String(12+i)||u.issue==='open')}</>:button('Trả phòng và hoàn cọc','out:'+i,u.issue==='open')}
 </>}</>}</>}</article>
}
export default function Property({profile:p,route,car,act,busy,gps}){
 const [lot,select]=useState('creek'),[tab,go]=useState(0),[now,tick]=useState(Date.now),[work,job]=useState(0);
 const [filters,change]=useState(['','','','']);
 useEffect(()=>{const t=setInterval(()=>tick(Date.now()),500);return ()=>clearInterval(t)},[]);
 const prices=market(p).homes,rows=listings(prices,route,['school','hospital','market','mall'][work]);
 const h=rows.find(x=>x.key===lot),e=p.estate??{},r=e.properties?.[lot]??{},d=r.deal,lease=e.leases?.[lot],archive=e.transfers?.[lot];
 const owned=p.homes.includes(lot),land=e.plots?.[lot]==='land',live=archive?.units.some(u=>u?.due>now);
 const position=careerPosition(car),distance=Math.hypot(position.x-h.x,position.z-h.z);
 const canBuy=distance<=17&&Math.abs(position.speed)<.1;
 const inside=atHome(route,car.onFoot,.35)?.key===lot;
 const parked=Object.values(e.yard??{}).some(slot=>slot.startsWith(lot+':'));
 const button=(label,op,off=false)=><button disabled={!!(off||busy||p.active||inside&&['list','return','transfer'].includes(op.split(':')[0]))} onClick={()=>act('property',lot+':'+op)}>{label}</button>;
 const visible=rows.filter(x=>(!+filters[0]||x.price<=+filters[0])&&x.area>=+filters[1]&&(!+filters[2]||x.minutes<=+filters[2])&&(!+filters[3]||x.transport<=+filters[3]));
 const stats=report(r),scale=housingScale(p);
 return <section className="prop77">
 <strong>Nhà đất · {h.label}</strong>
 <Choice label="Địa chỉ" options={rows.map(x=>x.label)} value={rows.indexOf(h)} onChange={i=>select(rows[i].key)}/>
 {['Bản đồ','Môi giới','Xây nhà','Quản lý'].map((s,i)=><button key={s} aria-pressed={i===tab} onClick={()=>go(i)}>{s}</button>)}
 {inside&&<p>Ra ngoài trước khi giao nhà hoặc trả chìa khóa.</p>}
 {parked&&<p>Dời xe khỏi gara trước khi cho thuê hoặc bán.</p>}
 {p.active&&<p>Hoàn tất chuyến trước khi giao dịch.</p>}
 {tab===0&&<>
 <div className="map77">{visible.map(x=><button key={x.key} style={{left:3+(x.x-318)*.087+'%',top:x.side===-1?(x.key==='tile'?37:5):(x.key==='garden'?96:65)}} aria-pressed={lot===x.key} onClick={()=>select(x.key)}>{x.label}</button>)}</div>
 {visible.includes(h)&&<article><b>{h.label}</b><button onClick={()=>gps(lot)}>Chỉ đường</button>
 {!land&&!owned&&!r.stay&&!live&&!d&&<><p>{canBuy?'Đã tới lô':'Dừng trong phạm vi 17 m để mua · Còn '+Math.round(distance)+' m'}{p.balance<h.price&&' · Thiếu '+money(h.price-p.balance)}</p><button disabled={!canBuy||!!busy||!!p.active||p.balance<h.price} onClick={()=>act(h.land?'plot':'house',lot)}>{h.land?'Mua đất':'Mua nhà'} · {money(h.price)}</button></>}
 {live&&<p>Đã sang tên · Chờ hết hợp đồng thuê trước khi giao dịch lại.</p>}
 {owned&&p.home!==lot&&!lease&&button('Chuyển về đây','move',d||p.driver_life?.parking)}
 {owned&&p.home===lot&&<p>Đang ở đây</p>}
 {land&&<button onClick={()=>go(2)}>Mở công trình</button>}
 {!live&&(r.view?button('Xem nhà · '+Math.max(0,Math.ceil((r.view-now)/1000))+' giây','tour',r.view>now):<>{button('Hẹn sau 5 giây','view:0')}{button('Hẹn sau 1 phút','view:1')}</> )}
 {r.viewed&&<p>Đã xem · {h.area} m², {h.land?'đất xây dựng':'nhà có gara'} · {money(h.monthly)}/tháng</p>}
 {lot==='garden'&&!owned&&!d&&!live&&(r.stay?<><p>🔑 Cọc 1.000 ₫ · Còn {Math.max(0,Math.ceil((r.stay.due-now)/1000))} giây</p>{button('Gia hạn 2.000 ₫','extend',now<r.stay.due-15000)}{button('Trả chìa khóa','return')}</>:button('Thuê 2.000 ₫/phút + cọc 1.000 ₫','rent',!r.viewed))}
 </article>}
 <Choice label="Nơi làm" options={['Trường Ban Mai','Bệnh viện','Chợ Hoa Nắng','Vịnh Sao']} value={work} onChange={job}/>
 <div className="filters77">{['Giá tối đa ₫','Từ m²','Tối đa phút','Bến cách ≤ m'].map((s,i)=><input key={s} type="number" min="0" aria-label={s} placeholder={s} value={filters[i]} onChange={ev=>change(filters.map((v,j)=>j===i?ev.target.value:v))}/>)}</div>
 <p>Ước tính đi bộ và chi phí tháng gồm bảo trì, sinh hoạt và đi lại.</p>
 {!visible.length&&<p>Không có lô phù hợp.</p>}
 {visible.map(x=><button className="row77" key={x.key} aria-pressed={lot===x.key} onClick={()=>select(x.key)}>{x.label} · {x.area} m² · {money(x.price)}<br/>{x.minutes} phút · Bến {x.transport} m · {money(x.monthly)}/tháng</button>)}
</>}
 {tab===1&&<>
 {archive&&<p>Đã bán cho {buyers[archive.buyer]} · {money(archive.price)} · Bàn giao {archive.units.filter(u=>u?.key).length} hợp đồng và {money(archive.escrow)} tiền cọc.</p>}
 {r.commission&&<p>Hoa hồng lần gần nhất {money(r.commission.amount)}</p>}
 {!d?<><p>{owned?'Bán kèm hợp đồng thuê. Chuyển nơi ở và dời xe trước khi bán.':'Nhận ký gửi từ NPC · Hoa hồng 2.500 ₫'}</p>
 {button(owned?'Ký gửi bán nhà':'Nhận ký gửi','mandate',land||parked||r.stay||live||lease&&!lease.managed||lot===p.home)}</>:<>
 {d.step===0?button('Dẫn khách xem','show'):d.step===1?<>{button('Giữ giá','offer:0')}{button('Giảm 5%','offer:1')}</>:<>
 <p>Giá chốt {money(d.price)}</p>
 {buyers.map((name,i)=><React.Fragment key={name}>{button(name+' đặt cọc','hold:'+i,d.until>now)}</React.Fragment>)}
 {d.until>now&&<><p>{buyers[d.buyer]} giữ chỗ {Math.ceil((d.until-now)/1000)} giây · Cọc {money(d.deposit)}</p>
 {button('Sang tên','transfer',now<d.start+10000)}</>}</>}
 {button('Hủy và trả cọc','withdraw')}</>}</>}
 {tab===2&&(land||r.finished?<Plan key={lot} {...{p,r,now,button}}/>:<p>Mua đất tại Bến Suối hoặc Vườn Trúc để vẽ nhà.</p>)}
 {tab===3&&<>
 <p>Lấp đầy {stats.occupied}/{stats.total} · Cọc giữ hộ {money(stats.deposit)}<br/>Thuê {money(r.rent||0)} · Sửa chữa {money(r.repairs||0)} · Điện nước {money(r.utilities||0)}<br/><b>Lãi vận hành {money(stats.profit)}</b><br/>Dự trù trả vay 20% lãi {money(Math.max(0,Math.floor(stats.profit/5)))}</p>
 {r.checkout&&<p>Đã hoàn {money(r.checkout.refund)} và trả {r.checkout.returned.join(', ')}</p>}
 {!owned||parked||p.home===lot||d||lease&&!lease.managed?<p>Cần nhà phụ chưa ký gửi, không có hợp đồng cũ.</p>:<>
 {listingTypes.map((s,i)=><React.Fragment key={s}>{button(s,'split:'+i,r.units?.some(Boolean))}</React.Fragment>)}
 {Array.from({length:stats.total},(_,i)=><Unit key={lot+i} {...{i,r,scale,button,now}}/>)}</>}</>}
 </section>
}
