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
            v-for="dict in categoryFormPropsDialog.sourceOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleImport">
          <Icon class="mr-5px" icon="ep:upload" />
          导入
        </el-button>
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
      row-key="id"
      default-expand-all
      :data="list"
    >
      <el-table-column align="left" fixed width="300" label="分类名称" prop="name" />
      <el-table-column align="left" width="100" label="来源" prop="source" >
        <template #default="scope">
          <el-tag type="primary">{{ scope.row.source }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" label="顺序" prop="sortOrder" />
      <el-table-column align="left" label="创建者" prop="creator" />
      <el-table-column align="left" label="更新者" prop="updater" />
      <el-table-column align="left" label="更新时间" prop="updateTimeFormat" width="150" />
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
          <el-button link type="primary" size="small" @click="handleDelete(scope.row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <!-- <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    /> -->
  </ContentWrap>

  <template v-if="categoryProps.show">
    <UploadCategory 
      @close="handleCloseUploadCategory"
      @complete="handleCompleteUploadCategory"
    />
  </template>

  <template v-if="categoryFormPropsDialog.show">
    <CategoryFormDialog
      :record="categoryFormPropsDialog.record"
      :action="categoryFormPropsDialog.action"
      :title="categoryFormPropsDialog.title"
      :sourceOptions="categoryFormPropsDialog.sourceOptions"
      :parentOptions="parentOptions"
      @close="handleCloseCategoryFormDialog"
      @complete="handleCompleteCategoryFormDialog"
    />
  </template>
</template>
<script lang="ts" setup>
import download from '@/utils/download'
import * as apis from '@/api/metric/category/index';
import CategoryFormDialog from '@/views/Metric/CategoryManage/components/CategoryFormDialog/index.vue';
import UploadCategory from '@/views/Metric/CategoryManage/components/UploadCategory/index.vue';
import { cloneDeep, pick } from 'lodash-es';
import dayjs from 'dayjs';
import { getSourceOptions } from './config';
import type { IListItem } from './config';

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

/** 指标上传 */
const categoryProps = ref<{
  show: boolean
}>({ show: false })

/** 表单弹窗 */
const categoryFormPropsDialog = ref<{
  show: boolean
  sourceOptions: Array<{ label: string; value: string }>
  record: any
  action: 'add' | 'edit'
  title: string
}>({ 
  show: false,
  sourceOptions: getSourceOptions(),
  record: null,
  action: 'add',
  title: ''
});
/** 父级选项 */
const parentOptions = ref<Array<{ label: string; value: string }>>([]);

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive({
  source: 'COMET',
  metricName: '',
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { source } = queryParams;
    const payload = {
      ...source && { source }
    };
    const data: IListItem[] = await apis.getCategoryList(payload);
    const formatData: IListItem[] = data.map(item => ({
      ...item,
      updateTimeFormat: item.updateTime ? dayjs(item.updateTime).format('YYYY-MM-DD HH:mm') : '-'
    }));
    const parentList = formatData.filter(item => !item.parentId);

    /** 更新父级选项 */
    parentOptions.value = parentList.map(parent => ({
      label: parent.name, value: parent.id
    }));

    /** 将format的数据赋值给list */
    list.value = parentList.map(parent => {
      const childList = formatData.filter(item => item.parentId === parent.id);
      parent.children = childList;
      return parent;
    });
    total.value = data.length;
  } finally {
    loading.value = false
  }
}

/**
 * @function
 * @desc 导入
 */
const handleImport = () => {
  categoryProps.value.show = true;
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
 * @desc 关闭上传指标
 */
const handleCloseUploadCategory = () => {
  categoryProps.value.show = false;
}

/**
 * @function
 * @desc 新增
 */
 const handleAdd = () => {
  categoryFormPropsDialog.value = {
    ...categoryFormPropsDialog.value,
    show: true,
    record: null,
    title: '新增分类',
    action: 'add'
  }
}

/**
 * @function
 * @desc 编辑
 */
const handleEdit = (record) => {
  categoryFormPropsDialog.value = {
    ...categoryFormPropsDialog.value,
    show: true,
    record: cloneDeep(record),
    title: '编辑分类',
    action: 'edit'
  }
}

/**
 * @function
 * @desc 关闭表单
 */
const handleCloseCategoryFormDialog = () => {
  categoryFormPropsDialog.value.show = false;
}

/**
 * @function
 * @desc 表单保存完成
 */
const handleCompleteCategoryFormDialog = () => {
  handleCloseCategoryFormDialog();
  handleQuery();
}
/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.name}" 分类?`, '提示');
    
    apis.deleteCategory(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/**
 * @function
 * @desc 完成上传指标
 */
const handleCompleteUploadCategory = () => {
  handleCloseUploadCategory();
  handleQuery();
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
