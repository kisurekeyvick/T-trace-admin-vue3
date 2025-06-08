<template>
  <div class="bpmnAuditBox">
    <BpmnAuditListPage 
      :processOptions="processOptions"
      :defaultCategory="defaultCategory"
      :showAdvancedFilter="false"
    />
  </div>
</template>
<script lang="ts" setup>
import BpmnAuditListPage from '@/views/MyRootBpmnConfig/BpmnAuditListPage/index.vue';
import { BpmnProcessDefinitionKeyEnum, BpmnProcessGroupEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
import type { IProcessOption } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';

const processOptions = ref<Array<IProcessOption>>([
  // { 
  //   label: '合同', 
  //   value: BpmnProcessGroupEnum.contract,
  //   parentValue: null,
  //   type: 'category',
  //   children: [
  //     { label: '合同起草', 
  //       parentValue:  BpmnProcessGroupEnum.contract,
  //       value: BpmnProcessDefinitionKeyEnum.contractDrafting, type: 'processDefinitionKey', children: [] },
  //     { label: '合同评审', 
  //       parentValue:  BpmnProcessGroupEnum.contract,
  //       value: BpmnProcessDefinitionKeyEnum.contractReview, type: 'processDefinitionKey', children: [] },
  //   ]
  // },
  {
    label: '采购', 
    value: BpmnProcessGroupEnum.purchase,
    parentValue: null,
    type: 'category',
    children: [
      { label: '采购评审', 
        parentValue:  BpmnProcessGroupEnum.purchase,
        value: BpmnProcessDefinitionKeyEnum.purchaseDrafting, type: 'processDefinitionKey', children: [] },
    ]
  }
])

const defaultCategory = ref<any>(BpmnProcessGroupEnum.purchase);
</script>