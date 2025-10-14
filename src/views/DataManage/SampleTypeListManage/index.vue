<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    > 
      <el-form-item label="关键字" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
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
      row-key="id"
      border
      :width="1400"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
    >
      <el-table-column prop="name" min-width="150" label="样品种类" />
      <el-table-column prop="sort" min-width="100" label="权重"  />
      <el-table-column prop="frequency" min-width="100" label="默认频次"  />
      <el-table-column prop="createTimeFormat" width="180" label="创建时间" />
      <el-table-column prop="remark" min-width="250" show-overflow-tooltip label="备注" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
      >
        <template #default="scope">
          <template v-if="scope.row.layer === 1">
            <el-button link type="success" size="small" @click="handleAdd(scope.row)">添加</el-button>
          </template>
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button link type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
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

    <template v-if="sampleTypeFormDialogProps.show">
      <SampleTypeFormDialog 
        :record="sampleTypeFormDialogProps.record"
        :action="sampleTypeFormDialogProps.action"
        :title="sampleTypeFormDialogProps.title"
        :parentInfo="sampleTypeFormDialogProps.parentInfo"
        @close="handleCloseSampleTypeFormDialog "
        @complete="handleCompleteSampleTypeFormDialog"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/data/sampleType/index';
import dayjs from 'dayjs';
import SampleTypeFormDialog from '@/views/DataManage/SampleTypeListManage/components/SampleTypeFormDialog/index.vue';
import type { IListItem } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 样品表单弹窗 */
const sampleTypeFormDialogProps = ref<{
  show: boolean
  record: any
  action: 'add' | 'edit'
  title: string
  parentInfo?: {
    name: string
    id: number
    layer: number
  } | null
}>({
  show: false,
  record: null,
  action: 'add',
  title: '',
  parentInfo: null
});

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const payload = {
      ...queryParams
    };
    
    const { list: dataList, total: totalValue } = await apis.getSampleTypeList(payload);
    list.value = dataList.map(item => {
      const { children, name } = item;
      const nextChildren = children.map(child => ({
        ...child,
        parentInfo: {
          id: item.id,
          name,
          layer: 1
        },
        layer: 2,
        createTimeFormat: child.createTime ? dayjs(child.createTime).format('YYYY-MM-DD HH:mm') : '-',
      }))
      return {
        ...item,
        children: nextChildren,
        layer: 1,
        createTimeFormat: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm') : '-',
      }
    });
    total.value = totalValue;
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  getList();
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields();
  handleQuery();
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  if (Array.isArray(record.children) && record.children.length > 0) {
    message.warning('请先删除子类，再删除父类');
    return;
  }

  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.name}" ?`, '提示');
    
    apis.deletSampleType(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/**
 * @function
 * @desc 新增样品类型
 */
const handleAdd = (record?: any) => {
  if (!record) {
    sampleTypeFormDialogProps.value = {
      record: null,
      action: 'add',
      show: true,
      title: '新增样品类型',
      parentInfo: null
    };
  } else {
    sampleTypeFormDialogProps.value = {
      record: null,
      action: 'add',
      show: true,
      title: '新增样品类型',
      parentInfo: {
        id: record.id,
        layer: 1,
        name: record.name
      }
    };
  }
}

/**
 * @function
 * @desc 编辑样品类型
 */
const handleEdit = (record: any) => {
  const { parentInfo } = record;
  if (!parentInfo) {
    /** 编辑一级分类（一级分类是没有父级信息） */
    sampleTypeFormDialogProps.value = {
      record: record,
      action: 'edit',
      show: true,
      title: '编辑样品类型',
      parentInfo: null
    };
  } else if(parentInfo) {
    /** 编辑二级分类 */
    sampleTypeFormDialogProps.value = {
      record: record,
      action: 'edit',
      show: true,
      title: '编辑样品类型',
      parentInfo
    };
  }
}

/**
 * @function
 * @desc 关闭样品类型弹窗
 */
const handleCloseSampleTypeFormDialog = () => {
  sampleTypeFormDialogProps.value.show = false;
}

/**
 * @function
 * @desc 完成样品类型弹窗
 */
const handleCompleteSampleTypeFormDialog = () => {
  handleCloseSampleTypeFormDialog();
  getList();
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>