<template>
    <Dialog 
      v-model="dialogVisible" 
      :title="title" 
      width="1350"
      @close="cancel()"
    >
      <ChooseDataSampleTemplateList 
        :choosedSampleTemp="choosedSampleTemp"
        :multiple="multiple"
        :range="range"
        ref="ChooseDataSampleTemplateListRef"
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
  import ChooseDataSampleTemplateList from '../ChooseDataSampleTemplateList/index.vue';
  
  /** 弹窗是否展示 */
  const dialogVisible = ref<boolean>(true);
  
  const ChooseDataSampleTemplateListRef = ref<any>(null);
  
  /** 传递的参数 */
  const props = defineProps<{
    choosedSampleTemp: any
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
  const submit = async () => {
    const data = await ChooseDataSampleTemplateListRef?.value.onSubmit();
    if (data) {
        emit('complete', data);
    }
  }
  </script>
  <script lang="ts">
  export default { name: 'ChooseDataSampleTemplateDialog' };
  </script>
  <style lang="scss" scoped>
  @import url('./index.scss');
  </style>