import {createServer as vite} from 'vite';

// The batch uses the running game. Individual scripts can still start isolated Vite instances.
export async function createServer(options){
 if(!process.env.USE_GAME_5173)return vite(options);
 const url='http://localhost:5173/';
 return {
  resolvedUrls:{local:[url]},
  async listen(){
   const response=await fetch(url,{method:'HEAD',headers:{connection:'close'}});
   if(!response.ok)throw Error('Vite '+response.status);
   console.log(url);
  },
  async close(){console.log("Chrome closed")}
 };
}
