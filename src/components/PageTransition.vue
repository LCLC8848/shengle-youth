<script setup>
import {ref,onMounted,onBeforeUnmount,watch} from 'vue'
import {gsap} from 'gsap'
import {motion,reducedMotion} from '../core/motion.js'
const props=defineProps({populate:Function,animate:Boolean})
const emit=defineEmits(['entered'])
const iris=ref(null),content=ref(null)
let tween,dispose
function finish(){
  iris.value.style.clipPath=''
  iris.value.style.transform=''
  content.value.style.transform=''
  emit('entered')
}
onMounted(()=>{
  dispose=props.populate(content.value)
  if(!props.animate || reducedMotion.value){finish();return}
  const outer=iris.value,inner=content.value
  const radius=Math.ceil(Math.hypot(outer.clientWidth,outer.clientHeight)/2)+2
  outer.style.clipPath='circle('+radius+'px at 50% 50%)'
  const state={scale:.002}
  function paint(){
    outer.style.transform='scale('+state.scale+')'
    inner.style.transform='scale('+(1/state.scale)+')'
  }
  paint()
  tween=gsap.to(state,{scale:1,...motion.page,onUpdate:paint,onComplete:finish})
})
watch(reducedMotion,v=>{if(v)tween?.progress(1)})
onBeforeUnmount(()=>{tween?.kill();dispose?.()})
</script>
<template><div ref="iris" class="iris"><div ref="content" class="iris-content"></div></div></template>
