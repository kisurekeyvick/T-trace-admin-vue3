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
    /** 检测委托 */
    BpmnProcessGroupEnum.entrust
  ],
  /** 限制流程定义 */
  includeProcessDefinitionKeyList: []
})
</script>