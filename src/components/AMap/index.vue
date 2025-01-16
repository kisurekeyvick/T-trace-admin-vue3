<template>
  <div class="AMapSelect"
    :class="[canSearch ? 'search' : 'default']"
    :style="{
      width: width || '100vw',
      height: height || '100vh'
    }"
  >
    <div class="selector" v-if="canSearch">

    </div>
    <div 
      class="map-tool" 
      v-if="canTool"
    >
      <div class="map-tool_item">
        <span class="latitude">经度：{{ curMousePosition?.lat || '-' }}</span>
        <el-divider direction="vertical" />
        <span class="longitude">纬度：{{ curMousePosition?.lat || '-' }}</span>
        <el-divider direction="vertical" />
        <span class="btn" :class="[curMousePosition ? '' : 'disable']" @click="handleMapMark">标记位置</span>
      </div>
    </div>
    <div id="AMapControl"></div> 
  </div>
</template>
<script lang="ts" setup>
import { ElMessage } from 'element-plus';
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { AMapService } from './utils';

// 定义属性
const props = defineProps<{
  width: string
  height: string
  canSearch: boolean
  canTool: boolean
}>();

const aMapService = ref<AMapService | null>(null);

/** 当前鼠标坐标信息 */
const curMousePosition = ref<{ lng: number; lat: number } | null>(null);

/**
 * @function
 * @desc 地图点击
 */
const handleMapClick = (event) => {
  const { lnglat } = event;
  const { lat, lng } = lnglat;
  // const position = [lng, lat] as [number, number];
  curMousePosition.value = {
    lng, lat
  };
  // aMapService.value?.addMarker({ position });
}

/**
 * @function
 * @desc 地图标记
 */
const handleMapMark = () => {
  if (!curMousePosition.value) {
    return;
  }

  const { lng, lat } = curMousePosition.value!;
  aMapService.value?.addMarker({ 
    position: [lng, lat]
  });
}

onMounted(() => {
  aMapService.value = new AMapService({
    mapId: 'AMapControl',
    listener: {
      onClick: handleMapClick
    }
  });


  console.log('aMapService.value', aMapService.value)
})
</script>
<script lang="ts">
export default { name: 'AMapSelect' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>