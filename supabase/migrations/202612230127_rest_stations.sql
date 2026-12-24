-- Append intercity sites without changing city pump IDs or the price checks.
begin;
do $migration$
declare
  src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
  anchor text:='tier:=split_part(k,'':'',1)::int;';
  patch text:=$body$
       -- intercity pumps 127
       if tier between 23 and 50 then
         station:='[[-802.212,1445.848],
          [-744.781,4584.952],
          [-54.385,8133.159],
          [4059.465,11153.555],
          [8128.875,12961.794],
          [9874.685,14060.471],
          [12057.921,17186.391],
          [12186.494,22414.152],
          [6781.631,26616.579],
          [2333.105,28691.418],
          [350.414,29721.326],
          [-2505.482,30246.291],
          [-4524.058,32111.835],
          [3767.948,696.817],
          [-5975.55,-4381.758],
          [1504.44,2006.817],
          [-3961.058,-1018.409],
          [-9167.754,-1303.36],
          [-10147.634,-2171.659],
          [-4806.731,-1921.821],
          [-1792.734,-2680.423],
          [-8528.122,-2417.323],
          [-2326.335,29459.039],
          [-3879.525,29527.065],
          [-2981.503,32089.385],
          [9592.999,18716.392],
          [9608.504,24049.011],
          [5971.972,25548.134]]'::jsonb->(tier-23);
       else
$body$;
  closing text:='::jsonb->tier;';
begin
  if position('intercity pumps 127' in src)>0 then return; end if;
  if position('fuel litres 065' in src)=0 or
     array_length(string_to_array(src,anchor),1)<>2 or
     array_length(string_to_array(src,closing),1)<>2 then
    raise exception 'Unexpected fuel routine. Check migrations 0031 and 0065.';
  end if;
  src:=replace(src,anchor,anchor||patch);
  execute replace(src,closing,closing||' end if;');
end $migration$;
commit;
