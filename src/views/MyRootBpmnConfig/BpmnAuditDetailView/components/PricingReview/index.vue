<template>
  <div class="PriceAuditDetailView">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>报价单详情</span>
        </div>
      </template>

      <div class="card-content">
        <PriceCalculator 
          :businessKey="processInstance.businessKey"
        />
      </div>
    </el-card>
  </div>
</template>
<script lang="ts" setup>
import PriceCalculator from '@/views/PriceQuote/PriceCalculator/index.vue';

/** 传递的参数 */
const props = defineProps<{
  /** 流程实例 */
  processInstance: any
}>();

</script>
<script lang="ts">
export default { name: 'PriceAuditDetailView' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
