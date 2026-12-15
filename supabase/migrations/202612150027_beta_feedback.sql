-- Phase 9.9. Apply after 026. Reports are accessible to administrators only.
begin;
create table if not exists vdo_private.feedback (
  owner uuid not null references auth.users(id) on delete cascade,
  ticket uuid not null,
  category text not null check(category in ('bug','idea')),
  body text not null check(char_length(body) between 5 and 1500),
  build text not null check(build ~ '^[A-Za-z0-9._-]{1,48}$'),
  diagnostics text check(char_length(diagnostics)<=500),
  created_at timestamptz not null default clock_timestamp(),
  primary key(owner,ticket)
);
create index if not exists feedback_owner_time on vdo_private.feedback(owner,created_at);
alter table vdo_private.feedback enable row level security;
revoke all on vdo_private.feedback from public,anon,authenticated;

create or replace function public.vdo_feedback(p_ticket uuid,p_category text,p_body text,p_build text,p_diagnostics text default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
  if u is null then raise exception 'Login required'; end if;
  perform pg_advisory_xact_lock(hashtextextended('feedback/'||u::text,0));
  if exists(select from vdo_private.feedback where owner=u and ticket=p_ticket) then
    return p_ticket;
  end if;
  if (select count(*) from vdo_private.feedback where owner=u and created_at>clock_timestamp()-interval '1 hour')>=5 then
    raise exception 'Feedback limit';
  end if;
  insert into vdo_private.feedback(owner,ticket,category,body,build,diagnostics)
    values(u,p_ticket,p_category,btrim(p_body),p_build,p_diagnostics);
  return p_ticket;
end $$;
revoke all on function public.vdo_feedback(uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.vdo_feedback(uuid,text,text,text,text) to authenticated;
commit;
