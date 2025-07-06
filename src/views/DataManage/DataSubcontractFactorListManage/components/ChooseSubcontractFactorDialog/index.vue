<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1350"
    @close="cancel()"
  >
    <ChooseSubcontractFactorList 
      :choosedFactor="choosedFactor"
      :multiple="multiple"
      :range="range"
      ref="ChooseSubcontractFactorListRef"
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
import ChooseSubcontractFactorList from '../ChooseSubcontractFactorList/index.vue';

/** 弹窗是否展示 */
const dialogVisible = ref<boolean>(true);

const ChooseSubcontractFactorListRef = ref<any>(null);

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
  const data = ChooseSubcontractFactorListRef?.value.onSubmit();
  emit('complete', data);
}
</script>
<script lang="ts">
export default { name: 'ChooseSubcontractFactorDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>