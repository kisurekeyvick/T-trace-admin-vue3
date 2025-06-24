<template>
  <div class="AuditDetailView">
    <el-card class="elCard">
      <template #header>
        <div class="card-header">
          <span>验收评价详情</span>
        </div>
      </template>

      <div class="card-content" v-if="businessKey">
        <EpibolyEvaluationFormPage 
          :title="''"
          :processDetail="processDetail"
          :businessKey="businessKey"
          :processFinish="processFinish"
        />
      </div>
    </el-card>
  </div>
</template>
<script lang="ts" setup>
import EpibolyEvaluationFormPage from '@/views/Epiboly/EpibolyEvaluationFormPage/index.vue';

/** 传递的参数 */
const props = defineProps<{
  /** 流程实例 */
  processDetail: any
  processFinish: boolean
}>();

/**
 * @desc 列表页某一项的id
 */
const businessKey = ref<string>('')

const updateBussinessKey = () => {
  businessKey.value = props.processDetail?.processInstance?.businessKey;
}

onMounted(() => {
  updateBussinessKey();
})
</script>
<script lang="ts">
export default { name: 'EpibolyEvaluationBpmnAuditDetail' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
