<template>
  <div class="RightPanelFormItem">
    <el-collapse v-model="activeName" accordion>
      <el-collapse-item title="选择因子" name="1">
        <div class="factorBox" v-loading="loading">
          <div class="factorBox-treeList">
            <template v-for="factorItem in list" :key="factorItem.id">
              <el-tag type='info'>
                <el-icon><ShoppingCart /></el-icon>
                {{ factorItem.name }} | 
                {{ factorItem.price }}元
              </el-tag>
            </template>
          </div>

          <div class="factorBox-pagination">
            <!-- 分页 -->
            <Pagination
              v-model:limit="queryParams.pageSize"
              v-model:page="queryParams.pageNo"
              :total="total"
              @pagination="getList"
            />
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
import { ShoppingCart } from '@element-plus/icons-vue';
import type { IChangePayload } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { payloadActionEnum } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import * as mallApis from '@/api/quotedPrice/mallList/index';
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
/** 查询参数 */
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 30,
  name: '',
  type: '',
});
const total = ref(0) // 列表的总页数
const list = ref<any[]>([
  { name: 'AA', price: 33, id: 1 },
  { name: 'BB', price: 43, id: 2 }
]) // 列表的数据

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

/**
 * @function
 * @desc 查询列表
 */
const getList = async () => {
  loading.value = true;

  const payload = {
    ...queryParams,
  }

  const { list: dataList, total: totalValue } = await mallApis.getMallList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList;
  total.value = totalValue;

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
  getList();
})
</script>
<script lang="ts">
export default { name: 'RightPanelFactorForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>