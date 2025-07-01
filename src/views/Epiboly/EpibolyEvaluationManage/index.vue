<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="100px"
    >
      <!-- <el-form-item label="申请编号" prop="epibolyId">
        <el-input
          v-model="queryParams.epibolyId"
          class="!w-240px"
          clearable
          placeholder="请输入项目名称"
        />
      </el-form-item> -->
      <el-form-item label="委托单位" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          class="!w-240px"
          clearable
          placeholder="请输入委托单位"
        />
      </el-form-item>
      <el-form-item label="申请人" prop="applyUserName">
        <el-input
          v-model="queryParams.applyUserName"
          class="!w-240px"
          clearable
          placeholder="请输入申请人"
        />
      </el-form-item>
      <el-form-item label="验收人" prop="acceptanceUserName">
        <el-input
          v-model="queryParams.acceptanceUserName"
          class="!w-240px"
          clearable
          placeholder="请输入验收人"
        />
      </el-form-item>
      <el-form-item label="验收时间" prop="acceptanceTime">
        <el-date-picker
          v-model="queryParams.acceptanceTime"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          type="daterange"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
          <el-select v-model="queryParams.status" clearable class="!w-240px" placeholder="请选择状态">
            <el-option
              v-for="dict in statusOptions"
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
          @click="epibolyFormAction('add')">
          <Icon class="mr-5px" icon="ep:plus" />
          申请
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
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
      stripe
    >
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="关联分包项目" prop="epibolyId">
        <template #default="scope">
          <template v-if="scope.row.epibolyId">
            <el-tag 
              class="relate-order"
              @click="navigateApplyEpibolyDetail(scope.row)">
              <el-icon><Link /></el-icon>
              {{ scope.row.epibolyName || scope.row.epibolyId }}
            </el-tag>
          </template>
          <template v-else>
            无
          </template>
        </template>
      </el-table-column>
      <el-table-column align="left" fixed width="250" show-overflow-tooltip label="委托单位" prop="customerName" />
      <el-table-column align="left" fixed min-width="150" show-overflow-tooltip label="申请人" prop="applyUserName" />
      <el-table-column align="left" min-width="150" show-overflow-tooltip label="验收人" prop="acceptanceUserName" />
      <el-table-column align="left" min-width="300" label="验收意见" prop="ownerUserName" />
      <el-table-column align="left" width="150" label="验收时间" prop="acceptanceTimeFormat" />
      <el-table-column align="left" width="120" label="状态" prop="statusFormat">
        <template #default="scope">
          <el-tag 
            :type="scope.row.statusTag">
            {{ scope.row.statusFormat }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" width="150" label="创建时间" prop="createTimeFormat" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        :width="operationWidthRef"
      >
        <template #default="scope">  
          <el-button link type="info" size="small" @click="epibolyFormAction('view', scope.row)">
            查看
          </el-button>

          <template v-if="canShowEdit(scope.row)">
            <el-button link type="primary" size="small" @click="epibolyFormAction('edit', scope.row)">
              编辑
            </el-button> 
          </template>

          <template v-if="canShowLaunchAudit(scope.row)">
            <el-button link type="success" size="small" @click="launchAudit(scope.row)">
              发起审核
            </el-button>
          </template>
          
          <template v-if="canShowDelete(scope.row)">
            <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
              删除
            </el-button>
          </template>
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
import { Link } from '@element-plus/icons-vue';
import * as apis from '@/api/epiboly/evaluation/index';
import download from '@/utils/download';
import dayjs from 'dayjs';
import { statusList, getStatusOptions,
  canShowEdit, canShowLaunchAudit, canShowDelete, getFixdOperationWidth
} from './config';

const message = useMessage();
const router = useRouter();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据
const queryFormRef = ref() // 搜索的表单
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  epibolyId: '',
  customerName: '',
  acceptanceUserName: '',
  acceptanceTime: [],
  status: ''
});

const exportLoading = ref(false) // 导出的加载中

/** 状态 */
const statusOptions = ref<any[]>(getStatusOptions());

const operationWidthRef = ref<number>(100);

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
 * @desc 跳转到关联分包项目详情
 */
const navigateApplyEpibolyDetail = (record: any) => {
  const path = router.resolve({ name: 'ApplyEpibolyFormPage', query: {
    action: 'view',
    formId: record.epibolyId
  } }).href;

  window.open(path, '_blank');
}

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  const payload = {
    ...queryParams
  };
  
  const { list: dataList, total: totalValue } = await apis.getEvaluationList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map(item => {
    const { acceptanceTime, createTime, status } = item;
    return {
      ...item,
      statusFormat: statusList[status]?.label || status,
      statusTag: statusList[status]?.tagType || 'info',
      acceptanceTimeFormat: acceptanceTime ? dayjs(acceptanceTime).format('YYYY-MM-DD HH:mm') : acceptanceTime,
      createTimeFormat: createTime ? dayjs(createTime).format('YYYY-MM-DD HH:mm') : createTime,
    }
  });

  operationWidthRef.value = getFixdOperationWidth(list.value);

  total.value = totalValue;
}

const epibolyFormAction = (action: 'add' | 'view' | 'edit' | 'download', record?: any) => {
  if (action === 'download') {
    /** 下载合同 */
    // handleDownload(record);
  } else if (action === 'view') {
    router.push(`/epiboly/epibolyEvaluationFormPage?action=view&formId=${record.id}`);
  } else if (action === 'add') {
    router.push(`/epiboly/epibolyEvaluationFormPage?action=add`);
  } else if (action === 'edit') {
    router.push(`/epiboly/epibolyEvaluationFormPage?action=edit&formId=${record.id}`);
  }
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.name}" ?`, '提示');
    
    apis.deleteEvaluation(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await apis.exportEvaluation({
      ...queryParams, pageSize: -1,
    })
    download.excel(data, '验收评价.xlsx');
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/**
 * @function
 * @desc 发起审核
 */
const launchAudit = (record) => {
  apis.submitEvaluation({ id: record.id }).then((res) => {
    if (res) {
      message.success('发起审核成功');
      handleQuery();
    }
  })
}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
