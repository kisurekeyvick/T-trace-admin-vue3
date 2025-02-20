<template>
  <ContentWrap>
    <div class="ScanApparatusProcess-step">
      <el-steps :active="active" finish-status="success">
        <template v-for="step in stepList" :key="step.key">
          <el-step 
            :title="step.title"
            :description="step.description"
          />
        </template>
      </el-steps>
    </div>
  </ContentWrap>
  <ContentWrap>
    <div class="ScanApparatusProcess-content">
      <template v-if="active === 0">
        <ScanForm />
      </template>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import ScanForm from '@/views/Apparatus/ScanApparatusProcess/components/ScanForm/index.vue';
import { stepEnum } from './config';

const active = ref(0);
const stepList = ref<Array<{
  title: string
  description?: string
  key: stepEnum
}>>([
  { title: '仪器扫码', description: '请选择扫码类型(入库/出库)', key: stepEnum.SCANTYPE, },
  { title: '关联任务', description: '请打开小程序，展示对应任务二维码', key: stepEnum.RELATIONTASK, },
  { title: '完成操作', description: '', key: stepEnum.COMPLETE, },
]);


</script>
<style lang="scss" scoped>
  @import './index.scss';
</style>
