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
      <el-form-item label="采样单号" prop="sampleCode">
        <el-input
          v-model="queryParams.sampleCode"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>
      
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
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
          class="!w-240px"
        >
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
      @selection-change="handleSelectionChange"
      ref="multipleTableRef"
    >
      <el-table-column align="left" fixed type="selection" width="55" />
      <el-table-column align="left" fixed width="180" show-overflow-tooltip label="样品单号" prop="code" />
      <el-table-column align="left" min-width="250" show-overflow-tooltip label="项目名称" prop="code" />
      <el-table-column align="left" min-width="200" show-overflow-tooltip label="测点名称" prop="detectionName" />
      <el-table-column align="left" min-width="150" label="样品类别" prop="sampleTypeFormat">
        <template #default="scope">
          <el-tag>{{ scope.row.sampleTypeFormat }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" width="180" label="采样日期" prop="date" :formatter="dateFormatter2" />
      <el-table-column align="left" width="180" label="交样日期" prop="date" :formatter="dateFormatter2" />
      <el-table-column align="left" min-width="180" show-overflow-tooltip label="接样人" prop="date" />
      <el-table-column align="left" width="180" label="接样时间" prop="date" :formatter="dateFormatter2" />
      <el-table-column align="left" min-width="150" label="状态" prop="status">
        <template #default="scope">
          <dict-tag :type="sampleStatusOptions" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column align="left" width="150" show-overflow-tooltip label="退回" prop="th" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="180"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleSampleAction('view', scope.row)">采样单</el-button>
          <el-button link type="primary" size="small" @click="handleSampleAction('receive', scope.row)">接样</el-button>
          <el-button link type="primary" size="small" @click="handleSampleAction('returnBack', scope.row)">回退</el-button>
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
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import { pick, omit } from 'lodash-es';
import { ElTable } from 'element-plus';
import type { IOptions } from './config';

const router = useRouter();
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  /** 项目编号 */
  sampleCode: '',
  /** 样品种类 */
  sampleTypeId: '',
  /** 采样日期 */
  sampleDate: '',
  /** 项目名称 */
  projectName: '',
  /** 接样日期 */
  sampleLocation: '',
});
const queryFormRef = ref() // 搜索的表单

/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);
const flatSampleTypeOptions = ref<IOptions>([]);

/** 样品状态 */
const sampleStatusOptions = ref([
  { label: '全部', value: '' },
  { label: '未接样', value: '1' },
  { label: '已接样', value: '2' },
]);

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
    const payload = {
      ...queryParams,
    };
    const { list: dataList, total: totalValue } = await Promise.resolve<any>({ list: [], total: 0 }) //apis.getSampleOrderSummaryList(payload);
    list.value = dataList.map(item => {
      const { sampleTypeId } = item;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);

      return {
        ...item,
        sampleTypeFormat: target?.label || sampleTypeId,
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
 * @desc 样品操作
 */
const handleSampleAction = async (action: 'view' | 'receive' | 'returnBack', record?: any) => {
  if (action === 'view') {
    /** 采用单预览 */
    router.push(`/sample/plan/sampleOrderSummaryFormPage?orderId=${record.id}`);
  } else if (action === 'receive') {
    /** 接样 */
  } else if (action === 'returnBack') {
    /** 退回 */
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
