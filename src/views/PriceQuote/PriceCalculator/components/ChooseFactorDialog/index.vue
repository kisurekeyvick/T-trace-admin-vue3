<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1350"
    @close="cancel()"
  >
    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="方法因子库" name="factorLib">
        <template v-if="activeTab === 'factorLib'">
          <ChooseFactorMethodList 
            :choosedFactor="selectFactor"
            :multiple="true"
            :range="{ min: 1, max: Infinity }"
            :disableIdList="[]"
            :searchParams="searchParams"
            ref="ChooseFactorMethodListRef"
          />
        </template>
      </el-tab-pane>
      <el-tab-pane label="方法因子套餐库" name="factorPackageLib">
        <template v-if="activeTab === 'factorPackageLib'">
          <ChooseFactorMethodPackageList 
            :choosedFactor="selectFactor"
            :multiple="true"
            :range="{ min: 1, max: Infinity }"
            :disableIdList="[]"
            :searchParams="searchParams"
            ref="ChooseFactorMethodPackageListRef"
          />
        </template>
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
import ChooseFactorMethodList from '@/views/DataManage/FactorMethodListManage/components/ChooseFactorMethodList/index.vue';
import ChooseFactorMethodPackageList from '@/views/DataManage/DataFactorMethodPackageManage/components/ChooseFactorMethodPackageList/index.vue';
import ChooseSubcontractFactorList from '@/views/DataManage/DataSubcontractFactorListManage/components/ChooseSubcontractFactorList/index.vue';
import type { IChangePayload } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { 
  payloadActionEnum, productTypeEnum
} from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { cloneDeep, omit } from 'lodash-es';
import { ElMessageBox } from 'element-plus';
import { pick } from 'min-dash';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  title: string
  panelData: any
  searchParams?: any
}>();

/** 表单数据 */
const dialogVisible = ref<boolean>(true);
/** 当前的Tab */
const activeTab = ref<'factorLib' | 'factorPackageLib'>('factorLib');
/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 因子方法选择 */
const choosedFactorActiveName = ref<productTypeEnum>(productTypeEnum.self);
/** 自营因子列表选择 */
const ChooseFactorMethodListRef = ref<any>(null);
/** 方法因子套餐 */
const ChooseFactorMethodPackageListRef = ref<any>(null);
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
  if (activeTab.value === 'factorLib') {
    /** 方法因子库 */
    const data = ChooseFactorMethodListRef?.value?.onSubmit();
    if (Array.isArray(data) && data.length > 0) {
      const list = data.map(item => {
        const { isSubContractFactor } = item;
        const factorValue = {
          ...pick(item, ['id', 'price', 'name'])
        }
        return {
          factorValue,
          productType: isSubContractFactor === false ? productTypeEnum.self : productTypeEnum.epiboly
        }
      });
      return list;
    }
  } else if (activeTab.value === 'factorPackageLib') {
    /** 套餐因子库 */
    const data = ChooseFactorMethodPackageListRef?.value?.onSubmit();
    const list = data.reduce((pre, cur) => {
      const { products } = cur;
      pre.push(...products);
      return pre;
    }, []).map(item => {
      const { isSubContractFactor } = item;
      return {
        factorValue: item.productRespVO,
        productType: isSubContractFactor === false ? productTypeEnum.self : productTypeEnum.epiboly
      }
    });
    return list;
  }
  
  return null;
}

/**
 * @function
 * @desc 完成编辑
 */
const handleComplete = async () => {
  const data = getChoosedFactor();
  if (data) {
    const result: IChangePayload = {
      action: payloadActionEnum.rightPanelFactorUpdate,
      payload: {
        value: data,
        action: 'replace'
      }
    };
    
    if (data.length > 1) {
      ElMessageBox.confirm(`是否覆盖原先记录`, '提示', {
        confirmButtonText: '覆盖选中行',
        cancelButtonText: '插入数据',
        type: 'warning',
      }).then(() => {
        emit('complete', result);
      }).catch(() => {
        result.payload.action = 'insert';
        emit('complete', result);
      });
    } else {
      emit('complete', result);
    }
  }
}
</script>
<script lang="ts">
export default { name: 'ChooseFactorDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>