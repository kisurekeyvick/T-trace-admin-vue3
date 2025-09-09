<template>
  <div class="SampleOrderFormPage">
    <div class="content">
      <ContentWrap>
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

        <div class="SampleOrderFormPage-operation" v-if="activeTab === 'baseDetail'">
          <el-tag class="elTagOperation" size="small" type="danger" @click="handleTempAction('deleteAll')">释放</el-tag>
        </div>

        <template v-if="releaseDialogProps.show">
            <ReleaseDialog 
                title="释放采样单"
                :params="releaseDialogProps.params"
                :action="releaseDialogProps.action"
                @close="handleReleaseAction('close')"
                @complete="handleReleaseAction('complete')"
            />
        </template>
      </ContentWrap>
    </div>

    <div class="footer">
      <el-button class="big-btn" @click="handleCancel">返回</el-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
import DevelopingResult from '@/components/DevelopingResult/index.vue';
import * as apis from '@/api/sample/order/index';
// import { generateUUID } from '@/utils';
import SampleForm from './components/SampleForm/index.vue';
import ReleaseDialog from './components/ReleaseDialog/index.vue';
// import { getMockTempInfo } from './config';
import type { ITemplateDataItem } from './config';
import { pick } from 'lodash-es';

const message = useMessage();
const router = useRouter();

const { query } = router.currentRoute.value;

const activeTab = ref<string>('baseDetail');

/** 采样单详情数据集合 */
const sampleOrderDetail = ref(null);

/** 模版数据 */
const templateList = ref<ITemplateDataItem[]>([]);

/** 释放弹窗 */
const releaseDialogProps = ref<{
    show: boolean
    params: any
    action: string
}>({ show: false, params: {}, action: '' })

/**
 * @function
 * @desc 模版操作
 */
const handleTempAction = (action: 'deleteAll') => {
  const { orderId } = query;
  releaseDialogProps.value = {
    show: true,
    params: { id: orderId },
    action: 'deleteAll'
  };
}

/**
 * @function
 * @desc 释放操作
 */
const handleReleaseAction = (action: 'close' | 'complete', record?: any) => {
  if (action === 'close') {
    releaseDialogProps.value.show = false;
  } else if (action === 'complete') {
    releaseDialogProps.value.show = false;
    history.go(-1);
  }
}

/**
 * @function
 * @desc 加载详情
 */
const loadDetail = () => {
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

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  history.go(-1);
}

onMounted(() => {
  loadDetail();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>