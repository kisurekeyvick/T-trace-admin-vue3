<template>
  <div class="MeasurePoints">
    <ContentWrap>
      <el-form
        ref="queryFormRef"
        :inline="true"
        :model="queryParams"
        label-width="100px"
      >
        <el-form-item label="样品种类" prop="sampleTypeId">
          <el-tree-select
            v-model="queryParams.sampleTypeId"
            :data="sampleTypeOptions"
            check-strictly
            filterable
            clearable
            :render-after-expand="false"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item label="测点名称" prop="detectionName">
          <el-input
            v-model="queryParams.detectionName"
            class="!w-240px"
            clearable
            placeholder="请输入测点名称"
          />
        </el-form-item>
        <el-form-item label="周期" prop="cycle">
          <el-input-number 
            v-model="queryParams.cycle" 
            controls-position="right" 
            class="!w-240px"
            clearable
            placeholder="请输入周期"
          />
        </el-form-item>
        <el-form-item label="数据状态" prop="dataStatus">
          <el-select 
            v-model="queryParams.dataStatus" 
            filterable
            clearable class="!w-240px" 
            placeholder="请选择"
          >
            <el-option
              v-for="dict in getStrDictOptions(DICT_TYPE.Sample_Plan_Data_Status)"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <Icon class="mr-5px" icon="ep:search" />
            搜索
          </el-button>
          <el-button @click="resetQuery">
            <Icon class="mr-5px" icon="ep:refresh" />
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </ContentWrap>
    

    <!-- 列表 -->
    <ContentWrap>
      <el-table 
        v-loading="loading"
        :data="list"
        :width="1400"
        stripe
      >
        <el-table-column align="left" type="selection" width="55" />
        <el-table-column align="left" fixed width="200" show-overflow-tooltip label="样品编号" prop="detectionSampleCode" />
        <el-table-column align="left" min-width="150" label="测点名称" prop="detectionName" />
        <el-table-column align="left" min-width="150" label="采样频次" prop="frequencyFormat" />
        <!-- <el-table-column align="left" min-width="150" label="属性" prop="attribute" /> -->
        <el-table-column align="left" min-width="150" label="周期" prop="cycleFormat" />
        <el-table-column align="left" min-width="150" label="数据状态" prop="dataStatus">
          <template #default="scope">
            <dict-tag :type="DICT_TYPE.Sample_Plan_Data_Status" :value="scope.row.dataStatus" />
          </template>
        </el-table-column>
        <el-table-column align="left" min-width="150" label="样品类别" prop="sampleTypeFormat">
          <template #default="scope">
            <el-tag>{{ scope.row.sampleTypeFormat }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="left" min-width="350" label="检测因子" prop="detectionFactorList">
          <template #default="scope">
            <template v-for="(detectionFactor, index) in scope.row.detectionFactorList" :key="index">
              <el-tag class="elTag">{{ detectionFactor }}</el-tag>
            </template>
          </template>
        </el-table-column>
        <el-table-column 
          v-if="actionRef === 'edit'"
          fixed="right" 
          label="操作" 
          align="center" 
          prop="type"
          width="100"
        >
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleSampleAction('add', scope.row)">
              生成采样单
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

      <template v-if="orderModalProps.show">
        <SampleManageOrderDetailDialog 
          :title="orderModalProps.title"
          :record="orderModalProps.record"
          :action="orderModalProps.action"
          :samplePlanDetail="samplePlanDetail"
          :flatSampleTypeOptions="flatSampleTypeOptions"
          @close="handleSampleAction('close')"
          @complete="handleCompleteSampleDetailForm"
        />
      </template>
    </ContentWrap>
  </div>
</template>
<script lang="ts" setup>
import * as apis from '@/api/entrust/entrustSample/index';
import * as SamplePlanApis from '@/api/sample/plan/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import type { FormInstance } from 'element-plus';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import SampleManageOrderDetailDialog from './components/SampleManageOrderDetailDialog/index.vue';
import { useRouter } from 'vue-router';
import { cloneDeep } from 'lodash-es';
import type { IOptions, IListItem } from './config';

const message = useMessage();
const router = useRouter();

/** 采样信息 */
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryFormRef = ref<FormInstance>();
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  /** 测点名称 */
  detectionName: '',
  /** 样品种类 */
  sampleTypeId: '',
  /** 数据状态 */
  dataStatus: '',
  /** 周期 */
  cycle: undefined,
  /** 委托单ID */
  entrustContractId: ''
});
const actionRef = ref<string>('');

/** 采样计划信息 */
const samplePlanId = ref<string>('');
const samplePlanDetail = ref<any>({});


/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);
const flatSampleTypeOptions = ref<IOptions>([]);
/** 采样点位 */
const pointLocationOptions = ref<any[]>([]);
/** 检测因子选项 */
const detectionFactorOptions = ref<IOptions>([]);

/** 采样单弹窗 */
const orderModalProps = ref<{
  show: boolean
  title: string
  action: 'add' | 'edit'
  record: any
}>({
  show: false,
  title: '',
  action: 'add',
  record: null
});

/**
 * @function
 * @desc 查询
 */
const handleQuery = () => {
  getList();
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef?.value?.resetFields();
  getList();
}

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  try {
    const payload = {
      ...queryParams,
    };
    
    const { list: dataList, total: totalValue } = await apis.getEntrustSampleDetailList(payload);
    list.value = dataList.map(item => {
      const { frequency, cycle, sampleTypeId, products } = item;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);
      const detectionFactorList = (products || []).map(i => i.detectionFactors[0]['detectionName']);

      return {
        ...item,
        sampleTypeFormat: target?.label || sampleTypeId,
        cycleFormat: `第${cycle}周期`,
        frequencyFormat: `第${frequency}频次`,
        detectionFactorList
      }
    });

    total.value = totalValue;
  } finally {
    loading.value = false;
  }
}

/**
 * @function
 * @desc 针对采样单做操作
 */
const handleSampleAction = (action: 'add' | 'edit' | 'close', record?: any) => {
  if (action === 'add') {
    orderModalProps.value = {
      show: true,
      title: '生成采样单',
      action: 'add',
      record
    };
  }  else if (action === 'close') {
    orderModalProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成配置采样信息
 */
const handleCompleteSampleDetailForm = () => {
  handleSampleAction('close');
  getList();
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
      SampleTypeApis.getSampleTypeList(sampleTypePayload),
    ]).then(res => {
      const [sampleTypeRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      flatSampleTypeOptions.value = flatSampleTypeTree(sampleTypeRes.list);

      resolve('');
    });
  });
}

/**
 * @function
 * @desc 更新tab信息
 */
const updateTabInfoByRouteQuery = () => {
  const { query } = router.currentRoute.value;
  const { entrustId, action, samplePlanId: samplePlanIdValue } = query as any;
  queryParams.entrustContractId = entrustId;
  actionRef.value = action;
  samplePlanId.value = samplePlanIdValue;
}

/**
 * @function
 * @desc 加载采样计划详情
 */
// const getSamplePlanDetail = () => {
//   SamplePlanApis.getSamplePlan({
//     id: samplePlanId.value
//   }).then(res => {
//     if (res) {
//       samplePlanDetail.value = res;
//     }
//   });
// }

onMounted(() => {
  updateTabInfoByRouteQuery();
  // getSamplePlanDetail();
  loadDictData().then(() => {
    getList();
  });
})
</script>
<script lang="ts">
export default { name: 'MeasurePoints' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>