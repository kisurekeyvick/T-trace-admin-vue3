<template>
  <ContentWrap>
    <div class="summaryOrderTagOperation">
      <el-button :disabled="btnDisable" type="primary" plain @click="handleTagOperation('qualityControlTag')">质控标签</el-button>
      <el-button :disabled="btnDisable" type="primary" plain @click="handleTagOperation('otherTag')">其他标签</el-button>
      <el-button :disabled="btnDisable" type="primary" plain @click="handleTagOperation('printTag')">打印标签</el-button>
      <el-button :disabled="btnDisable" type="primary" plain>调整瓶组</el-button>
    </div>

    <div class="tagOperation-alert" v-if="btnDisable">
      <el-alert title="您可以勾选列表项，进行批量操作" type="warning" :closable="false" />
    </div>
  </ContentWrap>
  <ContentWrap>
    <el-table 
      v-loading="loading"
      :data="list"
      :width="1400"
      stripe
      @selection-change="handleSelectionChange"
      ref="multipleTableRef"
    >
      <el-table-column align="left" fixed type="selection" width="55" />
      <el-table-column align="left" fixed min-width="180" label="标签" prop="tagCode" />
      <el-table-column align="left" min-width="200" show-overflow-tooltip label="测点" prop="detectionName" />
      <el-table-column align="left" min-width="150" label="属性" prop="attribute" />
      <el-table-column align="left" min-width="150" label="频次" prop="frequencyFormat" />
      <el-table-column align="left" min-width="150" label="标签样品编号" prop="detectionSampleCode" />
      <el-table-column align="left" min-width="150" label="组瓶" prop="b" />
      <el-table-column align="left" min-width="150" label="固定剂" prop="a" />
      <el-table-column align="left" width="180" label="采样日期" prop="samplingDate" :formatter="dateFormatter2" />
    </el-table>

    <!-- 分页 -->
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>

  <div class="footer">
    <el-button class="big-btn" @click="handleBack">
      返回
    </el-button>
  </div>
</template>
<script lang="ts" setup>
import * as apis from '@/api/sample/order/index';
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime';
import { ElTable } from 'element-plus';
import { useRouter } from 'vue-router';

const message = useMessage();
const router = useRouter();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  orderId: ''
});

/**
 * @function
 * @desc 样品table多选选择
 */
const multipleSelection = ref<any[]>([]);
const multipleTableRef = ref<InstanceType<typeof ElTable>>();
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
}

const btnDisable = computed(() => {
  return multipleSelection.value.length === 0;
})

/**
 * @function
 * @desc 返回上一页
 */
const handleBack = () => {
  router.push(`/sample/plan/sampleOrderSummaryList`);
}

/**
 * @function
 * @desc 标签操作
 */
const handleTagOperation = (action: 'qualityControlTag' | 'otherTag' | 'printTag') => {

}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const payload = {
      ...queryParams,
    };
    const { list: dataList, total: totalValue } = await apis.getSampleOrderSummaryList(payload);
    list.value = dataList.map(item => {
      const { cycle } = item;
      
      return {
        ...item,
        cycleFormat: `第${cycle}周期`,
      };
    });
    total.value = totalValue;
  } finally {
    loading.value = false
  }
}

/**
 * @function
 * @desc 更新查询参数
 */
const updateQueryParams = () => {
  const { query } = router.currentRoute.value;
  const { orderId, action } = query;
  queryParams.orderId = orderId;
}

onMounted(() => {
  updateQueryParams();
  getList();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>