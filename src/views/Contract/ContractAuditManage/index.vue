<template>
  <div class="bpmnAuditBox">
    <BpmnAuditListPage 
      :processDefinitionKeyList="processDefinitionKeyList"
      category="contract"
    />
  </div>
</template>
<script lang="ts" setup>
import BpmnAuditListPage from '@/components/BpmnAuditListPage/index.vue';
const processDefinitionKeyList = ref<Array<{
  label: string; value: any
}>>([
  { label: '合同起草', value: 'contractDrafting' },
  { label: '合同评审', value: 'contractReview' },
]);
</script>