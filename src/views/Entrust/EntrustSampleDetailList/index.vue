<template>
  <ContentWrap>
    <div v-if="entrustDetail">
      <el-descriptions
        title="委托单基础信息"
        :column="3"
        size="small"
        border
      >
        <el-descriptions-item label="项目名称" label-align="center">{{ entrustDetail.projectName }}</el-descriptions-item>
        <el-descriptions-item label="委托单位" label-align="center">{{ entrustDetail.entrustOrganization }}</el-descriptions-item>
        <el-descriptions-item label="被测单位" label-align="center">{{ entrustDetail.testedOrganization }}</el-descriptions-item>
      </el-descriptions>
    </div>
    
    <div class="operation-list">
      <el-button @click="handleBack">
        <Icon class="mr-5px" icon="ep:back" />
        返回
      </el-button>
      <el-button type="primary" @click="handleSampleDetailFormAction('add')">
        <Icon class="mr-5px" icon="ep:plus" />
        新增
      </el-button>
    </div>
  </ContentWrap>

  <ContentWrap>
    <p>质控信息</p>

    <div>
      
    </div>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table 
      v-loading="loading"
      :data="list"
      :width="1400"
    >
      <el-table-column align="left" min-width="150" label="样品编号" prop="detectionSampleCode" />
      <el-table-column align="left" min-width="150" label="测点名称" prop="detectionName" />
      <el-table-column align="left" min-width="150" label="采样频次" prop="frequencyFormat" />
      <!-- <el-table-column align="left" min-width="150" label="属性" prop="attribute" /> -->
      <el-table-column align="left" min-width="150" label="周期" prop="cycleFormat" />
      <el-table-column align="left" min-width="150" label="样品类别" prop="sampleTypeFormat">
        <template #default="scope">
          <el-tag>{{ scope.row.sampleTypeFormat }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="150" label="检测因子" prop="detectionFactor" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
            编辑
          </el-button>
          <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />

    <template v-if="sampleDetailFormProps.show">
      <SampleDetailFormDialog 
        :title="sampleDetailFormProps.title"
        :entrust="sampleDetailFormProps.entrust"
        :record="sampleDetailFormProps.record"
        :action="sampleDetailFormProps.action"
        :sampleTypeOptions="sampleTypeOptions"
        :pointLocationOptions="pointLocationOptions"
        :detectionFactorOptions="detectionFactorOptions"
        @close="handleSampleDetailFormAction('close')"
        @complete="handleCompleteSampleDetailForm"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as EntrustListApis from '@/api/entrust/entrustList/index';
import * as CustomApis from '@/api/custom/customList/index';
import * as apis from '@/api/entrust/entrustSample/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import dayjs from 'dayjs';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import SampleDetailFormDialog from '@/views/Entrust/EntrustSampleDetailList/components/SampleDetailFormDialog/index.vue';
import { useRouter } from 'vue-router';
import { loadEntrustDetail, getPointLocation, getDetectionFactor } from './config';
import type { IOptions, IListItem } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  entrustContractId: ''
});
const router = useRouter();

/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);
const flatSampleTypeOptions = ref<IOptions>([]);
/** 采样点位 */
const pointLocationOptions = ref<any[]>([]);
/** 检测因子选项 */
const detectionFactorOptions = ref<IOptions>([]);

/** 委托单信息 */
const entrustDetail = ref<any>(null);
/** 客户信息 */
const customerDetail = ref<any>(null);
/** 合同信息 */
const contractDetail = ref<any>(null);
/** 报价单信息 */
const quotePriceDetail = ref<any>(null);

/** 采样信息详情弹窗 */
const sampleDetailFormProps = ref<{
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
})

/**
 * @function
 * @desc 获取委托详情信息
 */
const getEntrustDetail = async () => {
  const { 
    entrustDetail: entrustDetailValue, 
    customerDetail: customerDetailValue,
    contractDetail: contractDetailValue,
    quotePriceDetail: quotePriceDetailValue
  } = await loadEntrustDetail(queryParams.entrustContractId);

  entrustDetail.value = entrustDetailValue;
  customerDetail.value = customerDetailValue;
  contractDetail.value = contractDetailValue;
  quotePriceDetail.value = quotePriceDetailValue;
  detectionFactorOptions.value = getDetectionFactor(quotePriceDetailValue);
  pointLocationOptions.value = getPointLocation(customerDetailValue);
}

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  try {
    const payload = {
      ...queryParams
    };

    const { list: dataList, total: totalValue } = await apis.getEntrustSampleDetailList(payload);
    list.value = dataList.map(item => {
      const { frequency, cycle, sampleTypeId } = item;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);
      return {
        ...item,
        sampleTypeFormat: target?.label || sampleTypeId,
        cycleFormat: `第${cycle}周期`,
        frequencyFormat: `第${frequency}频次`
      }
    });

    total.value = totalValue;
  } finally {
    loading.value = false;
  }
}

/**
 * @function
 * @desc 返回上一页
 */
const handleBack = () => {
  router.push(`/entrust/entrustListManage`);
}

/**
 * @function
 * @desc 针对采样信息做操作
 */
const handleSampleDetailFormAction = (action: 'add' | 'close') => {
  if (action === 'add') {
    /** 清空选择的客户 */
    sampleDetailFormProps.value = {
      entrust: entrustDetail.value,
      record: null,
      show: true,
      title: '新增采样信息',
      action: 'add'
    };
  }  else if (action === 'close') {
    /** 关闭选择客户 */
    sampleDetailFormProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成配置采样信息
 */
const handleCompleteSampleDetailForm = () => {
  handleSampleDetailFormAction('close');
  getList();
}

/**
 * @function
 * @desc 编辑
 * @param record 
 */
const handleEdit = (record: any) => {
  sampleDetailFormProps.value = {
    entrust: entrustDetail.value,
    record,
    show: true,
    title: '编辑采样信息',
    action: 'edit'
  };
}

/**
 * @function
 * @desc 删除
 */
 const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除?`, '提示');
    
    apis.deleteEntrustSampleDetail(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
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

  return new Promise((resolve, reject) => {
    Promise.all([
      SampleTypeApis.getSampleTypeList(sampleTypePayload),
    ]).then(res => {
      const [sampleTypeRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      flatSampleTypeOptions.value = flatSampleTypeTree(sampleTypeRes.list);

      resolve('');
    });
  });
}

onMounted(() => {
  const { query } = router.currentRoute.value;
  const { id } = query;
  queryParams.entrustContractId = id;

  getEntrustDetail();
  loadDictData().then(() => {
    getList();
  });
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>