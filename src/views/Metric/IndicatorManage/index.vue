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
      <el-form-item label="指标名称" prop="metricName">
        <el-input
          v-model="queryParams.metricName"
          class="!w-240px"
          clearable
          placeholder="请输入角色名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="来源" prop="source">
        <el-select v-model="queryParams.source" class="!w-240px" clearable placeholder="请选择状态">
          <el-option
            v-for="dict in sourceOptions"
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
      <el-table-column align="left" fixed  width="200" label="指标名称" prop="metricName" />
      <el-table-column align="left" width="200" label="所属层级" prop="categoryName" />
      <el-table-column align="left" width="100" label="来源" prop="source" >
        <template #default="scope">
          <el-tag type="primary">{{ scope.row.source }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" width="200" label="数学单位" prop="unit" />
      <el-table-column align="left" width="80" label="顺序" prop="sortOrder" />
      <el-table-column align="left" width="110" label="默认小数位数" prop="defaultDecimalPlaces" />
      <el-table-column align="left" width="110" label="是否线路指标" prop="isLineName" />
      <el-table-column align="left" width="110" label="是否推演指标" prop="isDerivedName" />
      <el-table-column align="left" width="110" label="是否财务指标" prop="isFinancialName" />
      <el-table-column align="left" width="110" label="关联词条名称" prop="relatedTermName" />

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

  <template v-if="indicatorProps.show">
    <UploadIndicator 
      @close="handleCloseUploadIndicator"
      @complete="handleCompleteUploadIndicator"
    />
  </template>
  <template v-if="indicatorFormPropsDialog.show">
    <IndicatorFormDialog 
      :record="indicatorFormPropsDialog.record"
      :action="indicatorFormPropsDialog.action"
      :title="indicatorFormPropsDialog.title"
      :sourceOptions="indicatorFormPropsDialog.sourceOptions"
      @close="handleCloseIndicatorFormDialog"
      @complete="handleCompleteIndicatorFormDialog"
    />
  </template>
</template>
<script lang="ts" setup>
import download from '@/utils/download'
import * as apis from '@/api/metric/indicator/index';
import UploadIndicator from '@/views/Metric/IndicatorManage/components/UploadIndicator/index.vue';
import IndicatorFormDialog from '@/views/Metric/IndicatorManage/components/IndicatorFormDialog/index.vue';
import { cloneDeep, pick } from 'lodash-es';
import { getSourceOptions } from './config';

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

/** 指标上传 */
const indicatorProps = ref<{
  show: boolean
}>({ show: false })

/** 表单弹窗 */
const indicatorFormPropsDialog = ref<{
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
})

const sourceOptions = ref<Array<{
  label: string; value: string
}>>(getSourceOptions())

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  source: '',
  metricName: '',
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { source, metricName } = queryParams;
    const payload = {
      ...pick(queryParams, ['pageNo', 'pageSize']),
      ...metricName && { metricName },
      ...source && { source }
    };
    const data = await apis.getIndicatorList(payload);
    list.value = data.list.map(item => ({
      ...item,
      isLineName: item.isLine ? '是' : '否',
      isDerivedName: item.isDerived ? '是' : '否',
      isFinancialName: item.isFinancial ? '是' : '否',
    }));
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/**
 * @function
 * @desc 导入
 */
const handleImport = () => {
  indicatorProps.value.show = true;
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

/**
 * @function
 * @desc 关闭上传指标
 */
const handleCloseUploadIndicator = () => {
  indicatorProps.value.show = false;
}

/**
 * @function
 * @desc 完成上传指标
 */
const handleCompleteUploadIndicator = () => {
  handleCloseUploadIndicator();
  handleQuery();
}

/**
 * @function
 * @desc 新增
 */
const handleAdd = () => {
  indicatorFormPropsDialog.value = {
    ...indicatorFormPropsDialog.value,
    show: true,
    record: null,
    title: '新增指标',
    action: 'add'
  }
}

/**
 * @function
 * @desc 编辑
 */
const handleEdit = (record) => {
  indicatorFormPropsDialog.value = {
    ...indicatorFormPropsDialog.value,
    show: true,
    record: cloneDeep(record),
    title: '编辑指标',
    action: 'edit'
  }
}

/**
 * @function
 * @desc 关闭表单
 */
const handleCloseIndicatorFormDialog = () => {
  indicatorFormPropsDialog.value.show = false;
}

/**
 * @function
 * @desc 表单保存完成
 */
const handleCompleteIndicatorFormDialog = () => {
  handleCloseIndicatorFormDialog();
  handleQuery();
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.metricName}" 指标?`, '提示');
    
    apis.deleteIndicator(record.id).then(() => {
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
