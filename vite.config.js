import {readFileSync} from 'node:fs';
import {discovery} from './tools/discovery.mjs';
import pkg from './package.json';
// Cache the renderer independently of game assets and vehicle adjustments.
const build=pkg.version+'.'+Date.now().toString(36);
export default {
  define:{__GAME_VERSION__:JSON.stringify(pkg.version),__GAME_BUILD__:JSON.stringify(build)},
  plugins:[discovery,{
    name:'game-version',
    enforce:'post',
    generateBundle(_,bundle){
      const assets=Object.keys(bundle).filter(path=>/^assets\/.+\.(js|css|glb|hdr|ktx2|webp|png|jpe?g|wasm)$/.test(path)).map(path=>'/'+path);
      const worker=readFileSync(new URL('./tools/offline-worker.js',import.meta.url),'utf8');
      this.emitFile({type:'asset',fileName:'sw.js',source:
        'const build='+JSON.stringify(build)+',assets='+JSON.stringify(assets)+';\n'+worker});
      this.emitFile({type:'asset',fileName:'version.json',source:JSON.stringify({build})});
    }
  }],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Allow the browser to reuse the account SDK across gameplay releases.
          if (id.includes('/node_modules/@supabase/')) return 'supabase';
          if (id.includes('/node_modules/three/build/three.core.js')) return 'three-core';
          if (id.includes('/node_modules/three/build/three.module.js')) return 'three-renderer';
        }
      }
    }
  }
};
