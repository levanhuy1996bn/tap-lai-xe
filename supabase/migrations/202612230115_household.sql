-- Private NPC state. No other account can accept invites or draw from this fund.
create or replace function public.vdo_resident_free(h jsonb,guests jsonb,ms bigint)
returns boolean language sql immutable set search_path='' as $$
  select not exists (
    select 1 from jsonb_array_elements_text(guests) g(i)
    cross join (values (ms),(ms+39999)) t(at_ms)
    cross join lateral (select t.at_ms+(h->>'epoch')::bigint as local_ms,
      case when coalesce((h->'late'->>g.i)::boolean,g.i::int%2=1) then 12 else 8 end as shift_start) z
    where local_ms/960000%7 not in (6,(g.i::int+5)%7)
      and local_ms%960000/40000 between shift_start and shift_start+7
  )
$$;
revoke all on function public.vdo_resident_free from public,anon,authenticated;

create or replace function public.vdo_household_step(h jsonb,k text,request_id uuid,ms bigint,has_vehicle boolean)
returns jsonb language plpgsql set search_path='' as $$
declare
 op text:=split_part(k,':',1);
 who text:=split_part(k,':',2);
 num int:=nullif(split_part(k,':',3),'')::int;
 links jsonb:=coalesce(h->'links','{}');
 members jsonb:=coalesce(h->'members','{}');
 m jsonb:=members->who;
 b jsonb:=h->'plan';
 guests jsonb:=b->'guests';
 slot bigint:=(b->>'at')::bigint;
 fund int:=coalesce((h->>'fund')::int,0);
 d bigint;
 record_ids jsonb;
 person_id text;
 friend jsonb;
 joined jsonb:='{}';
 photo jsonb;
 bit_no int;
