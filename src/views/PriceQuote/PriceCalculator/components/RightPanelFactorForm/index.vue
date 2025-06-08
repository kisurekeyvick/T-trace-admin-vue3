<template>
  <div class="RightPanelFormItem">
    <el-collapse v-model="activeName" accordion>
      <el-collapse-item title="方法因子选择" name="1">
        <div class="choosedFactorBox">
          <div class="choosedFactorBox-left">
            <template v-if="selectFactor">
              <el-tag  
                closable
                type="primary"
                @close="handleCancelFactor()"
              >
                <span class="factorBox-item">
                  {{ selectFactor.name }}
                  <el-divider direction="vertical" />
                  {{ selectFactor.price }}元
                </span>
              </el-tag>
            </template>
            <template v-else>
              <span class="placeholderTxt">请选择方法因子</span>
            </template>
          </div>

          <el-button 
            class="choosedFactorBox-submit"
            type="text" 
            size='small' 
            @click="handleComplete">提交配置</el-button>
        </div>

        <div class="factorBox" v-loading="loading">
          <!-- 搜索工作栏 -->
          <el-form
            ref="queryFormRef"
            :inline="true"
            :model="queryParams"
            class="-mb-15px"
            label-width="75px"
            @submit.prevent="formSubmitPrevent"
          >
            <el-form-item label="" prop="name">
              <el-input
                v-model="queryParams.name"
                class="!w-200px"
                clearable
                placeholder="请输入方法因子名称"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleQuery">
                <Icon class="mr-5px" icon="ep:search" />
                搜索
              </el-button>
              <el-button  @click="resetQuery">
                <Icon class="mr-5px" icon="ep:refresh" />
                重置
              </el-button>
            </el-form-item>
          </el-form>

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
        </div>

        <!-- <div class="footer">
            <el-button type="primary" @click="handleComplete">提交配置</el-button>
        </div> -->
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
const queryFormRef = ref() // 搜索的表单
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 50,
  name: '',
});
const total = ref(20) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据

watch(() => props.panelData, (panelData: any) => {
  if (panelData) {
    if (panelData?.data?.factor) {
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

const formSubmitPrevent = (event: any) => {}

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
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