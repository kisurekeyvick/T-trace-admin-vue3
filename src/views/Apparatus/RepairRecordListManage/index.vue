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
      <el-form-item label="型号规格" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="仪器编号" prop="name">
        <el-input
          v-model="queryParams.name"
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
        <el-button @click="handleAdd">
          <Icon class="mr-5px" icon="ep:plus" />
          新增
        </el-button>
        <el-button @click="handleExport">
          <Icon class="mr-5px" icon="ep:download" />
          导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table 
      v-loading="loading"
      :data="list"
      :width="1400"
    >
      <el-table-column align="left" label="仪器名称" prop="classify" />
      <el-table-column align="left" label="型号规格" prop="name" />
      <el-table-column align="left" label="仪器编号" prop="tags" />
      <el-table-column align="left" label="问题发现时间" prop="tags" />
      <el-table-column align="left" label="问题描述" prop="tags" />
      <el-table-column align="left" label="维修结束时间" prop="tags" />
      <el-table-column align="left" label="维修内容" prop="tags" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
            修改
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

    <template v-if="formDialogProps.show">
      <RepairFormDialog 
        :title="formDialogProps.title"
        :record="formDialogProps.record"
        :action="formDialogProps.action"
        @close="handleCancelFormDialog"
        @complete="handleCompleteFormDialog"
      />
    </template>
    
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/apparatus/classify/index';
import { cloneDeep, omit, pick } from 'lodash-es';
import RepairFormDialog from '@/views/Apparatus/RepairRecordListManage/components/RepairFormDialog/index.vue';
import type { IListItem } from './config';

const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  /** 分类 */
  classify: '',
  /** 名称 */
  name: '',
  /** 标签 */
  tags: []
});
const queryFormRef = ref();

/** 表单弹窗 */
const formDialogProps = ref<{
  show: boolean
  title: string
  record: any
  action: 'add' | 'edit'
}>({
  show: false,
  title: '',
  record: null,
  action: 'add'
})

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const payload = {
      ...queryParams
    };
    const data: IListItem[] = await apis.getClassifyList(payload);
    list.value = data.map(item => ({
      ...item,
    }));
    total.value = data.length;
  } finally {
    loading.value = false
  }
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/**
 * @function
 * @desc 导出维修记录
 */
const handleExport = () => {

}

/**
 * @function
 * @desc 新增维修记录
 */
const handleAdd = () => {
  Object.assign(formDialogProps.value, {
    show: true,
    title: '新增维修记录',
    record: null,
    action: 'add'
  })
}

/**
 * @function
 * @desc 编辑维修记录
 */
const handleEdit = (record) => {
  Object.assign(formDialogProps.value, {
    show: true,
    title: '编辑维修记录',
    record: cloneDeep(record),
    action: 'edit'
  })
}

/**
 * @function
 * @desc 取消表单
 */
const handleCancelFormDialog = () => {
  formDialogProps.value.show = false;
}

/**
 * @function
 * @desc 完成表单
 */
const handleCompleteFormDialog = () => {
  handleCancelFormDialog();
  handleQuery();
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除?`, '提示');
    
    apis.deleteClassify(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>