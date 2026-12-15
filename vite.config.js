// Cache the renderer independently of game assets and vehicle adjustments.
const build='9.9.1.'+Date.now().toString(36);
export default {
  define:{__BETA_BUILD__:JSON.stringify(build)},
  plugins:[{
    name:'beta-version',
    generateBundle(){
      this.emitFile({type:'asset',fileName:'version.json',source:JSON.stringify({build})});
    }
  }],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/build/three.core.js')) return 'three-core';
          if (id.includes('/node_modules/three/build/three.module.js')) return 'three-renderer';
        }
      }
    }
  }
};
