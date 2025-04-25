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
      <el-form-item label="采样单号" prop="sampleOrder">
        <el-input
          v-model="queryParams.sampleOrder"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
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
          type="datetimerange"
          class="!w-350px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>

      <el-form-item label="项目名称" prop="projectName">
        <el-input
          v-model="queryParams.projectName"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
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
          @keyup.enter="handleQuery"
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
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table 
      v-loading="loading"
      :data="list"
      :width="1400"
    >
      <el-table-column align="left" min-width="150" label="采样单号" prop="projectName" />
      <el-table-column align="left" min-width="150" label="项目名称" prop="entrustOrganization" />
      <el-table-column align="left" min-width="150" label="被测单位" prop="entrustOrganization" />
      <el-table-column align="left" min-width="150" label="测点名称" prop="entrustOrganization" />
      <el-table-column align="left" min-width="150" label="周期" prop="entrustOrganization" />
      <el-table-column align="left" min-width="150" label="属性" prop="entrustOrganization" />
      <el-table-column align="left" min-width="150" label="采样日期" prop="entrustOrganization" />
      <el-table-column align="left" min-width="150" label="采样状态" prop="entrustOrganization" />
      <el-table-column align="left" min-width="150" label="采样员" prop="entrustOrganization" />
      <el-table-column align="left" min-width="150" label="审核状态" prop="entrustOrganization" />
      <el-table-column align="left" min-width="150" label="审核人员" prop="entrustOrganization" />
      <el-table-column align="left" min-width="350" label="退回备注" prop="remark" />
      <el-table-column 
        label="操作" 
        align="center" 
        prop="type"
        width="180"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleTag(scope.row)">
            标签
          </el-button>
          <el-button link type="primary" size="small" @click="handleViewSample(scope.row)">
            采样单
          </el-button>
          <el-button link type="primary" size="small" @click="handleSubmitSample(scope.row)">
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
import * as apis from '@/api/metric/entity/index';
import dayjs from 'dayjs';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import { pick } from 'lodash-es';
import type { IListItem, IOptions } from './config';

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  projectName: '',
  entrustOrganization: '',
  type: '',
  entrustDate: '',
  sampleTypeId: '',
  subject: '',
});
const queryFormRef = ref() // 搜索的表单

/** 审核状态 */
const auditStatusOptions = ref<IOptions>([]);
/** 采样状态 */
const sampleStatusOptions = ref<IOptions>([]);
/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);
const flatSampleTypeOptions = ref<IOptions>([]);

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const otherPayload = {};
    const { detectionTime } = queryParams;
    if (Array.isArray(detectionTime) && detectionTime.length > 0) {
      const [start, end] = detectionTime;
      Object.assign(otherPayload, {
        startTime: dayjs(start).format('YYYY-MM-DD HH:mm:ss'),
        endTime: dayjs(end).format('YYYY-MM-DD HH:mm:ss'),
      });
    }
    const payload = {
      ...pick(queryParams, ['detectionTime']),
      ...otherPayload,
    };
    const data: IListItem[] = await apis.getEntityList(payload);
    list.value = data.map(item => {
      const { sampleTypeId } = item;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);

      return {
        ...item,
        sampleTypeFormat: target?.label || sampleTypeId,
      };
    });
    total.value = data.length;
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

const handleTag = (record: any) => {

}

const handleViewSample = (record: any) => {

}

const handleSubmitSample = (record: any) => {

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