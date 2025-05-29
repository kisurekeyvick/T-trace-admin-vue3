<template>
  <div class="bpmnAuditBox">
    <BpmnAuditListPage 
      :processDefinitionKeyList="processDefinitionKeyList"
      category="business"
      :showAdvancedFilter="false"
    />
  </div>
</template>
<script lang="ts" setup>
import BpmnAuditListPage from '@/views/MyRootBpmnConfig/BpmnAuditListPage/index.vue';
import { BpmnProcessDefinitionKeyEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';

const processDefinitionKeyList = ref<Array<{
  label: string; value: any
}>>([
  // { label: '报价审批', value: BpmnProcessDefinitionKeyEnum.pricingReview },
]);
</script>