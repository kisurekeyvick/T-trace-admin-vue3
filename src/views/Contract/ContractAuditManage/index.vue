<template>
  <div class="bpmnAuditBox">
    <BpmnAuditListPage 
      :processDefinitionKeyList="processDefinitionKeyList"
      category="contract"
    />
  </div>
</template>
<script lang="ts" setup>
import BpmnAuditListPage from '@/views/MyRootBpmnConfig/BpmnAuditListPage/index.vue';
import { BpmnProcessDefinitionKeyEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';

const processDefinitionKeyList = ref<Array<{
  label: string; value: any
}>>([
  { label: '合同起草', value: BpmnProcessDefinitionKeyEnum.contractDrafting },
  { label: '合同评审', value: BpmnProcessDefinitionKeyEnum.contractReview },
  { label: '采购合同起草', value: BpmnProcessDefinitionKeyEnum.purchaseDrafting },
]);
</script>