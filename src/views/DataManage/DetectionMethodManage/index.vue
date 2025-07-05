<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    > 
      <el-form-item label="分析方法" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="是否在用" prop="enable">
        <el-select 
          v-model="queryParams.enable" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in isUseOptions"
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
          type="primary"
          plain
          @click="handleAdd">
          <Icon class="mr-5px" icon="ep:plus" />
          新增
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
      <el-table-column align="left" min-width="500" show-overflow-tooltip label="分析方法名称" prop="name" />
      <el-table-column align="left" label="在用" prop="enableFormat" />
      <el-table-column align="left" label="计量认证" prop="cmaFormat" />
      <el-table-column align="left" label="实验室认可" prop="laboratoryAccreditationFormat" />
      <el-table-column align="left" label="是否默认" prop="defaultFlagFormat" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="100"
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

    <template v-if="detectionMethodProps.show">
      <DetectionMethodDialog 
        :record="detectionMethodProps.record"
        :action="detectionMethodProps.action"
        :title="detectionMethodProps.title"
        :boolOptions="isUseOptions"
        @close="handleCloseDetectionMethod"
        @complete="handleCompleteDetectionMethod"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/data/detectionMethod/index';
import DetectionMethodDialog from '@/views/DataManage/DetectionMethodManage/components/DetectionMethodDialog/index.vue';
import { getIsUseOptions, boolList } from './config';
import type { IListItem, IOptions } from './config';
import { cloneDeep } from 'lodash-es';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  enable: '',
})
const queryFormRef = ref() // 搜索的表单

const isUseOptions = ref<IOptions>(getIsUseOptions())

/** 分析方法表单弹窗 */
const detectionMethodProps = ref<{
  show: boolean
  record: any
  action: 'add' | 'edit'
  title: string
}>({
  show: false,
  record: null,
  action: 'add',
  title: '',
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const payload = {
      ...queryParams
    };
    const { list: dataList, total: totalValue } = await apis.getDetectionMethodList(payload);
    list.value = dataList.map(item => {
      const { enable, cma, laboratoryAccreditation, defaultFlag } = item;
      return {
        ...item,
        enableFormat: boolList[enable] || '',
        cmaFormat: boolList[cma] || '',
        laboratoryAccreditationFormat: boolList[laboratoryAccreditation] || '',
        defaultFlagFormat: boolList[defaultFlag] || '',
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
 * @desc 新增
 */
const handleAdd = () => {
  detectionMethodProps.value = {
    show: true,
    record: null,
    action: 'add',
    title: '新增检测方法'
  };
}

/**
 * @function
 * @desc 查看详情
 */
const handleEdit = (record) => {
  detectionMethodProps.value = {
    show: true,
    record: cloneDeep(record),
    action: 'edit',
    title: '修改检测方法'
  };
}

/**
 * @function
 * @desc 关闭分析方法
 */
const handleCloseDetectionMethod = () => {
  detectionMethodProps.value.show = false;
}

/**
 * @function
 * @desc 完成分析方法
 */
const handleCompleteDetectionMethod = () => {
  handleCloseDetectionMethod();
  handleQuery();
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除当前记录?`, '提示');
    
    apis.deleteDetectionMethod(record.id).then(() => {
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