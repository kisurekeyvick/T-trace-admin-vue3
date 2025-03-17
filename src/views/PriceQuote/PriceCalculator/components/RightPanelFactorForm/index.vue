<template>
  <div class="RightPanelFormItem">
    <el-collapse v-model="activeName" accordion>
      <el-collapse-item title="选择因子" name="1">
        <div class="factorBox" v-loading="loading">
          <div class="selected-factor" v-if="selectFactor">
            当前选择因子：
            <el-tag  
              closable
              type="success"
              @close="handleCancelFactor()"
            >
              <span class="factorBox-item">
                {{ selectFactor.name }}
                <el-divider direction="vertical" />
                {{ selectFactor.price }}元
              </span>
            </el-tag>
          </div>

          <div class="factorBox-treeList">
            <template v-for="factorItem in list" :key="factorItem.id">
              <el-tag 
                type='info' 
                class="factorBox-tag"
                :class="[
                  selectFactor?.id === factorItem.id ? 'select' : ''
                ]"
                @click="handleSelectFactor(factorItem)"
              >
                <span class="factorBox-item">
                  {{ factorItem.name }}
                  <el-divider direction="vertical" />
                  {{ factorItem.price }}元
                  <!-- <el-divider direction="vertical" />
                  <el-icon><ShoppingCart /></el-icon> -->
                </span>
              </el-tag>
            </template>
          </div>

          <div class="factorBox-pagination">
            <!-- 分页 -->
            <Pagination
              :background="false"
              size="small" layout="prev, pager, next"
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
const total = ref(20) // 列表的总页数
const ddd = Array(300).fill('').map((i: any, index) => {
  return { name: `AA-${index}`, price: 33, id: index };
})
const list = ref<any[]>(ddd) // 列表的数据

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
 * @desc 
 */
const handleSelectFactor = (factor: any) => {
  selectFactor.value = factor;
}

/**
 * @function
 * @desc 取消选择因子
 */
const handleCancelFactor = () => {
  selectFactor.value = null;
}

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
    action: payloadActionEnum.rightPanelFactorUpdate,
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