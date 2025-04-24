<template>
  <div class="bpmnAuditBox">
    <BpmnAuditListPage 
      processDefinitionKey="contract-audit"
    />
  </div>
</template>
<script lang="ts" setup>
import BpmnAuditListPage from '@/components/BpmnAuditListPage/index.vue';
</script>