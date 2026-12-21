-- Apply after 070. Keep the booth coordinates and ledger of the original RPC.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 original text;
begin
 if position('pass-' in src)>0 and position('Invalid winter ticket' in src)>0 then return; end if;
 original:=substring(src from 'elsif p_action=''winter_ticket'' then.*?delta:=-5000;');
 if original is null or position('k=booth.id' in original)=0 then raise exception 'Expected migration 070'; end if;
 execute replace(src,original,replace(replace(replace(original,
   'if p.balance<5000','delta:=case when left(k,5)=''pass-'' then -300000 else -10000 end;
     if p.balance < -delta'),
   'k=booth.id','k in (booth.id,''pass-''||booth.id)'),
   'delta:=-5000;',''));
end $migration$;
