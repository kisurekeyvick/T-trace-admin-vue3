<template>
  <ContentWrap>
    <ScanForm 
      @reset="scanTypeReset"
      @submit="scanTypeComplete"
    />
  </ContentWrap>
  <ContentWrap>
    <template v-if="scanTypeRef === scanTypeEnum.SAMPLEOUT">
      <!-- 采样仪出库 -->
      采样仪出库
    </template>
    <template v-else-if="scanTypeRef === scanTypeEnum.SAMPLEENTER">
      <!-- 采样仪入库 -->
      采样仪入库
    </template>
    <template v-else-if="scanTypeRef === scanTypeEnum.RELATIONTASK">
      <!-- 关联任务 -->
      关联任务
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import ScanForm from '@/views/Apparatus/ScanApparatusProcess/components/ScanForm/index.vue';
import { stepEnum, scanTypeEnum } from './config';

/** 扫码类型 */
const scanTypeRef = ref<scanTypeEnum | ''>('');

/**
 * @function
 * @desc 扫码类型重置
 */
const scanTypeReset = () => {

}

/**
 * @function
 * @desc 完成扫码类型选择
 */
const scanTypeComplete = (formData : any) => {
  const { scanType } = formData;
  scanTypeRef.value = scanType;
}

</script>
<style lang="scss" scoped>
  @import './index.scss';
</style>
