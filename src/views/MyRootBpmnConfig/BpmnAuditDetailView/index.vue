<template>
  <div class="bpmnAuthDetailBox">
    <div class="bpmnAuthDetailBox-left" v-if="processDetail">
      <!-- 【报价单审核】 -->
      <template v-if="matchShowBpmnAuditDetail(BpmnProcessDefinitionKeyEnum.pricingReview)">
        <PricingReview 
          :processDetail="processDetail"
        />
      </template>

      <!-- 【检测委托合同起草审核】 -->
      <template v-if="matchShowBpmnAuditDetail(BpmnProcessDefinitionKeyEnum.contractDrafting)">
        <ContractDrafting 
          :processDetail="processDetail"
        />
      </template>

      <!-- 【合同评审】 -->
      <template v-if="matchShowBpmnAuditDetail(BpmnProcessDefinitionKeyEnum.contractReview)">
        <ContractReview 
          :processDetail="processDetail"
        />
      </template>

      <!-- 采购合同审核 -->
      <!-- <template v-if="">
        <PurchaseAuditDetailView 
          :processDetail="processDetail"
        />
      </template> -->

      <!-- 委托单审核 -->
      <!-- <template v-if="">
        <EntrustReview 
          :processDetail="processDetail"
        />
      </template> -->
    </div>

    <div class="bpmnAuthDetailBox-right">
      <slot></slot>
    </div>
  </div>
</template>
<script lang="ts" setup>
import ContractDrafting from './components/ContractDrafting/index.vue';
import ContractReview from './components/ContractReview/index.vue';
import PricingReview from './components/PricingReview/index.vue';
// import EntrustReview from './components/EntrustReview/index.vue';
import { BpmnProcessDefinitionKeyEnum,
  BpmnProcessList
} from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';

/** 传递的参数 */
const props = defineProps<{
  queryInfo: {
    id: string
    taskId: string
    processDefinitionKey: BpmnProcessDefinitionKeyEnum | ''
  }
  /** 流程实例 */
  processDetail: any
  skpiUrl?: string
}>();

/**
 * @function
 * @desc 匹配bpmn流程详情展示
 *       匹配机制：基于流程的 todoTask.taskDefinitionKey 进行识别
 */
const matchShowBpmnAuditDetail = (processDefinitionKey: BpmnProcessDefinitionKeyEnum | '') => {
  const includeList = BpmnProcessList[processDefinitionKey]?.['inCludeKeys'] || [];
  if (Array.isArray(includeList) && includeList.length > 0) {
    const { taskDefinitionKey } = props?.processDetail?.todoTask || { taskDefinitionKey: '' };
    return includeList.includes(taskDefinitionKey);
  }

  return false;
}
</script>
<script lang="ts">
export default { name: 'BpmnAuditDetailView' };
</script> 
<style lang="scss" scoped>
  @import url('./index.scss');
</style>

