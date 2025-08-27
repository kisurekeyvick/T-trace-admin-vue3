<template>
  <ContentWrap>
    <div class="SampleOrderFormPage">
      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="采样单" name="baseDetail">
          <SampleForm 
            :templateList="templateList"
          />
        </el-tab-pane>
        <el-tab-pane label="仪器使用记录" name="useRecord">
          <DevelopingResult />
        </el-tab-pane>
        <el-tab-pane label="仪器校准记录" name="calibrationRecord">
          <DevelopingResult />
        </el-tab-pane>
      </el-tabs>

      <div class="SampleOrderFormPage-operation">
        <el-tag class="elTagOperation" size="small" type="danger" @click="handleTempAction('deleteAll')">释放</el-tag>
      </div>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import DevelopingResult from '@/components/DevelopingResult/index.vue';
import * as apis from '@/api/sample/order/index';
// import { generateUUID } from '@/utils';
import SampleForm from './components/SampleForm/index.vue';
// import { getMockTempInfo } from './config';
import type { ITemplateDataItem } from './config';
import { pick } from 'lodash-es';

const message = useMessage();
const router = useRouter();

const activeTab = ref<string>('baseDetail');

/** 采样单详情数据集合 */
const sampleOrderDetail = ref(null);

/** 模版数据 */
const templateList = ref<ITemplateDataItem[]>([]);

/**
 * @function
 * @desc 模版操作
 */
const handleTempAction = (action: 'deleteAll') => {

}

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
      templateList.value = (samplingTemplateData || []).map(item => {
        return {
          ...pick(item, [
            'id', 'samplingOrderId', 'templateId', 'templateName'
          ])
        };
      });
      console.log('templateList', templateList.value)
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