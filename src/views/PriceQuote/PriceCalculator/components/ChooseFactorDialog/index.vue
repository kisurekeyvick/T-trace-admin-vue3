<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1350"
    @close="cancel()"
  >
    <el-tabs 
      v-model="choosedFactorActiveName" 
      type="card"
      @tab-click="handleTabChange"
    >
      <el-tab-pane label="自营" :name="productTypeEnum.self">
        <ChooseFactorMethodList 
          :choosedFactor="selectFactor"
          :multiple="false"
          :disableIdList="[]"
          ref="ChooseFactorMethodListRef"
        />
      </el-tab-pane>
      <el-tab-pane label="分包" :name="productTypeEnum.epiboly">
        <ChooseSubcontractFactorList 
          :choosedFactor="selectFactor"
          :multiple="false"
          :disableIdList="[]"
          ref="ChooseSubcontractFactorListRef"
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
import ChooseSubcontractFactorList from '@/views/DataManage/DataSubcontractFactorListManage/components/ChooseSubcontractFactorList/index.vue';
import type { IChangePayload } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { 
  payloadActionEnum, productTypeEnum
} from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { cloneDeep, omit } from 'lodash-es';
import { pick } from 'min-dash';

/** 传递的参数 */
const props = defineProps<{
  title: string
  panelData: any
}>();

/** 表单数据 */
const dialogVisible = ref<boolean>(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 因子方法选择 */
const choosedFactorActiveName = ref<productTypeEnum>(productTypeEnum.self);
/** 自营因子列表选择 */
const ChooseFactorMethodListRef = ref<any>(null);
/** 分包因子列表选择 */
const ChooseSubcontractFactorListRef = ref<any>(null);

/** 选择的因子 */
const selectFactor = ref<any>(null);

/**
 * @function
 * @desc 更新选择的因子
 * @param panelData 
 */
const updateSelectFactor = (panelData) => {
  const factorData = panelData?.data?.factor;

  if (factorData) {
    if (panelData?.data?.productType === productTypeEnum.epiboly) {
      selectFactor.value = cloneDeep({
        ...factorData,
        'factor': factorData['name']
      });
    } else {
      selectFactor.value = cloneDeep(factorData);
    }
  } else {
    selectFactor.value = null;
  }
}

watch(() => props.panelData, (panelData: any) => {
  if (panelData) {
    updateSelectFactor(panelData);
    choosedFactorActiveName.value = panelData?.data?.productType || productTypeEnum.self;
  } else {
    choosedFactorActiveName.value = productTypeEnum.self;
  }
}, { immediate: true });

const handleTabChange = () => {
  if (choosedFactorActiveName.value === productTypeEnum.self) {
    /** 当前选择的是自营 */
    ChooseSubcontractFactorListRef?.value?.onReset();
  } else {
    /** 当前选择的是分包 */
    ChooseFactorMethodListRef?.value?.onReset();
  }
}

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 获取选择的因子
 */
const getChoosedFactor = () => {
  if (choosedFactorActiveName.value === productTypeEnum.self) {
    /** 当前选择的是自营 */
    const data = ChooseFactorMethodListRef?.value?.onSubmit();
    if (data) {
      return {
        ...pick(data, ['id', 'price', 'name'])
      };
    }

    return null;
  } else {
    /** 当前选择的是分包 */
    const data = ChooseSubcontractFactorListRef?.value?.onSubmit();
    if (data) {
      return {
        ...pick(data, ['id', 'price']),
        name: data['factor']
      };
    }

    return null;
  }
}

/**
 * @function
 * @desc 完成编辑
 */
const handleComplete = () => {
  const data = getChoosedFactor();
  if (data) {
    const payload: IChangePayload = {
      action: payloadActionEnum.rightPanelFactorUpdate,
      payload: {
        value: cloneDeep(data),
        productType: choosedFactorActiveName.value
      }
    };
    
    emit('complete', payload);
  }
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