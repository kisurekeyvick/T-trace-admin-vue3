<template>
  <div class="SignaturePad">
    <el-image 
      ref="imageRef"
      :src="signaturePicture"
      style="width: 150px; height: 150px"
      class="imgBox"
      fit="cover"
      :preview-src-list="srcList"
    >
      <template #error>
        <div 
          class="signBox image-slot"
          @click="launchSign"
        >
          点击签名
        </div>
      </template>
    </el-image>

    <el-image-viewer
      v-if="showPreview"
      :url-list="srcList"
      show-progress
      :initial-index="0"
      @close="showPreview = false"
    />

    <template v-if="signaturePicture">
      <div class="hoverImg">
        <p @click="preview">
          <el-icon :size="20"><ZoomIn /></el-icon>
          预览
        </p>
        <el-divider direction="vertical" />
        <p @click="deleteImg">
          <el-icon :size="20"><Delete /></el-icon>
          删除
        </p>
        <el-divider direction="vertical" />
        <p @click="launchSign">
          <el-icon :size="20"><EditPen /></el-icon>
          签名
        </p>
      </div>
    </template>

    <SignDialog ref="signRef" @success="handleSignFinish" />
  </div>
</template>
<script setup lang="ts">
import { EditPen, ZoomIn, Delete } from '@element-plus/icons-vue';
const props = defineProps({
  modelValue: {
    type: String,
    default: () => ''
  },
});

/** emit事件 */
const emit = defineEmits(['change', 'download', 'update:modelValue']);

const signaturePicture = ref<string>('')
const srcList = ref<string[]>([]);

const signRef = ref();
const imageRef = ref();
const showPreview = ref<boolean>(false);

const deleteImg = () => {
  emit('update:modelValue', '')
  signaturePicture.value = '';
  signRef.value.clear();
}

const launchSign = () => {
  signRef.value.open();
};

/** 处理签名完成 */
const handleSignFinish = (url: string) => {
  signaturePicture.value = url;
  emit('update:modelValue', url);
  emit('change', url);
};

const preview = () => {
  showPreview.value = true;
}

watch(() => props.modelValue, (modelValue: string) => {
  if (modelValue) {
    signaturePicture.value = modelValue;
    // 判断是否为完整URL，如果不是则拼接host
    const isFullUrl = /^http?:\/\//.test(modelValue);
    const url = isFullUrl ? modelValue : `${window.location.origin}${modelValue}`;
    srcList.value = [url];
  }
}, { immediate: true })

onMounted(() => {
  console.log('imageRef', imageRef.value)
})
</script>
<script lang="ts">
export default { name: 'SignaturePad' };
</script>
<style scoped>
@import url('./index.scss');
</style>
