// Cache the renderer independently of game assets and vehicle adjustments.
export default {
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
