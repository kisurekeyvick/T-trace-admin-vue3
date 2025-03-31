<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    > 
      <el-form-item label="仪器名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="型号规格" prop="modelNumber">
        <el-input
          v-model="queryParams.modelNumber"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="仪器编号" prop="deviceCode">
        <el-input
          v-model="queryParams.deviceCode"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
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
        <el-button @click="handleExport">
          <Icon class="mr-5px" icon="ep:download" />
          导出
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
      <el-table-column align="left" label="仪器名称" prop="name" />
      <el-table-column align="left" label="型号规格" prop="modelNumber" />
      <el-table-column align="left" label="仪器编号" prop="deviceCode" />

      <el-table-column align="left" label="测试因子" prop="detectionFactor" />
      <el-table-column align="left" label="样品编号" prop="sampleCodes" />
      
      <el-table-column align="left" label="使用时间" prop="useTimeFormat" />
      <el-table-column align="left" label="使用地点" prop="useLocation" />
      <el-table-column align="left" label="环境条件" prop="environmentCondition" />
      
      <el-table-column align="left" label="使用人" prop="userName" />
      <el-table-column align="left" label="使用前" prop="useBefore" />
      <el-table-column align="left" label="使用后" prop="useAfter" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleView(scope.row)">
            查看详情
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
import * as apis from '@/api/apparatus/sampleUse/index';
import dayjs from 'dayjs';
import { cloneDeep, omit, pick } from 'lodash-es';
import type { IListItem } from './config';
import { getRecordTypeOptions } from './config';

const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  operationTime: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const otherPayload = {};
    const { operationTime } = queryParams;
    if (Array.isArray(operationTime) && operationTime.length > 0) {
      const [start, end] = operationTime;
      Object.assign(otherPayload, {
        startTime: dayjs(start).format('YYYY-MM-DD HH:mm:ss'),
        endTime: dayjs(end).format('YYYY-MM-DD HH:mm:ss'),
      });
    }
    const payload = {
      ...omit(queryParams, ['operationTime']),
      ...otherPayload
    };
    const { list: dataList, total: totalValue } = await apis.getInstrumentUseList(payload);
    list.value = dataList.map(item => {
      const { useTime } = item;
      return {
        ...item,
        useTimeFormat: useTime ? dayjs(useTime).format('YYYY-MM-DD') : useTime
      }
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
 * @desc 查看详情
 */
const handleView = (record) => {

}

/**
 * @function
 * @desc 删除
 */
// const handleDelete = async (record) => {
//   try {
//     // 删除的二次确认
//     await message.confirm(`是否确认删除当前记录?`, '提示');
    
//     sampleApis.deleteSample(record.id).then(() => {
//       message.success('删除成功');
//       getList();
//     });
//   } catch {}
// }

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>