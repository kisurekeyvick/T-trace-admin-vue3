<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="80px"
    >
      <el-form-item label="采样单号" prop="code">
        <el-input
          v-model="queryParams.code"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>

      <el-form-item 
        label="样品种类:"
        prop="queryParams.sampleTypeId"
      >
        <el-tree-select
          class="!w-240px"
          clearable
          v-model="queryParams.sampleTypeId"
          :data="sampleTypeOptions"
          check-strictly
          :render-after-expand="false"
          filterable
        />
      </el-form-item>

      <el-form-item label="采样日期" prop="sampleDate">
        <el-date-picker
          v-model="queryParams.sampleDate"
          type="daterange"
          class="!w-240px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD"
        />
      </el-form-item>

      <el-form-item label="项目名称" prop="projectName">
        <el-input
          v-model="queryParams.projectName"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>

      <el-form-item label="采样状态" prop="status">
        <el-select 
          v-model="queryParams.status" 
          filterable
          clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in sampleStatusOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="采样地点" prop="sampleLocation">
        <el-input
          v-model="queryParams.sampleLocation"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>

      <el-form-item label="审核状态" prop="auditStatus">
        <el-select 
          v-model="queryParams.auditStatus" 
          filterable
          clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in auditStatusOptions"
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
        <el-button 
          type="success"
          plain
          @click="handleSummaryAction('batchSubmit')"
          :disabled="multipleSelection.length === 0"
        >
          <Icon class="mr-5px" icon="ep:pointer" />
          批量交样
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
      @selection-change="handleSelectionChange"
      ref="multipleTableRef"
    >
      <el-table-column align="left" fixed type="selection" width="55" />
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="采样单号" prop="code" />
      <el-table-column align="left" width="200" show-overflow-tooltip label="项目名称" prop="projectName" />
      <el-table-column align="left" min-width="150" label="样品种类" prop="sampleTypeName" />
      <el-table-column align="left" width="200" show-overflow-tooltip label="被测单位" prop="entrustOrganization" />
      <el-table-column align="left" min-width="200" show-overflow-tooltip label="采样地点" prop="detectionName" />
      <el-table-column align="left" min-width="150" label="周期" prop="cycleFormat" />
      <!-- <el-table-column align="left" min-width="150" label="属性" prop="attribute" /> -->
      <el-table-column align="left" width="180" label="采样日期" prop="samplingDate" :formatter="dateFormatter2" />
      <el-table-column align="left" min-width="150" label="采样状态" prop="samplingStatus">
        <template #default="scope">
          <el-tag :type="scope.row.samplingStatusTagType">{{ scope.row.samplingStatusFormat }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="150" show-overflow-tooltip label="采样员" prop="samplingUserName" />
      <el-table-column align="left" min-width="150" label="审核状态" prop="auditStatus">
        <template #default="scope">
          <el-tag :type="scope.row.auditStatusTagType">{{ scope.row.auditStatusFormat }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="150" show-overflow-tooltip label="审核人员" prop="auditorUserName" />
      <el-table-column align="left" min-width="300" label="备注" prop="remark" />
      <el-table-column 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
        fixed="right"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleSummaryAction('tag', scope.row)">
            标签
          </el-button>
          <el-button link type="primary" size="small" @click="handleSummaryAction('view', scope.row)">
            采样单
          </el-button>
          <el-button link type="success" size="small" @click="handleSummaryAction('submit', scope.row)">
            交样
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
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/sample/order/index';
import dayjs from 'dayjs';
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import { pick, omit } from 'lodash-es';
import { ElTable } from 'element-plus';
import { getAuditStatusOptions, getAuditStatusList, getSamplingStatusOptions, getSamplingStatusList } from './config';
import type { IListItem, IOptions } from './config';

const router = useRouter();
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  code: '',
  sampleTypeId: '',
  sampleDate: [],
  projectName: '',
  status: '',
  sampleLocation: '',
  auditStatus: '',
});
const queryFormRef = ref() // 搜索的表单

/** 审核状态 */
const auditStatusOptions = ref<IOptions>(getAuditStatusOptions());
/** 采样状态 */
const sampleStatusOptions = ref<IOptions>(getSamplingStatusOptions());
/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);
const flatSampleTypeOptions = ref<IOptions>([]);

/**
 * @function
 * @desc 样品table多选选择
 */
const multipleSelection = ref<any[]>([]);
const multipleTableRef = ref<InstanceType<typeof ElTable>>();
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const otherPayload = {};
    const { sampleDate } = queryParams;
    if (Array.isArray(sampleDate) && sampleDate.length > 0) {
      const [start, end] = sampleDate;
      Object.assign(otherPayload, {
        startTime: dayjs(dayjs(start).format('YYYY-MM-DD 00:00:00')).valueOf(),
        endTime: dayjs(dayjs(end).format('YYYY-MM-DD 23:59:59')).valueOf(),
      });
    }
    const payload = {
      ...omit(queryParams, ['sampleDate']),
      ...otherPayload
    };
    const { list: dataList, total: totalValue } = await apis.getSampleOrderSummaryList(payload);
    list.value = dataList.map(item => {
      const { sampleTypeId, cycle, samplingStatus, auditStatus } = item;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);

      return {
        ...item,
        sampleTypeFormat: target?.label || sampleTypeId,
        cycleFormat: `第${cycle}周期`,
        samplingStatusTagType: getSamplingStatusList[samplingStatus]['tagType'],
        samplingStatusFormat: getSamplingStatusList[samplingStatus]['label'],
        auditStatusTagType: getAuditStatusList[auditStatus]['tagType'],
        auditStatusFormat: getAuditStatusList[auditStatus]['label'],
      };
    });
    total.value = totalValue;
  } finally {
    loading.value = false
  }
}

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
 * @desc 汇总操作
 */
const handleSummaryAction = async (action: 'view' | 'tag' | 'submit' | 'batchSubmit', record?: any) => {
  if (action === 'submit') {
    /** 交样 */
    await message.confirm(`是否确认交样?`, '提示');
    /** TODO: 接口联调 */
    message.success('交样成功');
    handleQuery();
  } else if (action === 'view') {
    /** 采用单预览 */
    router.push(`/sample/plan/sampleOrderSummaryFormPage?orderId=${record.id}`);
  } else if (action === 'tag') {
    /** 标签 */
    router.push(`/sample/plan/sampleOrderSummaryTagPage?orderId=${record.id}`);
  } else if (action === 'batchSubmit') {
    /** 批量交样 */
    /** TODO: 接口联调 */
    await message.confirm(`是否确认批量交样?`, '提示');
    message.success('交样成功');
    multipleSelection.value = [];
    multipleTableRef?.value?.clearSelection();
    handleQuery();
  }
}

/**
 * @function
 * @desc 加载基础词典相关信息数据
 */
const loadDictData = () => {
  const samplePayload = {
    pageNo: 1,
    pageSize: -1
  };

  return new Promise((resolve) => {
    Promise.all([
      SampleTypeApis.getSampleTypeList(samplePayload),
    ]).then(res => {
      const [sampleTypeRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      flatSampleTypeOptions.value = flatSampleTypeTree(sampleTypeRes.list);

      resolve('');
    });
  });
}

/** 初始化 **/
onMounted(() => {
  loadDictData().then(() => {
    getList();
  });
})
</script>