<script setup>
import {ref,nextTick,onBeforeUnmount} from 'vue'
import {Popup as VanPopup} from 'vant'
import ScratchMask from '../components/ScratchMask.vue'
import PosterCard from '../components/PosterCard.vue'
import {exportPoster} from '../core/exportPoster.js'
const props=defineProps({look:Object,base:String,illustration:String,photo:String,tags:Array})
const emit=defineEmits(['back','restart'])
const phase=ref('covered'),scratch=ref(null),printHost=ref(null),preview=ref(false)
const png=ref(''),busy=ref(false),error=ref('')
let active=true
async function save(){
  if(busy.value)return
  preview.value=true
  if(png.value)return
  busy.value=true;error.value=''
  try{
    await nextTick()
    const blob=await exportPoster(printHost.value.firstElementChild)
    if(active)png.value=URL.createObjectURL(blob)
  }catch{if(active)error.value='图片生成失败，请重试。'}
  finally{if(active)busy.value=false}
}
onBeforeUnmount(()=>{active=false;if(png.value)URL.revokeObjectURL(png.value)})
</script>
<template>
<section class="screen result">
  <div class="result-body"><header class="result-heading"><h1>{{ phase==='final'?'这就是，今天的你。':'揭晓你的青年画像' }}</h1></header>
    <div class="poster-area">
      <PosterCard v-bind="props" :phase="phase" @drawn="phase='final'"/>
      <ScratchMask v-if="phase==='covered'" ref="scratch" @reveal="phase='revealing'"/>
    </div>
  </div>
  <footer class="route-footer">
    <template v-if="phase==='final'"><button class="back restart-action" @click="emit('restart')">再测一次</button><button class="action van-button" @click="save">保存海报</button></template>
    <template v-else><b>盛乐青年刮刮乐</b><button class="direct-reveal" :disabled="phase!=='covered'" @click="scratch?.reveal()">直接揭晓</button></template>
  </footer>
  <Teleport to="body"><div v-if="preview" class="export-host" ref="printHost" aria-hidden="true" inert><PosterCard v-bind="props" print phase="final"/></div></Teleport>
  <VanPopup v-model:show="preview" teleport="body" round closeable class="save-popup" aria-label="海报保存预览">
    <div class="save-content"><h2>保存你的画像</h2>
      <template v-if="png"><img :src="png" alt="可长按保存的完整海报"><p>长按图片保存，或下载 PNG。</p><a :href="png" :download="'盛乐青年-'+look.label+'.png'">下载 PNG</a></template>
      <p v-else-if="busy" role="status">正在生成海报…</p><template v-else-if="error"><p role="alert">{{ error }}</p><button @click="save">重新生成</button></template>
    </div>
  </VanPopup>
</section>
</template>
