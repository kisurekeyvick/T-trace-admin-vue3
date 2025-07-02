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
      <el-form-item label="合同编号" prop="contractNo">
        <el-input
          v-model="queryParams.contractNo"
          class="!w-240px"
          clearable
          placeholder="请输入合同编号"
        />
      </el-form-item>
      <el-form-item label="委托单位" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          class="!w-240px"
          clearable
          placeholder="请输入委托单位"
        />
      </el-form-item>
      <el-form-item label="分包方" prop="supplierName">
        <el-input
          v-model="queryParams.supplierName"
          class="!w-240px"
          clearable
          placeholder="请输入分包方"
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
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="合同编号" prop="contractNo">
        <template #default="scope">
          <template v-if="scope.row.contractNo">
            <el-tag 
              class="relate-order"
              @click="navigateContractDetail(scope.row)">
              <el-icon><Link /></el-icon>
              {{ scope.row.contractNo }}
            </el-tag>
          </template>
          <template v-else>
            无
          </template>
        </template>
      </el-table-column>
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="委托单位" prop="customerName" />
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="分包方" prop="supplierName" />
      <el-table-column align="left" width="200" show-overflow-tooltip label="分包方资质" prop="qualification" />
      <el-table-column align="left" width="200" show-overflow-tooltip label="分包项目" prop="epibolyName">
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
      <el-table-column align="left" width="150" show-overflow-tooltip label="委托方" prop="delegate" />
      <el-table-column align="left" min-width="300" show-overflow-tooltip label="委托方意见" prop="comment" />
      <el-table-column align="left" width="150" show-overflow-tooltip label="申请人" prop="applyUserName" />
      <el-table-column align="left" width="150" label="签字日期" prop="delegateTimeFormat" />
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
import * as apis from '@/api/epiboly/askFor/index';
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
  contractNo: '',
  customerName: '',
  status: '',
  supplierName: '',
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

/**
 * @function
 * @desc 跳转到关联合同详情
 */
const navigateContractDetail = (record: any) => {
  const path = router.resolve({ name: 'ContractFormPage', query: {
    action: 'view',
    formId: record.contractId
  } }).href;

  window.open(path, '_blank');
}

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  const payload = {
    ...queryParams
  };
  
  const { list: dataList, total: totalValue } = await apis.getAskForList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map(item => {
    const { delegateTime, status, createTime } = item;
    return {
      ...item,
      statusFormat: statusList[status]?.label || status,
      statusTag: statusList[status]?.tagType || 'info',
      delegateTimeFormat: delegateTime ? dayjs(delegateTime).format('YYYY-MM-DD HH:mm') : delegateTime,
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
    router.push(`/epiboly/askForOpinionFormPage?action=view&formId=${record.id}`);
  } else if (action === 'add') {
    router.push(`/epiboly/askForOpinionFormPage?action=add`);
  } else if (action === 'edit') {
    router.push(`/epiboly/askForOpinionFormPage?action=edit&formId=${record.id}`);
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
    
    apis.deleteAskFor(record.id).then(() => {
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
    const data = await apis.exportAskFor({
      ...queryParams, pageSize: -1,
    })
    download.excel(data, '分包和检测方法征求意见.xlsx');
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
  apis.submitAskFor({ id: record.id }).then((res) => {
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