begin
 if request_id is null or k is null or k !~ '^[a-z]+:[0-7](:[0-9]{1,2})?$' then raise exception 'Invalid household action'; end if;
 if not h ? 'epoch' then h:=h||jsonb_build_object('epoch',(ms+284400000)/90-ms); end if;
 d:=(ms+(h->>'epoch')::bigint)/960000;
 if op='hello' and not links ? who and (h->'ended'->>who)::bigint is distinct from d then
   record_ids:=jsonb_build_array(who);
 elsif not links ? who then raise exception 'Invalid household action';
 elsif op in ('visit','help','decline') then
   if op<>'visit' and exists(select 1 from jsonb_array_elements(links->who->'memories') e where (e->>'date')::bigint=d and e->>'what' in ('help','decline')) then raise exception 'Invalid household action'; end if;
   record_ids:=jsonb_build_array(who);
 elsif op='create' and not h ? 'id' then
   h:=h||jsonb_build_object('id',request_id,'fund',0);
 elsif op='invite' and h ? 'id' and m is null and num between 0 and 2 and (links->who->>'score')::int>=10 and not h ? 'invite'
   and (select count(*) from jsonb_object_keys(members))<4 then
   h:=h||jsonb_build_object('invite',jsonb_build_object('i',who::int,'relation',num,'at',ms+3000));
 elsif op='cancelinvite' and h#>>'{invite,i}'=who then h:=h-'invite';
 elsif op='join' and h#>>'{invite,i}'=who and ms>=(h#>>'{invite,at}')::bigint then
   members:=members||jsonb_build_object(who,jsonb_build_object('relation',h#>'{invite,relation}','joined',request_id,'mask',0));
   h:=h-'invite';record_ids:=jsonb_build_array(who);
 elsif op='right' and m is not null and num between 0 and 3 then
   members:=jsonb_set(members,array[who,'mask'],to_jsonb((m->>'mask')::int # (1<<num)));
 elsif op='give' and h ? 'id' then
   h:=h||jsonb_build_object('fund',fund+1000,'mine',coalesce((h->>'mine')::int,0)+1000);
 elsif op='share' and m is not null and (m->>'donated')::bigint is distinct from d then
   members:=jsonb_set(members,array[who],m||jsonb_build_object('donated',d));
   h:=h||jsonb_build_object('fund',fund+500,'contributions',coalesce(h->'contributions','{}')||
     jsonb_build_object(who,coalesce((h->'contributions'->>who)::int,0)+500));
 elsif op='task' and m is not null and num between 0 and 3 then
   bit_no:=(array[0,3,1,2])[num+1];
   if (h->'tasks'->(num::text)->>'date')::bigint=d or ((m->>'mask')::int & (1<<bit_no))=0 or (num=1 and fund<500) or (num=2 and not has_vehicle) then raise exception 'Invalid household action'; end if;
   members:=jsonb_set(members,array[who,'chore'],jsonb_build_object('task',num,'until',ms+20000));
   if num=1 then h:=h||jsonb_build_object('fund',fund-500); end if;
   h:=h||jsonb_build_object('tasks',coalesce(h->'tasks','{}')||jsonb_build_object(num::text,jsonb_build_object('date',d,'i',who::int)));
 elsif op='shift' and (b is null or not guests @> jsonb_build_array(who::int) or ms>=slot+40000) then
   h:=h||jsonb_build_object('late',coalesce(h->'late','{}')||jsonb_build_object(who,not coalesce((h->'late'->>who)::boolean,who::int%2=1)));
 elsif op='move' and m is null then
   h:=h||jsonb_build_object('moves',coalesce(h->'moves','{}')||jsonb_build_object(who,(coalesce((h->'moves'->>who)::int,0)+1)%4));
 elsif (op='book' and num between 0 and 5 and (b is null or ms>=slot+40000) and (num<3 or m is not null))
    or (op='later' and guests @> jsonb_build_array(who::int)) then
   if op='book' then
     guests:=jsonb_build_array(who::int);slot:=ms;
     b:=jsonb_build_object('id',request_id,'kind',num,'guests',guests);
   else slot:=greatest(slot,ms)+40000; end if;
   slot:=((slot+14999)/10000)*10000;
   select t into slot from generate_series(slot,slot+950000,10000) t where public.vdo_resident_free(h,guests,t) order by t limit 1;
   if slot is null then raise exception 'Invalid household action'; end if;
   b:=b||jsonb_build_object('at',slot);
 elsif op='add' and (b->>'kind')::int>=3 and ms<slot and m is not null and not guests @> jsonb_build_array(who::int)
   and jsonb_array_length(guests)<3 and public.vdo_resident_free(h,jsonb_build_array(who::int),slot) then
   b:=b||jsonb_build_object('guests',guests||jsonb_build_array(who::int));
 elsif op='cancel' and guests @> jsonb_build_array(who::int) then b:=null;
 elsif op='meet' and guests @> jsonb_build_array(who::int) and ms>=slot and ms<slot+40000 then
   for person_id in select jsonb_array_elements_text(guests) loop
     joined:=joined||jsonb_build_object(person_id,members->person_id->'joined');
   end loop;
   photo:=jsonb_build_object('id',b->'id','kind',b->'kind','at',ms,'guests',guests,'joined',joined,'shared',false,'late',ms>=slot+10000);
   h:=h||jsonb_build_object('album',(jsonb_build_array(photo)||coalesce(h->'album','[]'))-12);
   record_ids:=guests;b:=null;
 elsif op='privacy' and num between 0 and 11 and h->'album'->num is not null then
   h:=jsonb_set(h,array['album',num::text,'shared'],to_jsonb(not (h->'album'->num->>'shared')::boolean));
 elsif op='end' or (op='leave' and m is not null) then
   members:=members-who;
   if h#>>'{invite,i}'=who then h:=h-'invite'; end if;
   if guests @> jsonb_build_array(who::int) then b:=null; end if;
   if op='end' then
     links:=links-who;
     h:=h||jsonb_build_object('ended',coalesce(h->'ended','{}')||jsonb_build_object(who,d));
   else record_ids:=jsonb_build_array(who); end if;
 else raise exception 'Invalid household action'; end if;
 for person_id in select jsonb_array_elements_text(record_ids) loop
   friend:=coalesce(links->person_id,'{"score":0,"memories":[]}');
   if exists(select 1 from jsonb_array_elements(friend->'memories') e where (e->>'date')::bigint=d and e->>'what'=op) then
     if op='meet' then continue; end if;
     raise exception 'Invalid household action';
   end if;
   links:=links||jsonb_build_object(person_id,jsonb_build_object('score',least(100,(friend->>'score')::int+(case when op in ('leave','decline') then 0 else 5 end)),
     'memories',(jsonb_build_array(jsonb_build_object('date',d,'what',op,'at',ms))||(friend->'memories'))-24));
 end loop;
 h:=(h-'plan')||jsonb_build_object('links',links,'members',members);
 if b is not null then h:=h||jsonb_build_object('plan',b); end if;
 return h;
end $$;
revoke all on function public.vdo_household_step from public,anon,authenticated;

do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
begin
 if position('public.vdo_household_step' in src)>0 then return; end if;
 if position('Invalid academy action' in src)=0 or position(marker in src)=0 then raise exception 'Expected 0114'; end if;
 execute replace(src,marker,$sql$
 elsif p_action='household' then
   delta:=case when split_part(k,':',1)='give' then -1000 else 0 end;
   if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
   p.driver_life:=p.driver_life||jsonb_build_object('household',public.vdo_household_step(
     coalesce(p.driver_life->'household','{}'),k,p_id,floor(extract(epoch from clock_timestamp())*1000)::bigint,p.vehicle is not null));
 $sql$||marker);
end $migration$;
select '202612230115_household' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'public.vdo_household_step')>0 as found;
