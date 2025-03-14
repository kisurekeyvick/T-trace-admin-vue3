<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
    @close="cancel()"
  >
    <div class="detectionFactor-list">
      <template v-for="factor in detectionFactorList" :key="factor.id">
        <el-tag
          class="factor-item"
          :type="detectionFactorSelectd(factor)"
          @click="toggleSelectFactor(factor)"
        >
          {{ factor.name }}
        </el-tag>
      </template>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import type { IFactorItem } from '@/views/PriceQuote/PriceMallListManage/components/MallFormDialog/config';
import { cloneDeep } from 'lodash-es';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  title: string
  /** 所有因子集合 */
  detectionFactorList: any[]
  /** 选中的因子 */
  selectedDetections: any[]
  /** 是否支持多选 */
  curGoodsTypeMultipleRef: boolean
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 当前选中的因子 */
const productDetections = ref<any[]>([]);

watch(() => props.selectedDetections, (record: any) => {
    if (record) {
      //@ts-ignore
      productDetections.value = cloneDeep(record);
    }
}, { immediate: true })

/**
 * @function
 * @desc 判断是否选中因子
 * @param factor 
 */
const detectionFactorSelectd = (factor: IFactorItem) => {
  const isSelect = productDetections.value.some(i => i.detectionId === factor.id);
  return isSelect ? 'success' : 'info';
}

/**
 * @function
 * @desc toggle选中因子
 * @param factor 
 */
const toggleSelectFactor = (factor: IFactorItem) => {
  const index = productDetections.value.findIndex(i => i.detectionId === factor.id);

  if (index > -1) {
    /** 之前选择过，再次点击，取消选中 */
    productDetections.value.splice(index, 1);
  } else {
    const DetectionItem = {
        label: factor.name, 
        detectionId: factor.id,
        count: 1,
    };
    
    /** 之前没有选中过 */
    if (props.curGoodsTypeMultipleRef) {
      /** 允许多选 */
      productDetections.value.unshift(DetectionItem);
    } else {
      /** 不允许多选，此时为单选 */
      productDetections.value = [DetectionItem];
    }
  }
}

const cancel = () => {
  emit('close');
}

const submit = () => {
  if (productDetections.value.length === 0) {
    message.warning('请选择因子');
    return;
  }

  emit('complete', cloneDeep(productDetections.value));
}
</script>
<script lang="ts">
export default { name: 'DetectionFactorDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>