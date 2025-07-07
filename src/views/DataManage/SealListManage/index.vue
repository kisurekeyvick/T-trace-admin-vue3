<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item label="公章名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入公章名称"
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
        <el-button
          type="primary"
          plain
          @click="handleFormAction('add')"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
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
      <el-table-column align="left" label="公章名称" prop="name" />
      <el-table-column align="left" label="图片" prop="sealUrl" />
      <el-table-column align="left" label="归属部门" prop="departMentList" />
      <el-table-column align="left" label="备注" prop="remark" />
      <el-table-column
        label="创建时间"
        align="left"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column 
        label="操作" 
        align="center" 
        width="120px"
      >
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleFormAction('edit', scope.row)"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleFormAction('delete', scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <template v-if="sealFormProps.show">
      <SealFormDialog 
        :record="sealFormProps.record"
        :title="sealFormProps.title"
        :action="sealFormProps.action"
        :deptList="deptList"
        @close="handleFormAction('close')"
        @complete="handleCompleteSealForm"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime';
import * as apis from '@/api/data/dataSeal/index';
import * as DeptApi from '@/api/system/dept'
import { cloneDeep } from 'lodash-es';
import { defaultProps, handleTree } from '@/utils/tree'
import SealFormDialog from './components/SealFormDialog/index.vue';
import { debug } from 'console';

const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const list = ref<any[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
})

const queryFormRef = ref();

/** 部门 */
const deptList = ref<Tree[]>([]) 

/** 套餐 弹窗 */
const sealFormProps = ref<{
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
    const data = await apis.getDataSealList(queryParams)
    list.value = data.list.map(i => {
      return {
        ...i,
      }
    })
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await apis.deleteDataSeal(id)
    message.success('删除成功')
    // 刷新列表
    await getList()
  } catch {}
}

/**
 * @function
 * @desc 表单操作
 */
const handleFormAction = (action: 'add' | 'edit' | 'delete' | 'close', record?: any) => {
  if (action === 'add') {
    /** 新增 */
    sealFormProps.value = {
      show: true,
      title: '新增公章',
      record: null,
      action: 'add'
    };
  } else if (action === 'edit') {
    /** 编辑 */
    sealFormProps.value = {
      show: true,
      title: '编辑公章',
      record: cloneDeep(record),
      action: 'edit'
    };
  } else if (action === 'delete') {
    /** 删除 */
    handleDelete(record.id);
  } else if (action === 'close') {
    /** 关闭弹窗 */
    sealFormProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成公章操作
 */
const handleCompleteSealForm = () => {
  handleFormAction('close');
  handleQuery();
}

/**
 * @function
 * @desc 加载部门
 */
const loadDeptList = async () => {
  return new Promise((resolve) => {
    DeptApi.getSimpleDeptList().then(res => {
      deptList.value = handleTree(res);
      resolve('');
    })
  });
}

/** 初始化 **/
onMounted(() => {
  loadDeptList().then(() => {
    getList();
  });
})
</script>