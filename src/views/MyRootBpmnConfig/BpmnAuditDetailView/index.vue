<template>
  <div class="bpmnAuthDetailBox">
    <div class="bpmnAuthDetailBox-left" v-if="processDetail">
      <!-- 【报价组】【报价审批】 -->
      <template v-if="matchShowBpmnAuditDetail(BpmnProcessDefinitionKeyEnum.pricingReview)">
        <PricingReview 
          :processDetail="processDetail"
          :processFinish="processFinish"
        />
      </template>

      <!--【合同组】【合同起草/检测委托合同起草审核】-->
      <template
      v-if="
        matchShowBpmnAuditDetail(BpmnProcessDefinitionKeyEnum.contractDrafting) ||
        matchShowBpmnAuditDetail(BpmnProcessDefinitionKeyEnum.contractHistory)
      ">
        <ContractDrafting 
          :processDetail="processDetail"
          :processFinish="processFinish"
        />
      </template>

      <!-- 【合同组】【合同评审】 -->
      <template v-if="matchShowBpmnAuditDetail(BpmnProcessDefinitionKeyEnum.contractReview)">
        <ContractReview 
          :processDetail="processDetail"
          :processFinish="processFinish"
        />
      </template>

      <!-- 【采购组】【采购合同审批】 -->
      <template v-if="matchShowBpmnAuditDetail(BpmnProcessDefinitionKeyEnum.purchaseDrafting)">
        <PurchaseReview 
          :processDetail="processDetail"
          :processFinish="processFinish"
        />
      </template>

      <!-- 【分包组】【分包申请】 -->
      <template v-if="matchShowBpmnAuditDetail(BpmnProcessDefinitionKeyEnum.applyEpiboly)">
        <ApplyEpiboly 
          :processDetail="processDetail"
          :processFinish="processFinish"
        />
      </template>

      <!-- 【分包组】【验收评价】 -->
      <template v-if="matchShowBpmnAuditDetail(BpmnProcessDefinitionKeyEnum.epibolyEvaluation)">
        <EpibolyEvaluation 
          :processDetail="processDetail"
          :processFinish="processFinish"
        />
      </template>

      <!-- 【分包组】【分包意见征求】 -->
      <template v-if="matchShowBpmnAuditDetail(BpmnProcessDefinitionKeyEnum.askForOpinion)">
        <AskForOpinion 
          :processDetail="processDetail"
          :processFinish="processFinish"
        />
      </template>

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
import PurchaseReview from './components/PurchaseReview/index.vue';
import ApplyEpiboly from './components/ApplyEpiboly/index.vue';
import AskForOpinion from './components/AskForOpinion/index.vue';
import EpibolyEvaluation from './components/EpibolyEvaluation/index.vue';
// import EntrustReview from './components/EntrustReview/index.vue';
import { BpmnProcessDefinitionKeyEnum,
  BpmnProcessList
} from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
import * as ProcessInstanceApi from '@/api/bpm/processInstance';
import { NodeType, CandidateStrategy } from '@/components/SimpleProcessDesignerV2/src/consts'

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
  activityNodes: ProcessInstanceApi.ApprovalNodeInfo[]
}>();

const processFinish = ref<boolean>(false);

/**
 * @function
 * @desc 匹配bpmn流程详情展示
 *       匹配机制：基于流程的 todoTask.taskDefinitionKey 进行识别
 */
const matchShowBpmnAuditDetail = (processDefinitionKey: BpmnProcessDefinitionKeyEnum | '') => {
  const includeList = BpmnProcessList[processDefinitionKey]?.['inCludeKeys'] || [];

  if (Array.isArray(includeList) && includeList.length > 0) {
    const lastActivity = props.activityNodes[props.activityNodes.length - 1];
    const isFinish = NodeType.END_EVENT_NODE === lastActivity.nodeType && lastActivity.status !== -1;
    processFinish.value = isFinish;
    
    if (isFinish && props.processDetail.processDefinition.key === processDefinitionKey) {
      /** 如果流程已经走完了 */
      return true;
    }
    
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

