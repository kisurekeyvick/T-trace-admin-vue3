<template>
  <ContentWrap>
    <div v-if="entrustDetail">
      <el-divider content-position="left">委托单基础信息</el-divider>

      <el-descriptions
        title=""
        :column="3"
        size="small"
        border
      >
        <el-descriptions-item label="项目名称" label-align="center">{{ entrustDetail.projectName }}</el-descriptions-item>
        <el-descriptions-item label="委托单位" label-align="center">{{ entrustDetail.entrustOrganization }}</el-descriptions-item>
        <el-descriptions-item label="被测单位" label-align="center">{{ entrustDetail.testedOrganization }}</el-descriptions-item>
      </el-descriptions>
    </div>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-divider content-position="left">采样信息</el-divider>

    <div 
      v-if="actionRef === 'edit'"
      class="operation-list">
      <el-button type="primary" @click="handleSampleDetailFormAction('add')">
        <Icon class="mr-5px" icon="ep:plus" />
        新增采样信息
      </el-button>
    </div>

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
        v-if="actionRef === 'edit'"
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="200"
      >
        <template #default="scope">
          <el-button link type="success" size="small" @click="handleQualityFormAction('add', scope.row)">
            添加质控
          </el-button>
          <el-button link type="primary" size="small" @click="handleSampleDetailFormAction('edit', scope.row)">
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

  <ContentWrap>
    <el-divider content-position="left">质控信息</el-divider>

    <el-form
      ref="queryFormQualityRef"
      :inline="true"
      :model="queryQualityParams"
      class="queryFormQualityRef"
      label-width="100px"
    >
      <el-form-item label="测点名称" prop="detectionName">
        <el-input
          v-model="queryQualityParams.detectionName"
          class="!w-240px"
          clearable
          placeholder="请输入测点名称"
        />
      </el-form-item>
      <el-form-item label="质控样类型" prop="qualityControlSampleTypeId">
        <el-select v-model="queryQualityParams.qualityControlSampleTypeId" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in aualityTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQueryQuality">
          <Icon class="mr-5px" icon="ep:search" />
          搜索
        </el-button>
        <el-button @click="resetQueryQuality">
          <Icon class="mr-5px" icon="ep:refresh" />
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <el-table 
      v-loading="qualityLoading"
      :data="qualityList"
      :width="1400"
    >
      <el-table-column align="left" min-width="150" label="样品编号" prop="detectionSampleCode" />
      <el-table-column align="left" min-width="150" label="测点名称" prop="detectionName" />
      <el-table-column align="left" min-width="150" label="频次" prop="frequencyFormat" />
      <el-table-column align="left" min-width="150" label="周期" prop="cycleFormat" />
      <el-table-column align="left" min-width="150" label="质控样编号" prop="qualityControlDetectionSampleCode" />
      <el-table-column align="left" min-width="150" label="质控样类型" prop="qualityControlSampleTypeFormat">
        <template #default="scope">
          <el-tag>{{ scope.row.qualityControlSampleTypeFormat }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="150" label="样品类别" prop="sampleTypeFormat">
        <template #default="scope">
          <el-tag>{{ scope.row.sampleTypeFormat }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
        v-if="actionRef === 'edit'"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleQualityFormAction('edit', scope.row)">
            编辑
          </el-button>
          <el-button link type="danger" size="small" @click="handleDeleteQuality(scope.row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <Pagination
      v-model:limit="queryQualityParams.pageSize"
      v-model:page="queryQualityParams.pageNo"
      :total="qualityTotal"
      @pagination="loadQualityList"
    />

    <template v-if="qualityFormProps.show">
      <QualityFormDialog 
        :title="qualityFormProps.title"
        :record="qualityFormProps.record"
        :action="qualityFormProps.action"
        :aualityTypeOptions="aualityTypeOptions"
        @close="handleQualityFormAction('close')"
        @complete="handleCompleteQualityForm"
      />
    </template>
  </ContentWrap>

  <div class="footer">
      <el-button type="primary" plain class="big-btn" @click="handleBack">
        <Icon icon="ep:back" />
        返回委托单
      </el-button>
    </div>
</template>
<script lang="ts" setup>
// import * as EntrustListApis from '@/api/entrust/entrustList/index';
// import * as CustomApis from '@/api/custom/customList/index';
import * as apis from '@/api/entrust/entrustSample/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import * as QualityListApis from '@/api/qualityControl/qualityControlList/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import SampleDetailFormDialog from '@/views/Entrust/EntrustSampleDetailList/components/SampleDetailFormDialog/index.vue';
import QualityFormDialog from '@/views/Entrust/EntrustSampleDetailList/components/QualityFormDialog/index.vue';
import { useRouter } from 'vue-router';
import { loadEntrustDetail, getPointLocation, getDetectionFactor } from './config';
import type { IOptions, IListItem } from './config';
const message = useMessage();

const actionRef = ref<'view' | 'edit'>('view')

/** 采样信息 */
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  entrustContractId: ''
});

