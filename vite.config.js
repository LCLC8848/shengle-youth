import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig({
  define:{'process.env.NODE_ENV':'"production"'},base:'./' , plugins:[vue({template:{transformAssetUrls:false}})], publicDir:false,
  build:{outDir:'dist/portrait',emptyOutDir:true,lib:{entry:'src/portrait.js',formats:['es'],fileName:()=>'portrait.js',cssFileName:'portrait'},rollupOptions:{output:{assetFileNames:asset=>asset.name?.endsWith('.css')?'portrait.css':'[name]-[hash][extname]'}}}
})
