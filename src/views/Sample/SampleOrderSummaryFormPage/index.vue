<template>
  <ContentWrap>
    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="采样单" name="baseDetail">
        <SampleForm 
          :templateData="templateData"
        />
      </el-tab-pane>
      <el-tab-pane label="仪器使用记录" name="useRecord">
        <DevelopingResult />
      </el-tab-pane>
      <el-tab-pane label="仪器校准记录" name="calibrationRecord">
        <DevelopingResult />
      </el-tab-pane>
    </el-tabs>
  </ContentWrap>
</template>
<script lang="ts" setup>
import DevelopingResult from '@/components/DevelopingResult/index.vue';
import * as apis from '@/api/sample/order/index';
import { generateUUID } from '@/utils';
import SampleForm from './components/SampleForm/index.vue';
import { getMockTempInfo } from './config';
import type { ITemplateDataItem } from './config';

const message = useMessage();
const router = useRouter();

const loading = ref(true);
const activeTab = ref<string>('baseDetail');

/** 采样单详情数据集合 */
const sampleOrderDetail = ref(null);

/** 模版数据 */
const templateData = ref<ITemplateDataItem[]>([]);

/**
 * @function
 * @desc 加载详情
 */
const loadDetail = () => {
  const { query } = router.currentRoute.value;
  const { orderId } = query;
  apis.getSampleOrderDetail({
    id: orderId
  }).then(res => {
    if (res) {
      sampleOrderDetail.value = res;
      const { samplingTemplateData } = res;
      templateData.value = (samplingTemplateData || []).map(item => {
        const { samplingData, samplingOrderData, templateMetaInfo } = item;
        return {
          uuid: generateUUID(),
          templateMetaInfo: templateMetaInfo || getMockTempInfo(),
          items: samplingData,
          common: samplingOrderData
        };
      });
    }
  });
}

onMounted(() => {
  loadDetail();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>