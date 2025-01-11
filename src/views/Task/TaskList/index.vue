<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item label="任务名称" prop="apparatusName">
        <el-input
          v-model="queryParams.apparatusName"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="任务状态" prop="status">
        <el-select v-model="queryParams.status" class="!w-240px" placeholder="请选择状态">
          <el-option
            v-for="dict in statusOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="采样地点" prop="address">
        <el-input
          v-model="queryParams.address"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="被测单位" prop="company">
        <el-input
          v-model="queryParams.company"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      
      <el-form-item label="采样日期" prop="updateTime">
        <el-date-picker
          v-model="queryParams.updateTime"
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
        <el-button @click="launchTask">
          <Icon class="mr-5px" icon="ep:plus" />
          发起任务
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
      <el-table-column align="left" fixed width="150" label="任务名称" prop="taskName" />
      <el-table-column align="left" label="任务状态" prop="status" />
      <el-table-column align="left" label="项目性质" prop="project" />
      <el-table-column align="left" label="被测单位" prop="company" />
      <el-table-column align="left" label="采样地点" prop="address" />
      <el-table-column align="left" label="采样仪器" prop="project" />
      <el-table-column align="left" label="采样仪器编号" prop="project" />
      <el-table-column align="left" label="任务发布者" prop="project" />
      <el-table-column align="left" label="采样员" prop="project" />
      <el-table-column align="left" label="校核者" prop="project" />
      <el-table-column align="left" label="审核者" prop="project" />
      <el-table-column align="left" label="采样日期" prop="project" />
      <el-table-column 
        label="操作" 
        align="center" 
        prop="type"
        width="250"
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
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/metric/entity/index';
import * as taskApis from '@/api/task/taskList/index';
import dayjs from 'dayjs';
import { cloneDeep, pick, omit } from 'lodash-es';
import { getTaskStatusList } from './config';
import type { IListItem, IOptions } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  apparatusName: '',
  address: '',
  company: '',
  status: '',
  updateTime: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 状态选项 */
const statusOptions = ref<IOptions>(getTaskStatusList());

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const otherPayload = {};
    const { updateTime } = queryParams;
    if (Array.isArray(updateTime) && updateTime.length > 0) {
      const [start, end] = updateTime;
      Object.assign(otherPayload, {
        startTime: dayjs(start).format('YYYY-MM-DD HH:mm:ss'),
        endTime: dayjs(end).format('YYYY-MM-DD HH:mm:ss'),
      });
    }

    const payload = {
      ...omit(queryParams, ['updateTime']),
      ...otherPayload
    };
    const data: IListItem[] = await apis.getEntityList(payload);
    list.value = data.map(item => ({
      ...item,
      updateTimeFormat: item.updateTime ? dayjs(item.updateTime).format('YYYY-MM-DD HH:mm') : '-'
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

const launchTask = () => {

}

/**
 * @function
 * @desc 删除
 */
 const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.companyName}" ?`, '提示');
    
    apis.deleteEntity(record.id).then(() => {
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