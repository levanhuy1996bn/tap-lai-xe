import {supabase} from './account.jsx';
export function worldClient(owner){
 if(!owner||!supabase)return null;
 return {owner,request:params=>supabase.rpc('vdo_world',params).abortSignal(AbortSignal.timeout(8000))};
}
