<template>
  <div class="RightPanelFormItem">
    <el-collapse v-model="activeName" accordion>
      <el-collapse-item title="选择因子" name="1">
        <div class="factorBox" v-loading="loading">
          <div class="factorBox-treeList">

          </div>

          <div class="footer">
              <el-button type="primary" @click="handleComplete">提交配置</el-button>
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>
<script lang="ts" setup>
import type { IChangePayload } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { payloadActionEnum } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { cloneDeep } from 'lodash-es';

/** 传递的参数 */
const props = defineProps<{
  showPanelName: string
  panelData: any
}>();

/** emit事件 */
const emit = defineEmits(['change']);

const loading = ref(true);
const activeName = ref<string>('');
/** 选择的因子 */
const selectFactor = ref<any>(null);

watch(() => props.panelData, (panelData: any) => {
  if (panelData) {
    if (panelData?.data?.factor) {
      debugger
      selectFactor.value = cloneDeep(panelData?.data?.factor);
    } else {
      selectFactor.value = null;
    }
  }
}, { immediate: true });

const loadFactorList = () => {
  loading.value = true;

  loading.value = false;
}

/**
 * @function
 * @desc 完成编辑
 */
const handleComplete = () => {
  const payload: IChangePayload = {
    action: payloadActionEnum.rightPanelCategoryUpdate,
    payload: {
      value: cloneDeep(selectFactor.value)
    }
  };
  
  emit('change', payload);
}

/** 初始化 **/
onMounted(() => {
  loadFactorList();
})
</script>
<script lang="ts">
export default { name: 'RightPanelFactorForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>