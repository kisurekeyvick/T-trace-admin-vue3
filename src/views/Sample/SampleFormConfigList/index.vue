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
      <el-form-item label="来源" prop="source">
        <el-select v-model="queryParams.source" class="!w-240px" placeholder="请选择状态">
          <el-option
            v-for="dict in sourceOptions"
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
      <el-table-column align="left" fixed  label="模版名称" prop="templateName" />
      <el-table-column align="left" label="样品编号" prop="companyName" />
      <el-table-column align="left" label="检测因子" prop="companyName" />
      <el-table-column align="left" label="测点" prop="companyName" />
      <el-table-column align="left" label="频次" prop="companyName" />
      <el-table-column align="left" label="计划采样时间" prop="companyName" />
      <el-table-column align="left" label="实际采样时间" prop="companyName" />
      <el-table-column align="left" label="测试结果" prop="companyName" />
      <el-table-column align="left" label="测试期间气象条件" prop="companyName" />
      <el-table-column 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
            编辑
          </el-button>
          <el-button link type="primary" size="small" @click="handleEditForm(scope.row)">
            表单配置
          </el-button>
          <el-button link type="primary" size="small" @click="handleDelete(scope.row)">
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
import dayjs from 'dayjs';
import { cloneDeep, pick } from 'lodash-es';
import type { IListItem } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  source: 'COMET',
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { source } = queryParams;
    const payload = {
      ...pick(queryParams, ['pageNo', 'pageSize']),
      ...source && { source }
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

/**
 * @function
 * @desc 编辑
 */
const handleEdit = (record) => {
  
}

/**
 * @function
 * @desc 编辑表单
 */
const handleEditForm = (record) => {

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