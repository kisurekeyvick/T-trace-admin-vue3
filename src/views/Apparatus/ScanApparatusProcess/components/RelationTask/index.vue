<template>
  <div class="RelationTask">
    <div class="RelationTask-list">
        <el-table 
          v-loading="loading"
          :data="relationApparatusList"
          :width="1400"
        >
          <el-table-column align="left" fixed width="150" label="仪器名称" prop="name" />
          <el-table-column align="left" min-width="300" label="仪器型号" prop="modelNumber" />
          <el-table-column align="left" min-width="150" label="仪器管理号" prop="manageCode" />
          <el-table-column align="left" min-width="300" label="备注" prop="remark" />
        </el-table>
    </div>
    <div class="RelationTask-btnList">
      <el-button type="primary" plain @click="getRelationSampleApparatus">获取关联采样仪器</el-button>
      <el-button type="primary" @click="handleComplete">完成</el-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
import * as sampleApis from '@/api/apparatus/sampler/index';
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';

/** 关联仪器列表 */
const loading = ref(false); 
const relationApparatusList = ref<any[]>([]);

/** emit事件 */
const emit = defineEmits(['reset', 'complete']);

/**
 * @function
 * @desc 获取关联采样仪器
 */
const getRelationSampleApparatus = async () => {
  const payload = {
    pageNo: 1,
    pageSize: 10,
    largeCategory: 1
  };
  loading.value = true;
  const { list: dataList } = await sampleApis.getSamplerList(payload).finally(() => {
    loading.value = false;
  });
  relationApparatusList.value = dataList;
}

/**
 * @function
 * @desc 完成
 */
const handleComplete = () => {
  emit('complete')
}

onMounted(() => {
  getRelationSampleApparatus();
})
</script>
<script lang="ts">
export default { name: 'RelationTask' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>