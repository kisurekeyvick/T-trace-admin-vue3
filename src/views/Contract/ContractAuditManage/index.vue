<template>
  <div class="bpmnAuditBox">
    <BpmnAuditListPage 
      :filterObject="filterObject"
    />
  </div>
</template>
<script lang="ts" setup>
import BpmnAuditListPage from '@/views/MyRootBpmnConfig/BpmnAuditListPage/index.vue';
import { BpmnProcessDefinitionKeyEnum, BpmnProcessGroupEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
import type { IProcessOption } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';

const filterObject = ref<any>({
  /** 所属流程分类 */
  includeCategory: [
    /** 合同 */
    BpmnProcessGroupEnum.contract,
    BpmnProcessGroupEnum.purchase
  ],
  /** 限制流程定义 */
  excludeProcessDefinitionKeyList: [
    /** 分包申请 */
    BpmnProcessDefinitionKeyEnum.applyEpiboly,
    /** 分包意见征求 */
    BpmnProcessDefinitionKeyEnum.askForOpinion,
    /** 分包验收评价 */
    BpmnProcessDefinitionKeyEnum.epibolyEvaluation
  ]
})

const defaultCategory = ref<any>(BpmnProcessGroupEnum.contract);
</script>