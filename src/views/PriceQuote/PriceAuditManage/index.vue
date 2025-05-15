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
import BpmnAuditListPage from '@/components/BpmnAuditListPage/index.vue';
const processDefinitionKeyList = ref<Array<{
  label: string; value: any
}>>([
  // { label: '报价审批', value: 'pricingReview' },
]);
</script>