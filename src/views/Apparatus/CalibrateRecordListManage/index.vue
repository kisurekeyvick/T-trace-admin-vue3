<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    > 
      <el-form-item label="仪器名称" prop="apparatusName">
        <el-input
          v-model="queryParams.apparatusName"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="使用人" prop="operator">
        <el-input
          v-model="queryParams.operator"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <!-- <el-form-item label="记录类型" prop="recordType">
        <el-select 
          v-model="queryParams.recordType" 
          class="!w-240px" clearable placeholder="请选择">
          <el-option
            v-for="dict in recordTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item> -->
      <el-form-item label="操作时间" prop="operationTime">
        <el-date-picker
          v-model="queryParams.operationTime"
          type="datetimerange"
          class="!w-350px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD HH:mm:ss"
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
    >
      <el-table-column align="left" fixed width="150" label="仪器名称" prop="apparatusName" />
      <el-table-column align="left" label="硬件编号" prop="hardwareCode" />
      <el-table-column align="left" label="使用人" prop="operator" />
      <el-table-column align="left" label="设定值" prop="operationProject" />
      <el-table-column align="left" label="校准值" prop="operationValue" />
      <el-table-column align="left" label="校准日期" prop="operationTimeFormat" />
      <el-table-column align="left" label="使用时间" prop="operationTimeFormat" />
      <el-table-column align="left" label="操作结果" prop="operationResult" />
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
          <el-button link type="primary" size="danger" @click="handleDelete(scope.row)">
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
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/metric/entity/index';
import * as sampleApis from '@/api/sample/record/index';
import * as recordApis from '@/api/apparatus/record/index';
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
  apparatusName: '',
  operator: '',
  // recordType: '',
  operationTime: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 记录类型 */
// const recordTypeOptions = ref<Array<{ label: string; value: string }>>(getRecordTypeOptions());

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
    const data: IListItem[] = await apis.getEntityList(payload);
    list.value = data.map(item => ({
      ...item,
    }));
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
 const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除当前记录?`, '提示');
    
    sampleApis.deleteSample(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>