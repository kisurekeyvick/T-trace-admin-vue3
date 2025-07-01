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
    BpmnProcessGroupEnum.business
  ],
  /** 限制流程定义 */
  includeProcessDefinitionKeyList: []
})
</script>