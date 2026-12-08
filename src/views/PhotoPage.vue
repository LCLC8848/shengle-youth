<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { Switch as VanSwitch, Uploader as VanUploader } from 'vant'
import { maxPhotoBytes, preparePhoto } from '../core/photo.js'
const props = defineProps({initialPhoto:String, initialEnabled:Boolean})
const emit=defineEmits(['photo','back','next'])
const enabled=ref(props.initialEnabled), photo=ref(props.initialPhoto)
function update(value, src){
  enabled.value=value; photo.value=src; emit('photo',value,src)
}
const reading = ref(false), error = ref('')
let version = 0
function interrupt() { version++; reading.value = false }

onBeforeUnmount(interrupt)
function toggle(value) {
  interrupt(); error.value = ''
  update(value, '')
}
async function onRead(entry) {
  const id = ++version
  reading.value = true; error.value = ''
  try {
    const photo = await preparePhoto(entry.file)
    if (id === version && enabled.value) update(true, photo)
  } catch (e) {
    if (id === version) error.value = e.message
  } finally { if (id === version) reading.value = false }
}
</script>
<template>
  <section class="screen photo">
    <div class="quiz-scroll">
      <img class="status-brand" :src="'./assets/status/brand.png'" alt="盛乐青年">
      <div class="question"><h1><img class="step-title" :src="'./assets/reveal/photo.png'" alt="此时此刻的你……"></h1></div>
      <div class="photo-card">
        <div class="photo-diamonds" aria-hidden="true"><i data-photo-diamond/><i data-photo-diamond/><i data-photo-diamond/></div>
        <div class="avatar">
          <img v-if="enabled && photo" :src="photo" alt="海报头像预览">
          <img v-else :src="'./assets/reveal/avatar.png'" alt="默认插画头像" class="illustration-avatar">
        </div>
        <div class="photo-controls">
          <label id="photo-label">使用我的照片</label>
          <VanSwitch :model-value="enabled" size="27px" active-color="#306e46"
            aria-labelledby="photo-label" @update:model-value="toggle" />
        </div>
        <template v-if="enabled">
          <VanUploader accept="image/jpeg,image/png,image/webp" result-type="file"
            :after-read="onRead" :max-size="maxPhotoBytes" :preview-image="false"
            @oversize="error = '请选择 10 MB 以内的照片。'">
            <span class="upload-label">{{ reading ? '正在读取照片…' : photo ? '重新选照片' : '从相册选照片' }}</span>
          </VanUploader>
          <p class="photo-note">JPG、PNG、WebP · 最大 10 MB<br>照片只在本机处理，居中裁成方形。</p>
        </template>
        <p v-else class="photo-note">当前使用插画</p>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
      </div>
    </div>
    <footer class="route-footer"><button class="back" @click="emit('back')">上一步</button>
      <button class="action van-button" :disabled="reading || (enabled && !photo)" @click="emit('next')">拼出我的海报</button>
    </footer>
  </section>
</template>

