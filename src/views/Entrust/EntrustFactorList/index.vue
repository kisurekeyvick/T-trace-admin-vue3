<template>
  <ContentWrap>
    <el-button type="primary" @click="handleFormAction('add')">
      <Icon class="mr-5px" icon="ep:plus" />
      新增
    </el-button>
  </ContentWrap>

  <ContentWrap>
    <el-table 
      v-loading="loading"
      :data="list"
      :width="1400"
    >
      <el-table-column align="left" min-width="150" label="样品类别" prop="sampleTypeFormat" />
      <el-table-column align="left" min-width="150" label="检测因子" prop="detectionFactorName" />
      <el-table-column align="left" min-width="150" label="检测方法与依据" prop="monitoringMethodBasis" />
      <el-table-column align="left" min-width="150" label="是否分析" prop="analysisFormat" />
      <el-table-column align="left" min-width="150" label="分包状态" prop="subcontractingStatusFormat" />
      <el-table-column align="left" min-width="150" label="化合物" prop="chemicalCompound" />
      <el-table-column align="left" min-width="150" label="验证" prop="verifyStatusName" />
    </el-table>

    <!-- 分页 -->
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/entrust/entrustFactor/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import { useRouter } from 'vue-router';
import type { IOptions, IListItem } from './config';

const router = useRouter();
const message = useMessage();

const actionRef = ref<'view' | 'edit'>('view')

/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);
const flatSampleTypeOptions = ref<IOptions>([]);

/** 委托单信息 */
const entrustDetail = ref<any>(null);

/** 采样信息 */
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  entrustContractId: ''
});

/** 采样信息详情弹窗 */
const entrustFactorFormProps = ref<{
  record: any;
  entrust: any
  show: boolean
  title: string
  action: 'add' | 'edit'
}>({
  record: null,
  entrust: null,
  show: false,
  title: '',
  action: 'add'
});

/**
 * @function
 * @desc 提交
 */
const submit = () => {
  
}

/**
 * @function
 * @desc 返回上一页
 */
const handleBack = () => {
  router.push(`/entrust/placeOrder/entrustListManage`);
}

/**
 * @function
 * @desc 针对委托单检测因子
 */
const handleFormAction = (action: 'add' | 'edit' | 'close', record?: any) => {
  if (action === 'add') {
    /** 新增 */
    entrustFactorFormProps.value = {
      entrust: entrustDetail.value,
      record: null,
      show: true,
      title: '新增检测因子',
      action: 'add'
    };
  } else if (action === 'edit') {
    /** 编辑 */
    entrustFactorFormProps.value = {
      entrust: entrustDetail.value,
      record,
      show: true,
      title: '编辑检测因子',
      action: 'edit'
    };
  } else if (action === 'close') {
    entrustFactorFormProps.value.show = false;
  }
}

/**
 * @function
 * @desc 更新查询参数
 */
const updateQueryParams = () => {
  const { query } = router.currentRoute.value;
  const { id, action } = query;
  queryParams.entrustContractId = id;
  actionRef.value = action as any;
}

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  try {
    const payload = {
      ...queryParams
    };

    const { list: dataList, total: totalValue } = await apis.getEntrustFactorList(payload);
    list.value = dataList.map(item => {
      const { sampleTypeId } = item;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);
      return {
        ...item,
        sampleTypeFormat: target?.label || sampleTypeId,
      }
    });

    total.value = totalValue;
  } finally {
    loading.value = false;
  }
}

/**
 * @function
 * @desc 加载词典数据
 */
const loadDictData = () => {
  const sampleTypePayload = {
    pageNo: 1,
    pageSize: -1
  };

  return new Promise((resolve) => {
    Promise.all([
      SampleTypeApis.getSampleTypeList(sampleTypePayload),,
    ]).then(res => {
      const [sampleTypeRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);

      resolve('');
    });
  });
}

onMounted(() => {
  updateQueryParams();
  loadDictData().then(() => {
    getList();
  });
})
</script>
<script lang="ts">
export default { name: 'EntrustFactorList' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>