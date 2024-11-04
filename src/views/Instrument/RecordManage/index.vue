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
            v-for="dict in entityFormPropsDialog.sourceOptions"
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
      :data="list"
      :width="1400"
    >
      <el-table-column align="left" fixed width="150" label="企业名称" prop="companyName" />
      <el-table-column align="left" width="100" label="来源" prop="source" >
        <template #default="scope">
          <el-tag type="primary">{{ scope.row.source }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" label="顺序" prop="sortOrder" />
      <el-table-column align="left" width="200" label="企业完整中文名" prop="companyFullNameCn" />
      <el-table-column align="left" width="300" label="企业完整英文名" prop="companyFullNameEn" />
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
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>

  <template v-if="entityUploadProps.show">
    <UploadEntity 
      @close="handleCloseUploadEntity"
      @complete="handleCompleteUploadEntity"
    />
  </template>

  <template v-if="entityFormPropsDialog.show">
    <EntityFormDialog 
      :record="entityFormPropsDialog.record"
      :action="entityFormPropsDialog.action"
      :title="entityFormPropsDialog.title"
      :sourceOptions="entityFormPropsDialog.sourceOptions"
      @close="handleCloseEntityFormDialog"
      @complete="handleCompleteEntityFormDialog"
    />
  </template>
</template>
<script lang="ts" setup>
import download from '@/utils/download'
import * as apis from '@/api/metric/entity/index';
import UploadEntity from '@/views/Metric/EntityManage/components/UploadEntity/index.vue';
import EntityFormDialog from '@/views/Metric/EntityManage/components/EntityFormDialog/index.vue';
import { cloneDeep, pick } from 'lodash-es';
import dayjs from 'dayjs';
import { getSourceOptions } from './config';
import type { IListItem } from './config';

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

/** 指标上传 */
const entityUploadProps = ref<{
  show: boolean
}>({ show: false })

/** 表单弹窗 */
const entityFormPropsDialog = ref<{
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

/**
 * @function
 * @desc 导入
 */
const handleImport = () => {
  entityUploadProps.value.show = true;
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
const handleCloseUploadEntity = () => {
  entityUploadProps.value.show = false;
}

/**
 * @function
 * @desc 完成上传
 */
const handleCompleteUploadEntity = () => {
  handleCloseUploadEntity();
  handleQuery()
}

/**
 * @function
 * @desc 新增
 */
const handleAdd = () => {
  entityFormPropsDialog.value = {
    ...entityFormPropsDialog.value,
    show: true,
    record: null,
    title: '新增实体',
    action: 'add'
  }
}

/**
 * @function
 * @desc 编辑
 */
const handleEdit = (record) => {
  entityFormPropsDialog.value = {
    ...entityFormPropsDialog.value,
    show: true,
    record: cloneDeep(record),
    title: '编辑实体',
    action: 'edit'
  }
}

/**
 * @function
 * @desc 关闭表单
 */
const handleCloseEntityFormDialog = () => {
  entityFormPropsDialog.value.show = false;
}

/**
 * @function
 * @desc 表单保存完成
 */
const handleCompleteEntityFormDialog = () => {
  handleCloseEntityFormDialog();
  handleQuery();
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
