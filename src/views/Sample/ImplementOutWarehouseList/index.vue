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
      <el-form-item label="项目名称" prop="projectName">
        <el-input
          v-model="queryParams.projectName"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="采样单号" prop="sampleCode">
        <el-input
          v-model="queryParams.sampleCode"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="操作人" prop="operator">
        <el-input
          v-model="queryParams.operator"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="入库时间" prop="time">
        <el-date-picker
          v-model="queryParams.time"
          type="daterange"
          class="!w-240px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD"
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
        <el-button @click="handleAdd">
          <Icon class="mr-5px" icon="ep:plus" />
          出库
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
      <el-table-column align="left" fixed label="仪器名称" prop="projectName" />
      <el-table-column align="left"  label="仪器型号" prop="subjectName" />
      <el-table-column align="left"  label="仪器编号" prop="entrustOrganization" />
      <el-table-column align="left"  label="检测项目" prop="entrustDateFormat" />
      <el-table-column align="left"  label="采样单号" prop="typeFormat" />
      <el-table-column align="left"  label="入库时间" prop="typeFormat" />
      <el-table-column align="left"  label="操作人" prop="typeFormat" />
      <el-table-column align="left" min-width="250" label="备注" prop="remark" />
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
import * as apis from '@/api/sample/plan/index';
import dayjs from 'dayjs';
import { useRouter } from 'vue-router';
import { omit } from 'lodash-es';
import type { IListItem, IOptions } from './config';

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  projectName: '',
  sampleCode: '',
  operator: '',
  time: []
});
const queryFormRef = ref() // 搜索的表单

const router = useRouter();

/**
 * @function
 * @desc format请求的查询参数
 */
const getTimeQueryStr = (source) => {
  if (Array.isArray(source) && source.length > 0) {
    const [start, end] = source;
    return `${dayjs(start).format('YYYY-MM-DD 00:00:00')},${dayjs(end).format('YYYY-MM-DD 23:59:59')}`
  } else {
    return '';
  }
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { entrustDate } = queryParams;
    const payload = {
      ...omit(queryParams, ['entrustDate']),
      entrustDate: getTimeQueryStr(entrustDate),
    };
    const { list: dataList, total: totalValue } = await apis.getSamplePlanList(payload);
    list.value = dataList.map(item => {
      return {
        ...item,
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

/** 添加 */
const handleAdd = () => {
  router.push(`/sample/implement/warehouseFormPage?action=outWarehouse`);
}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>