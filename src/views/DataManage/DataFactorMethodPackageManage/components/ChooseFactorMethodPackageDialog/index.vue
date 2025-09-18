<template>
    <Dialog 
      v-model="dialogVisible" 
      :title="title" 
      width="1350"
      @close="cancel()"
    >
      <ChooseFactorMethodPackageList 
        :choosedFactor="choosedFactor"
        :multiple="multiple"
        :range="range"
        ref="ChooseFactorMethodPackageListRef"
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
import ChooseFactorMethodPackageList from '../ChooseFactorMethodPackageList/index.vue';

/** 弹窗是否展示 */
const dialogVisible = ref<boolean>(true);

const ChooseFactorMethodPackageListRef = ref<any>(null);

/** 传递的参数 */
const props = defineProps<{
    choosedFactor: any
    title: string
    multiple?: boolean
    range?: {
        max: number
        min: number
    },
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
    const data = ChooseFactorMethodPackageListRef?.value.onSubmit();
    emit('complete', data);
}
</script>
<script lang="ts">
export default { name: 'ChooseFactorMethodPackageDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>