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
      <el-form-item label="资质名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="关键词" prop="description">
        <el-input
          v-model="queryParams.description"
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
          新增资质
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
      <el-table-column align="left" fixed width="200" label="资质名称" prop="name" />
      <el-table-column align="left" label="资质说明" prop="description" />
      <el-table-column align="left" label="资质证明" prop="pictures" />
      <el-table-column align="left" label="创建时间" prop="createTimeFormat" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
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

    <template v-if="staffFormProps.show">
        <QualificationFormDialog 
          :record="staffFormProps.record"
          :title="staffFormProps.title"
          :action="staffFormProps.action"
          @close="handleCancelStaffForm"
          @complete="handleCompleteStaffForm"
        />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/organization/qualification/index';
import dayjs from 'dayjs';
import QualificationFormDialog from '@/views/Organization/QualificationManage/components/QualificationFormDialog/index.vue';
import { cloneDeep, pick } from 'lodash-es';
import type { IListItem } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  description: ''
})
const queryFormRef = ref() // 搜索的表单

/** 资质表单弹窗 */
const staffFormProps = ref<{
  show: boolean
  record: any
  title: string
  action: 'add' | 'edit'
}>({
  show: false,
  record: null,
  title: '',
  action: 'add'
});

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { name, description } = queryParams;
    const payload = {
      ...pick(queryParams, ['pageNo', 'pageSize']),
      name, description
    };
    const { list: dataList, total: totalValue } = await apis.getQualificationList(payload);
    
    list.value = dataList.map(item => {
      return {
        ...item,
        createTimeFormat: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm') : '-'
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
 * @desc 添加资质
 */
const handleAdd = () => {
  staffFormProps.value = {
    show: true,
    record: null,
    title: '新增资质',
    action: 'add'
  };
}

/**
 * @function
 * @desc 编辑资质
 */
const handleEdit = (record) => {
  staffFormProps.value = {
    show: true,
    record: cloneDeep(record),
    title: '编辑资质',
    action: 'edit'
  };
}

/**
 * @function
 * @desc 取消表单编辑
 */
const handleCancelStaffForm = () => {
  staffFormProps.value.show = false;
}

/**
 * @function
 * @desc 完成资质表单编辑
 */
const handleCompleteStaffForm = () => {
  handleCancelStaffForm();
  getList();
}


/**
 * @function
 * @desc 删除
 */
 const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 ${record.userName ? record.userName : '当前资质'} ?`, '提示');
    
    apis.deleteQualification(record.id).then(() => {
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
<style lang="scss" scoped>
@import url('./index.scss');
</style>