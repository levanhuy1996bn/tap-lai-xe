-- One claim per physical leg. Both legs of a through ticket share one transaction.
create table if not exists public.vdo_rail_claims(
 owner uuid not null references public.vdo_profiles(owner) on delete cascade,
 slot bigint not null, direction int not null, leg int not null,
 coach int not null, seat int not null, expires bigint not null,
 primary key(slot,direction,leg,coach,seat));
alter table public.vdo_rail_claims enable row level security;
revoke all on public.vdo_rail_claims from public,anon,authenticated;
create index if not exists rail_owner110 on public.vdo_rail_claims(owner);
create index if not exists rail_expiry110 on public.vdo_rail_claims(expires);
create or replace function public.vdo_rail_taken(p_slot bigint,p_from int,p_to int,p_coach int)
returns int[] language sql stable security definer set search_path='' as $$
 select coalesce(array_agg(distinct seat),'{}'::int[]) from public.vdo_rail_claims
 where slot=p_slot and direction=sign(p_to-p_from) and coach=p_coach
 and leg>=least(p_from,p_to) and leg<greatest(p_from,p_to)
 and expires>extract(epoch from now())*1000 and owner<>auth.uid()
$$;
revoke all on function public.vdo_rail_taken from public,anon;
grant execute on function public.vdo_rail_taken to authenticated;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
begin
 if position('Invalid rail ticket' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Expected winter tickets'; end if;
 src:=replace(src,$q$'Bắc Thành Center','Dừng theo yêu cầu'$q$,$q$'Bắc Thành Center','Ga Bắc Thành','Dừng theo yêu cầu'$q$);
 execute replace(src,marker,$sql$
 elsif p_action in ('rail_hold','rail_cancel','rail_change','rail_pay') then
   declare
     old110 jsonb:=p.driver_life->'rail';
     rec110 jsonb;
     ts110 bigint:=floor(extract(epoch from clock_timestamp())*1000);
     f110 int; t110 int; c110 int; s110 int; slot110 bigint; depart110 bigint; fare110 int;
   begin
     if coalesce((old110->>'until')::bigint,(old110->>'slot')::bigint+(case when old110->>'to'='1' then 48000 else 104000 end),0)<=ts110 then old110:=null; end if;
     if k is null or p_id is null then raise exception 'Invalid rail ticket'; end if;
     delta:=0;
     if p_action in ('rail_hold','rail_change') then
       if k !~ '^[012]:[012]:[12]:([1-9]|1[0-2]):[0-9]{13}$' then raise exception 'Invalid rail ticket'; end if;
       f110:=split_part(k,':',1)::int; t110:=split_part(k,':',2)::int;
       c110:=split_part(k,':',3)::int; s110:=split_part(k,':',4)::int;
       slot110:=split_part(k,':',5)::bigint;
       depart110:=slot110+(case when f110=1 then 52000 else 0 end);
       if f110=t110 or (c110=2 and s110>8) or slot110%160000<>0 or depart110<=ts110+15000 or depart110>ts110+86400000 then
         raise exception 'Invalid rail ticket';
       end if;
       fare110:=abs(f110-t110)*(case when c110=1 then 3000 else 5000 end);
       rec110:=jsonb_build_object('from',f110,'to',t110,'coach',c110,'seat',s110,'slot',slot110,
          'depart',depart110,'id',p_id,'fare',fare110,'paid',p_action='rail_change');
       if p_action='rail_hold' then
         if old110 is not null then raise exception 'Invalid rail ticket'; end if;
         rec110:=rec110||jsonb_build_object('until',least(ts110+60000,depart110-15000));
       else
         if (old110->>'paid'='true' and (old110->>'depart')::bigint>ts110+15000 and
             old110->'from'=rec110->'from' and old110->'to'=rec110->'to' and old110-'id'<>rec110-'id') is not true then
           raise exception 'Invalid rail ticket';
         end if;
         delta:=(old110->>'fare')::int-fare110;
       end if;
     else
       if old110 is null or old110->>'id' is distinct from k or (old110->>'depart')::bigint<=ts110+15000 then
         raise exception 'Invalid rail ticket';
       end if;
       if p_action='rail_pay' then
         if old110->>'paid'<>'false' then raise exception 'Invalid rail ticket'; end if;
         delta:=-(old110->>'fare')::int;
         rec110:=(old110-'until')||'{"paid":true}'::jsonb;
       elsif old110->>'paid'='true' then delta:=(old110->>'fare')::int; end if;
     end if;
     if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
     delete from public.vdo_rail_claims where owner=auth.uid() or expires<=ts110;
     p.driver_life:=p.driver_life-'rail';
     if rec110 is not null then
       f110:=(rec110->>'from')::int; t110:=(rec110->>'to')::int;
       insert into public.vdo_rail_claims
       select auth.uid(),(rec110->>'slot')::bigint,sign(t110-f110)::int,n,
         (rec110->>'coach')::int,(rec110->>'seat')::int,
         coalesce((rec110->>'until')::bigint,(rec110->>'slot')::bigint+104000)
       from generate_series(least(f110,t110),greatest(f110,t110)-1) n;
       p.driver_life:=p.driver_life||jsonb_build_object('rail',rec110);
     end if;
   end;
 $sql$||marker);
end $migration$;
select '202612230110_rail_tickets' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid rail ticket')>0 as found;