/** 质控 */
const queryFormQualityRef = ref();
const qualityLoading = ref(true) // 列表的加载中
const qualityTotal = ref(0) // 列表的总页数
const qualityList = ref<IListItem[]>([]) // 列表的数据
const queryQualityParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  entrustContractId: '',
  detectionName: '',
  qualityControlSampleTypeId: '',
});

const router = useRouter();

/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);
const flatSampleTypeOptions = ref<IOptions>([]);
/** 采样点位 */
const pointLocationOptions = ref<any[]>([]);
/** 检测因子选项 */
const detectionFactorOptions = ref<IOptions>([]);
/** 质控类型 */
const aualityTypeOptions = ref<IOptions>([]);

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
});

/** 质控信息详情弹窗 */
const qualityFormProps = ref<{
  record: any;
  show: boolean
  title: string
  action: 'add' | 'edit'
}>({
  record: null,
  show: false,
  title: '',
  action: 'add'
});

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

/**
 * @function
 * @desc 更新查询参数
 */
const updateQueryParams = () => {
  const { query } = router.currentRoute.value;
  const { id, action } = query;
  queryParams.entrustContractId = id;
  queryQualityParams.entrustContractId = id;
  actionRef.value = action as any;
}

/**
 * @function
 * @desc 加载质控
 */
const loadQualityList = async () => {
  qualityLoading.value = true;

  try {
    const payload = {
      ...queryQualityParams
    };

    const { list: dataList, total: totalValue } = await QualityListApis.getQualityControlList(payload);
    qualityList.value = dataList.map(item => {
      const { frequency, cycle, sampleTypeId, qualityControlSampleTypeId } = item;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);
      const qualityTarget = aualityTypeOptions.value.find(quality => Number(quality.value) === Number(qualityControlSampleTypeId));

      return {
        ...item,
        sampleTypeFormat: target?.label || sampleTypeId,
        qualityControlSampleTypeFormat: qualityTarget?.label || qualityControlSampleTypeId,
        cycleFormat: `第${cycle}周期`,
        frequencyFormat: `第${frequency}频次`
      };
    });

    qualityTotal.value = totalValue;
  } finally {
    qualityLoading.value = false;
  }
}

/** 搜索按钮操作 */
const handleQueryQuality = () => {
  loadQualityList();
}

/** 重置按钮操作 */
const resetQueryQuality = () => {
  queryFormQualityRef.value.resetFields();
  updateQueryParams();
  handleQueryQuality();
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
const handleSampleDetailFormAction = (action: 'add' | 'edit' | 'close', record?: any) => {
  if (action === 'add') {
    /** 新增 */
    sampleDetailFormProps.value = {
      entrust: entrustDetail.value,
      record: null,
      show: true,
      title: '新增采样信息',
      action: 'add'
    };
  } else if (action === 'edit') {
    /** 编辑 */
    sampleDetailFormProps.value = {
      entrust: entrustDetail.value,
      record,
      show: true,
      title: '编辑采样信息',
      action: 'edit'
    };
  } else if (action === 'close') {
    /** 关闭弹窗 */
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
 * @desc 针对质控信息做操作
 */
const handleQualityFormAction = (action: 'add' | 'edit' | 'close', record?: any) => {
  if (action === 'add') {
    /** 清空选择的客户 */
    qualityFormProps.value = {
      record,
      show: true,
      title: '新增质控信息',
      action: 'add'
    };
  } else if (action === 'edit') {
    qualityFormProps.value = {
      record: {
        ...record,
        qualityId: record.id
      },
      show: true,
      title: '编辑质控信息',
      action: 'edit'
    };
  } else if (action === 'close') {
    /** 关闭弹窗 */
    qualityFormProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成质控弹窗
 */
const handleCompleteQualityForm = () => {
  handleQualityFormAction('close');
  loadQualityList();
}

/**
 * @function
 * @desc 删除质控
 */
const handleDeleteQuality = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除当前质控?`, '提示');
    
    QualityListApis.deletQualityControl(record.id).then(() => {
      message.success('删除成功');
      loadQualityList();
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

  const aualityTypePayload = {
    dictType: 'auality_control_sample_type',
    pageNo: 1,
    pageSize: 50
  };

  return new Promise((resolve) => {
    Promise.all([
      SampleTypeApis.getSampleTypeList(sampleTypePayload),
      DictDataApi.getDictDataPage(aualityTypePayload),
    ]).then(res => {
      const [sampleTypeRes, aualityTypeRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      flatSampleTypeOptions.value = flatSampleTypeTree(sampleTypeRes.list);
      aualityTypeOptions.value = aualityTypeRes.list.map(i => ({
        ...i,
        value: Number(i.value)
      }));

      resolve('');
    });
  });
}

onMounted(() => {
  updateQueryParams();
  getEntrustDetail();
  loadDictData().then(() => {
    getList();
    loadQualityList();
  });
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>