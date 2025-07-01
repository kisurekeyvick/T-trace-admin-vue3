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
    BpmnProcessGroupEnum.contract
  ],
  /** 限制流程定义 */
  includeProcessDefinitionKeyList: [
    /** 分包申请 */
    BpmnProcessDefinitionKeyEnum.applyEpiboly,
    /** 分包意见征求 */
    BpmnProcessDefinitionKeyEnum.askForOpinion,
    /** 分包验收评价 */
    BpmnProcessDefinitionKeyEnum.epibolyEvaluation
  ]
})

// const processOptions = ref<Array<IProcessOption>>([
//   { 
//     label: '合同', 
//     value: BpmnProcessGroupEnum.contract,
//     parentValue: null,
//     type: 'category',
//     children: [
//       // { label: '合同起草', 
//       //   parentValue:  BpmnProcessGroupEnum.contract,
//       //   value: BpmnProcessDefinitionKeyEnum.contractDrafting, type: 'processDefinitionKey', children: [] },
//       // { label: '合同评审', 
//       //   parentValue:  BpmnProcessGroupEnum.contract,
//       //   value: BpmnProcessDefinitionKeyEnum.contractReview, type: 'processDefinitionKey', children: [] },
//     ]
//   },
// ])

// const defaultCategory = ref<any>(BpmnProcessGroupEnum.contract);
</script>