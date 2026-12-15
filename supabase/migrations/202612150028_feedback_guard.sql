-- Run after 027. Client writes now require the verified server endpoint.
begin;
revoke all on function public.vdo_feedback(uuid,text,text,text,text) from public,anon,authenticated,service_role;
create index if not exists feedback_time on vdo_private.feedback(created_at);

-- Only administrators can flip the switch in the dashboard.
create table if not exists vdo_private.feedback_control(
  id int primary key check(id=1),
  enabled boolean not null default true
);
alter table vdo_private.feedback_control enable row level security;
revoke all on vdo_private.feedback_control from public,anon,authenticated;
insert into vdo_private.feedback_control(id) values(1) on conflict do nothing;

create or replace function public.vdo_submit_feedback(
 p_owner uuid,p_ticket uuid,p_category text,p_body text,p_build text,p_diagnostics text default null
) returns uuid language plpgsql security definer set search_path='' as $$
declare
 stamp timestamptz:=clock_timestamp();
 since_midnight timestamptz:=date_trunc('day',stamp at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh';
 accepting boolean;
 last_post timestamptz;
 hourly int;
 daily int;
begin
 if (p_owner is not null and p_ticket is not null and p_category in ('bug','idea')
   and char_length(btrim(p_body)) between 5 and 1000
   and p_build ~ '^[A-Za-z0-9._-]{1,48}$' and coalesce(char_length(p_diagnostics),0)<=500) is not true then
   raise exception 'invalid';
 end if;
 if exists(select from vdo_private.feedback where owner=p_owner and ticket=p_ticket) then return p_ticket; end if;
 select max(created_at),count(*) filter(where created_at>stamp-interval '1 hour'),
   count(*) filter(where created_at>=since_midnight)
 into last_post,hourly,daily from vdo_private.feedback
 where owner=p_owner and created_at>=least(since_midnight,stamp-interval '1 hour');
 if daily>=10 then raise exception 'daily'; end if;
 if last_post>stamp-interval '60 seconds' then raise exception 'cooldown'; end if;
 if hourly>=3 then raise exception 'hourly'; end if;
 -- Serialize only this small write path. Never queue behind another report.
 select enabled into accepting from vdo_private.feedback_control where id=1 for update nowait;
 if accepting is not true then raise exception 'paused'; end if;
 if exists(select from vdo_private.feedback where owner=p_owner and ticket=p_ticket) then return p_ticket; end if;
 if exists(select from vdo_private.feedback where owner=p_owner and created_at>stamp-interval '60 seconds') then
   raise exception 'cooldown';
 end if;
 if exists(select from vdo_private.feedback where created_at>=since_midnight offset 499) then raise exception 'full'; end if;
 insert into vdo_private.feedback(owner,ticket,category,body,build,diagnostics,created_at)
 values(p_owner,p_ticket,p_category,btrim(p_body),p_build,p_diagnostics,stamp);
 return p_ticket;
exception when lock_not_available then raise exception 'busy';
end $$;
revoke all on function public.vdo_submit_feedback(uuid,uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.vdo_submit_feedback(uuid,uuid,text,text,text,text) to service_role;

create or replace function vdo_private.expire_feedback() returns void
language sql security definer set search_path='' as $$
 delete from vdo_private.feedback where created_at<now()-interval '90 days';
$$;
revoke all on function vdo_private.expire_feedback() from public,anon,authenticated;
do $$ begin
 if exists(select from pg_extension where extname='pg_cron') then
   perform cron.schedule('vdo-expire-feedback','15 19 * * *','select vdo_private.expire_feedback()');
 else
   raise notice 'Enable Supabase Cron (pg_cron), then rerun 028 to schedule retention.';
 end if;
end $$;
commit;
