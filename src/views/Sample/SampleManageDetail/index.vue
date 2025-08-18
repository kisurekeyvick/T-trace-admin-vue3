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
            disabled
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
      <template v-if="multipleSelection.length > 0">
        <div class="tableOperations">
          <el-button type="primary" @click="handleSampleAction('addBatchSampleRemark')">采样备注</el-button>
          <el-button type="primary" @click="handleSampleAction('oneClickBuildSample')">一键生成采样单</el-button>
          <el-button type="primary" @click="handleSampleAction('addBatchBuildSample')">生成采样单</el-button>
        </div>
      </template>
      <template v-else>
        <div class="messageAlert">
          <el-alert title="您可以勾选列表项，进行批量操作" type="warning" :closable="false" />
        </div>
      </template>

      <el-table 
        v-loading="loading"
        :data="list"
        :width="1400"
        stripe
        @selection-change="handleSelectionChange"
        ref="multipleTableRef"
      >
        <el-table-column align="left" type="selection" :selectable="selectable" width="55" />
        <el-table-column align="left" fixed width="200" show-overflow-tooltip label="样品编号" prop="detectionSampleCode" />
        <el-table-column align="left" min-width="200" show-overflow-tooltip label="测点名称" prop="detectionName" />
        <el-table-column align="left" min-width="150" label="采样频次" prop="frequencyFormat" />
        <!-- <el-table-column align="left" min-width="150" label="属性" prop="attribute" /> -->
        <el-table-column align="left" min-width="150" label="周期" prop="cycleFormat" />
        <el-table-column align="left" min-width="150" label="数据状态" prop="isCreateFormat">
          <template #default="scope">
            <el-tag>{{ scope.row.isCreateFormat }}</el-tag>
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
          :entrustId="queryParams.entrustContractId"
          :sampleTypeId="queryParams.sampleTypeId"
          :title="orderModalProps.title"
          :recordList="orderModalProps.recordList"
          :action="orderModalProps.action"
          :samplePlanDetail="samplePlanDetail"
          :flatSampleTypeOptions="flatSampleTypeOptions"
          @close="handleSampleAction('close')"
          @complete="handleCompleteSampleDetailForm"
        />
      </template>

      <template v-if="sampleRemarkModalProps.show">
        <SampleRemarkDialog 
          title="采样备注"
          @close="handleSampleAction('closeBatchSampleRemark')"
          @complete="handleCompleteSampleRemark"
        />
      </template>
    </ContentWrap>
  </div>
</template>
<script lang="ts" setup>
import * as apis from '@/api/entrust/entrustSample/index';
import * as SampleOrderApis from '@/api/sample/order/index';
import * as SamplePlanApis from '@/api/sample/plan/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import type { FormInstance } from 'element-plus';
import { ElTable } from 'element-plus';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import SampleManageOrderDetailDialog from './components/SampleManageOrderDetailDialog/index.vue';
import SampleRemarkDialog from './components/SampleRemarkDialog/index.vue';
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
const samplePlanDetail = ref<any>({});

/**
 * @function
 * @desc 样品table多选选择
 */
const multipleSelection = ref<any[]>([]);
const multipleTableRef = ref<InstanceType<typeof ElTable>>();
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
}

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
  recordList: any[]
}>({
  show: false,
  title: '',
  action: 'add',
  recordList: []
});

/** 采样备注 */
const sampleRemarkModalProps = ref<{
  show: boolean
  data: any
}>({
  show: false, data: {}
});

/** TODO: 某一行，是否允许选中 */
const selectable = (row) => {
  return !row.readStatus
}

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
      qualityControl: false
    };
    
    const { list: dataList, total: totalValue } = await apis.getEntrustSampleDetailList(payload);
    list.value = dataList.map(item => {
      const { frequency, cycle, sampleTypeId, products, samplingOrderId } = item;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);
      const detectionFactorList = (products || []).map(i => i.detectionFactor['detectionName']);

      return {
        ...item,
        sampleTypeFormat: target?.label || sampleTypeId,
        cycleFormat: `第${cycle}周期`,
        frequencyFormat: `第${frequency}频次`,
        detectionFactorList,
        isCreateFormat: samplingOrderId ? '已创建采样单' : '未创建采样单'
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
const handleSampleAction = (
  action: 'add' | 'edit' | 'close' | 
          'addBatchSampleRemark' | 'closeBatchSampleRemark' |
          'oneClickBuildSample' | 
          'addBatchBuildSample', 
  record?: any
) => {
  if (action === 'add') {
    orderModalProps.value = {
      show: true,
      title: '生成采样单',
      action: 'add',
      recordList: [cloneDeep(record)]
    };
  }  else if (action === 'close') {
    orderModalProps.value.show = false;
  } else if (action === 'addBatchSampleRemark') {
    /** 展示 采样备注 */
    sampleRemarkModalProps.value = {
      show: true,
      data: multipleSelection.value.map(i => i.id)
    };
  } else if (action === 'closeBatchSampleRemark') {
    /** 关闭 采样备注 */
    sampleRemarkModalProps.value.show = false;
  } else if (action === 'oneClickBuildSample') {
    /** 一键生成采样单 */
  } else if (action === 'addBatchBuildSample') {
    /** 批量选择生成采样单 */
    const cycleList =  [...new Set(multipleSelection.value.map(item => item.cycle))];
    if (cycleList.length === 1) {
      orderModalProps.value = {
        show: true,
        title: '批量生成采样单',
        action: 'add',
        recordList: cloneDeep(multipleSelection.value)
      };
    } else {
      message.error('请选择相同周期的样品');
    }
  }
}

/**
 * @function
 * @desc 完成采样备注
 */
const handleCompleteSampleRemark = (data: any) => {
  handleSampleAction('closeBatchSampleRemark');
  
  /** TDDO: 接口联调 */
  message.success('备注成功');
  getList();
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
  const { entrustId, action, sampleTypeId } = query as any;
  Object.assign(queryParams, {
    entrustContractId: entrustId,
    sampleTypeId: Number(sampleTypeId)
  });
  actionRef.value = action;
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