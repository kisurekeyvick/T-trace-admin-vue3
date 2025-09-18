<template>
    <Dialog 
      v-model="dialogVisible" 
      :title="title" 
      width="1350"
      @close="cancel()"
    >
      <ChoosePaymentManageList 
        :choosedPayment="choosedPayment"
        :multiple="multiple"
        :range="range"
        ref="ChoosePaymentManageListRef"
      />
  
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel()">取消</el-button>
          <el-button type="primary" @click="submit()">完成选择</el-button>
        </div>
      </template>
    </Dialog>
</template>
<script lang="ts" setup>
import ChoosePaymentManageList from '../ChoosePaymentManageList/index.vue';
  
/** 弹窗是否展示 */
const dialogVisible = ref<boolean>(true);
  
const ChoosePaymentManageListRef = ref<any>(null);
  
/** 传递的参数 */
const props = defineProps<{
    choosedPayment: any
    title: string
    multiple?: boolean
    range?: {
      max: number
      min: number
    },
    disableIdList?: string[]
}>();
  
/** emit事件 */
const emit = defineEmits(['close', 'complete']);
  
  /**
   * @function
   * @desc 取消
   */
const cancel = () => {
    emit('close');
}
  
/**
 * @function
 * @desc 人员选择提交
 */
const submit = () => {
    const data = ChoosePaymentManageListRef?.value.onSubmit();
    emit('complete', data);
}
</script>
<script lang="ts">
export default { name: 'ChoosePaymentManageDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>