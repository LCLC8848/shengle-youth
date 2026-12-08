import {createApp} from 'vue'
import PhotoPage from './views/PhotoPage.vue'
import ResultPage from './views/ResultPage.vue'
import 'vant/es/switch/style'
import 'vant/es/uploader/style'
import 'vant/es/popup/style'
export function mountPortrait(root,step,props){
  const app=createApp(step===4?PhotoPage:ResultPage,props)
  app.mount(root)
  return ()=>app.unmount()
}

import PageTransition from './components/PageTransition.vue'
import {gsap} from 'gsap'
import {motion,reducedMotion} from './core/motion.js'

export function pageNavigator(device){
  let current,leaving
  function remove(panel){if(panel){panel.app.unmount();panel.host.remove()}}
  return populate=>{
    remove(leaving)
    leaving=current
    if(leaving){leaving.host.inert=true;leaving.host.setAttribute('aria-hidden','true')}
    const host=document.createElement('div')
    host.className='route-panel'
    device.append(host)
    const app=createApp(PageTransition,{populate,animate:!!leaving,onEntered(){
      if(current?.host===host){remove(leaving);leaving=null}
    }})
    current={host,app}
    app.mount(host)
  }
}
export function choiceMotion(root){
  const group=root.querySelector('.choice-group')
  const shells=[...group.querySelectorAll('.choice-shell')]
  const buttons=shells.map(el=>el.querySelector('button'))
  const input=root.querySelector('.custom-attitude')
  const targets=input?[...buttons,input]:buttons
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
    gsap.from(shells,{y:22,opacity:0,...motion.entry})
    shells.forEach(shell=>{
      const el=shell.querySelector('.choice-float')
      const edge=Math.random()<.5?-6:6
      gsap.timeline({delay:Math.random()*.85})
        .to(el,{y:edge,duration:.8,ease:motion.idle.ease})
        .to(el,{y:-edge,...motion.idle,repeat:-1,yoyo:true})
    })
  })
  function select(active,pop){
    targets.forEach(el=>{
      gsap.to(el,{opacity:(active && el!==active) ? .35 : 1,...motion.dim,duration:reducedMotion.value?0:motion.dim.duration,overwrite:'auto'})
    })
    if(pop && active && !reducedMotion.value){
      gsap.killTweensOf(active,'scale')
      gsap.fromTo(active,{scale:1},{scale:1.15,...motion.popUp,onComplete:()=>gsap.to(active,{scale:1,...motion.popDown})})
    }
  }
  return {select,dispose(){media.revert();gsap.killTweensOf(targets)}}
}
