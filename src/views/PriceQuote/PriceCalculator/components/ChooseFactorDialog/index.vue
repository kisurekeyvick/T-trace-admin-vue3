<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1250"
    @close="cancel()"
  >
    <el-tabs 
      v-model="choosedFactorActiveName" 
      type="card"
      @tab-click="handleChoosedFactorAction('tab')"
    >
      <el-tab-pane label="自营" :name="productTypeEnum.self">
        111
      </el-tab-pane>
      <el-tab-pane label="分包" :name="productTypeEnum.epiboly">
        <ChooseFactorMethodList 
          :choosedFactor="selectFactor"
          :multiple="false"
          :disableIdList="[]"
          ref="ChooseFactorMethodListRef"
        />
      </el-tab-pane>
    </el-tabs>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button type="primary" @click="handleComplete()">完成选择</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { ShoppingCart } from '@element-plus/icons-vue';
import ChooseFactorMethodList from '@/views/DataManage/FactorMethodListManage/components/ChooseFactorMethodList/index.vue';
import type { IChangePayload } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { 
  payloadActionEnum, productTypeEnum
} from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { cloneDeep, omit } from 'lodash-es';

/** 传递的参数 */
const props = defineProps<{
  panelData: any
}>();

/** 表单数据 */
const dialogVisible = ref<boolean>(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

const loading = ref(true);

/** 因子方法选择 */
const choosedFactorActiveName = ref<productTypeEnum>(productTypeEnum.self);

/** 选择的因子 */
const selectFactor = ref<any>(null);

watch(() => props.panelData, (panelData: any) => {
  if (panelData) {
    if (panelData?.data?.factor) {
      selectFactor.value = cloneDeep(panelData?.data?.factor);
    } else {
      selectFactor.value = null;
    }

    choosedFactorActiveName.value = panelData?.data?.productType || productTypeEnum.self;
  } else {
    choosedFactorActiveName.value = productTypeEnum.self;
  }
}, { immediate: true });

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 完成编辑
 */
const handleComplete = () => {
  const payload: IChangePayload = {
    action: payloadActionEnum.rightPanelFactorUpdate,
    payload: {
      value: cloneDeep(selectFactor.value),
      productType: choosedFactorActiveName.value
    }
  };
  
  emit('complete', payload);
}

/** 初始化 **/
onMounted(() => {
  // getList();
})
</script>
<script lang="ts">
export default { name: 'ChooseFactorDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>