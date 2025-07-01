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
    /** 采购 */
    BpmnProcessGroupEnum.purchase
  ],
  /** 限制流程定义 */
  includeProcessDefinitionKeyList: [
    /** 采购评审 */
    BpmnProcessGroupEnum.purchase
  ]
})

// const processOptions = ref<Array<IProcessOption>>([
//   {
//     label: '采购', 
//     value: BpmnProcessGroupEnum.purchase,
//     parentValue: null,
//     type: 'category',
//     children: [
//       { label: '采购评审', 
//         parentValue:  BpmnProcessGroupEnum.purchase,
//         value: BpmnProcessDefinitionKeyEnum.purchaseDrafting, type: 'processDefinitionKey', children: [] },
//     ]
//   }
// ])

const defaultCategory = ref<any>(BpmnProcessGroupEnum.purchase);
</script>