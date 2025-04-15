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
      <el-form-item label="任务名称" prop="name">
        <el-input
          v-model="queryParams.name"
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
      
      <!-- <el-form-item label="采样地点" prop="address">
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
      </el-form-item> -->
      
      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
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
        <el-button @click="handleAdd">
          <Icon class="mr-5px" icon="ep:plus" />
          新增任务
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
      <el-table-column align="left" fixed width="200" label="任务名称" prop="name" />
      <el-table-column align="left" label="任务状态" prop="statusFormat">
        <template #default="scope">
          <el-tag :type="scope.row.statusTag">{{ scope.row.statusFormat }}</el-tag>
        </template>
      </el-table-column>

      <!-- <el-table-column align="left" label="项目性质" prop="project" />
      <el-table-column align="left" label="被测单位" prop="company" />
      <el-table-column align="left" label="采样地点" prop="address" />
      <el-table-column align="left" label="采样仪器" prop="project" />
      <el-table-column align="left" label="采样仪器编号" prop="project" />
      <el-table-column align="left" label="采样员" prop="project" />
      <el-table-column align="left" label="校核者" prop="project" />
      <el-table-column align="left" label="审核者" prop="project" /> -->

      <el-table-column align="left" min-width="150" label="任务发布者" prop="project" />
      <el-table-column align="left" min-width="300" label="备注" prop="remark" />
      <el-table-column align="left" min-width="150" label="创建时间" prop="createTimeFormat" />
      <el-table-column
        fixed="right"  
        label="操作" 
        align="center" 
        prop="type"
        width="140"
      >
        <template #default="scope">
          <el-button link type="success" size="small" @click="handleView(scope.row)">
            查看
          </el-button>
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
import * as apis from '@/api/task/taskList/index';
import dayjs from 'dayjs';
import { useRouter } from 'vue-router';
import { cloneDeep, pick, omit } from 'lodash-es';
import { getTaskStatusList } from './config';
import type { IListItem, IOptions } from './config';

const message = useMessage();
const router = useRouter();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  status: '',
  createTime: undefined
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
    const { createTime } = queryParams;
    if (Array.isArray(createTime) && createTime.length > 0) {
      const [start, end] = createTime;
      Object.assign(otherPayload, {
        startTime: dayjs(start).format('YYYY-MM-DD HH:mm:ss'),
        endTime: dayjs(end).format('YYYY-MM-DD HH:mm:ss'),
      });
    }

    const payload = {
      ...omit(queryParams, ['createTime']),
      ...otherPayload
    };
    // statusOptions
    const { list: dataList, total: totalValue } = await apis.getDetectionList(payload);
    list.value = dataList.map(item => {
      const { status } = item;
      const statusTarget = statusOptions.value.find(i => String(i.value) === String(status))
      return {
        ...item,
        createTimeFormat: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm') : '-',
        statusTag: statusTarget ? statusTarget.tag : '',
        statusFormat: statusTarget ? statusTarget.label : '-'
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
 * @desc 新增任务
 */
const handleAdd = () => {
  router.push(`/task/launchTask`);
}

/**
 * @function
 * @desc 查看任务详情
 */
const handleView = (record: any) => {
  
}

/**
 * @function
 * @desc 编辑任务
 */
const handleEdit = (record) => {
  router.push(`/task/launchTask?taskId=${record.id}`);
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.name}" ?`, '提示');
    
    apis.deletTaskProject(record.id).then(() => {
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