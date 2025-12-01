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
      <el-form-item label="合同编号" prop="no">
        <el-input
          v-model="queryParams.no"
          class="!w-240px"
          clearable
          placeholder="请输入合同编号"
        />
      </el-form-item>
      <el-form-item label="项目名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入项目名称"
        />
      </el-form-item>
      <el-form-item label="合同类型" prop="stockType">
        <el-select v-model="queryParams.stockType" clearable class="!w-240px" placeholder="请选择合同类型">
          <el-option
            v-for="dict in contractTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="合同状态" prop="status">
        <el-select v-model="queryParams.status" clearable class="!w-240px" placeholder="请选择合同状态">
          <el-option
            v-for="dict in contractStatusOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="业务员" prop="ownerUserName">
        <el-input
          v-model="queryParams.ownerUserName"
          class="!w-240px"
          clearable
          placeholder="请输入业务员姓名"
        />
      </el-form-item>
      <el-form-item label="跟单员" prop="followerName">
        <el-input
          v-model="queryParams.followerName"
          class="!w-240px"
          clearable
          placeholder="请输入跟单员姓名"
        />
      </el-form-item>
      <el-form-item label="项目类别" prop="projectCategory">
        <el-select 
          v-model="queryParams.projectCategory" clearable class="!w-240px" placeholder="请选择项目类别">
          <el-option
            v-for="dict in projectTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="签约时间" prop="time">
        <el-date-picker
          class="!w-240px"
          v-model="queryParams.time"
          type="daterange"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD"
          date-format="YYYY/MM/DD ddd"
          time-format="A hh:mm:ss"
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
          @click="handleRecordAction('add')">
          <Icon class="mr-5px" icon="ep:plus" />
          合同起草
        </el-button>
        <el-button 
          type="success"
          plain
          @click="handleRecordAction('export')">
          <Icon icon="ep:download" class="mr-5px" />
          导出台账
        </el-button>
        <el-button 
          type="success"
          plain
          @click="uploadExcelFileAction('add')">
          <Icon icon="ep:upload" class="mr-5px" />
          存量上传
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
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="合同编号" prop="no" />
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="项目名称" prop="name" />
      <el-table-column align="left" width="150" label="业务员" prop="ownerUserName" />
      <el-table-column align="left" width="150" label="跟单员" prop="followerName" />
      <el-table-column align="left" width="150" label="签约日期" prop="orderDateTime" />
      <el-table-column align="left" width="150" label="履约截止日期" prop="endTimeFormat" />
      <el-table-column align="left" width="120" label="合同状态" prop="statusFormat">
        <template #default="scope">
          <el-tag 
            :type="scope.row.statusTag">
            {{ scope.row.statusFormat }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" width="150" label="项目类别" prop="projectCategoryFormat" />
      <el-table-column align="left" width="150" label="合同金额(元)" prop="totalPrice" />
      <el-table-column align="left" width="150" label="已回款金额(元)" prop="totalReceivablePrice" />
      <el-table-column align="left" width="200" label="关联订单" prop="businessName">
        <template #default="scope">
          <template v-if="scope.row.businessId">
            <el-tag 
              class="relate-order"
              @click="navigatePriceOrderDetail(scope.row)">
              <el-icon><Link /></el-icon>
              {{ scope.row.businessName }}
            </el-tag>
          </template>
          <template v-else>
            -
          </template>
        </template>
      </el-table-column>
      <el-table-column align="left" width="120" label="存量类型" prop="typeFormat">
        <template #default="scope">
          <el-tag 
            :type="scope.row.typeTag">
            {{ scope.row.typeFormat }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="300" label="备注" prop="remark" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        :width="operationWidthRef"
      >
        <template #default="scope">  
          <template v-if="canShowView(scope.row)">
            <el-button link type="info" @click="handleRecordAction('view', scope.row)">查看</el-button>
          </template>
          
          <!-- <el-button link type="primary" size="small" @click="handleRecordAction('copy', scope.row)">
            复制
          </el-button> -->
          <template v-if="canShowDownlaod(scope.row)">
            <el-button link type="primary" size="small" @click="handleRecordAction('downloadWord', scope.row)">
              <el-icon><Download /></el-icon>
              合同(文本)
            </el-button>
          </template>

          <template v-if="canShowPDFDownlaod(scope.row)">
            <el-button link type="primary" size="small" @click="handleRecordAction('downloadPDF', scope.row)">
              <el-icon><Download /></el-icon>
              合同(盖章)
            </el-button>
          </template>

          <template v-if="canShowEdit(scope.row)">
            <el-button link type="primary" size="small" @click="handleRecordAction('edit', scope.row)">
              编辑
            </el-button>
          </template>

          <template v-if="canShowLaunchAudit(scope.row)">
            <el-button link type="primary" size="small" @click="handleRecordAction('audit', scope.row)">
              发起审核
            </el-button>
          </template>

          <template v-if="canShowDelete(scope.row)">
            <el-button link type="danger" size="small" @click="handleRecordAction('delete', scope.row)">
              删除
            </el-button>
          </template>

          <template v-if="canReChange(scope.row)">
            <el-button link type="danger" size="small" @click="handleRecordAction('contractAlteration', scope.row)">
              合同变更
            </el-button>
          </template>

          <el-dropdown v-if="canShowUpload(scope.row)">
            <span class="el-dropdown-link">
              更多
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleRecordAction('upload', scope.row)">
                    上传合同
                </el-dropdown-item>
                <!-- <template v-if="canShowDownlaod(scope.row)">
                  <el-dropdown-item  @click="handleDownload(scope.row)">
                    下载合同
                  </el-dropdown-item>
                </template> -->
                
              </el-dropdown-menu>
            </template>
          </el-dropdown>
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

    <template v-if="uploadContractProps.show">
      <UploadContract 
        :record="uploadContractProps.record"
        :title="uploadContractProps.title"
        @close="handleCloseUploadContract"
        @complete="handleCompleteUploadContract"
      />
    </template>

    <template v-if="contractDetailProps.show">
      <ContractDetailDrawer 
        :record="contractDetailProps.record"
        :title="contractDetailProps.title"
        @close="handleCloseContractDetail"
      />
    </template>

    <template v-if="uploadExcelFileProps.show">
      <CustomUploadFile 
        title="上传合同"
        importUrl="trace/contract/import"
        accept=".xlsx"
        :showTemplateLink="true"
        @download="uploadExcelFileAction('download', $event)"
        @close="uploadExcelFileAction('close')"
        @complete="uploadExcelFileAction('complete')"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { Link } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { ArrowDown, Download } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import * as apis from '@/api/contract/contractList/index';
import dayjs from 'dayjs';
import download from '@/utils/download';
import { cloneDeep, omit } from 'lodash-es';
import UploadContract from '@/views/Contract/ContractListManage//components/UploadContract/index.vue';
import ContractDetailDrawer from '@/views/Contract/ContractListManage/components/ContractDetailDrawer/index.vue';
import CustomUploadFile from '@/components/CustomUploadFile/index.vue';
import { getContractStatusOptions, contractStatusList, getProjectTypeOptions,
  projectTypeList, canShowDownlaod, canShowUpload, canShowDelete, canShowEdit,
  canShowLaunchAudit, downloadProcessFile, canShowView, getContractTypeOptions,
  contractTypeList, canShowDownlaodProcerssFile, getFixdOperationWidth, canReChange,
  canShowPDFDownlaod
} from './config';
import type { IListItem } from './config';

const message = useMessage();
const router = useRouter();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  no: '',
  name: '',
  ownerUserName: '',
  projectCategory: '',
  stockType: '',
  time: [],
  // rangeTime: [],
  status: undefined
});

const exportLoading = ref(false) // 导出的加载中

const queryFormRef = ref() // 搜索的表单
/** 合同状态 */
const contractStatusOptions = ref<any[]>(getContractStatusOptions());
/** 合同类型 */
const contractTypeOptions = ref<any[]>(getContractTypeOptions());
/** 项目类别 */
const projectTypeOptions = ref<any[]>(getProjectTypeOptions());

const operationWidthRef = ref<number>(130);

/** 上传文件 */
const uploadExcelFileProps = ref<{
  show: boolean
}>({ show: false })

/** 合同上传弹窗 */
const uploadContractProps = ref<{
  show: boolean
  record: any
  title: string
}>({
  show: false,
  record: null,
  title: ''
})

/** 合同详情 */
const contractDetailProps = ref<{
  show: boolean
  record: any
  title: string
}>({
  show: false,
  record: null,
  title: ''
})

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
 * @desc 跳转到订单详情
 */
const navigatePriceOrderDetail = (record: any) => {
  const path = router.resolve({ name: 'PriceCalculator', query: {
    action: 'view',
    formId: record.businessId
  } }).href;

  window.open(path, '_blank');

  // router.push(`/quotedPrice/priceCalculator?action=view&formId=${record.businessId}`);
}

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  const timePayload = {}
  if (Array.isArray(queryParams.time) && queryParams.time.length > 0) {
    const [start, end] = queryParams.time;
    Object.assign(timePayload, {
      startTime: dayjs(new Date(start)).format('YYYY-MM-DD 00:00:00'),
      endTime: dayjs(new Date(end)).format('YYYY-MM-DD 23:59:59'),
    });
  }

  const payload = {
    ...omit(queryParams, ['time']),
    ...timePayload
  };
  const { list: dataList, total: totalValue } = await apis.getContractList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map(item => {
    const { status, orderDate, projectCategory, stockType, endTime } = item;
    return {
      ...item,
      statusFormat: contractStatusList[status]?.label || status,
      statusTag: contractStatusList[status]?.tagType || 'info',
      orderDateTime: orderDate ? dayjs(orderDate).format('YYYY-MM-DD') : '-',
      projectCategoryFormat: projectTypeList[projectCategory] || projectCategory,
      typeFormat: contractTypeList[stockType]?.label || stockType,
      typeTag: contractTypeList[stockType]?.tagType || 'info',
      endTimeFormat: endTime ? dayjs(endTime).format('YYYY-MM-DD') : '-',
    }
  });

  operationWidthRef.value = getFixdOperationWidth(list.value);

  total.value = totalValue;
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.name}" ?`, '提示');
    
    apis.deleteContract(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/** 
 * @function
 * @desc 导出列表页为excel
 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm();
    // 发起导出
    exportLoading.value = true;
    const data = await apis.exportContractList(queryParams);
    download.excel(data, '委托合同管理.xlsx');
  } catch {
  } finally {
    exportLoading.value = false;
  }
}

/**
 * @function
 * @desc 列表项操作
 */
const handleRecordAction = (
  action: 'change' | 'add' | 'view' | 'copy' | 'delete' | 'edit' | 'audit' | 
    'upload' | 'downloadWord' | 'downloadPDF' | 'export' | 'contractAlteration', 
  record?: any
) => {
  if (action === 'add') {
    router.push(`/sale/contract/contractForm?action=add`);
  } else if (action === 'view') {
    router.push(`/sale/contract/contractForm?action=view&formId=${record.id}`);
  } else if (action === 'edit') {
    router.push(`/sale/contract/contractForm?action=edit&formId=${record.id}`);
  } else if (action === 'copy') {
    router.push(`/sale/contract/contractForm?action=add&copyFormId=${record.id}`);
  } else if (action === 'delete') {
    handleDelete(record);
  } else if (action === 'audit') {
    apis.submitContract({ id: record.id }).then(() => {
      message.success('发起审核成功');
      handleQuery();
    })
  } else if (action === 'upload') {
    Object.assign(uploadContractProps.value, {
      show: true,
      record: cloneDeep(record),
      title: `上传 "${record.name}" 合同文件`
    })
  } else if (action === 'downloadWord') {
    /** 下载合同文本 */
    handleDownloadWord(record);
  } else if (action === 'downloadPDF') {
    /** 下载盖章后的合同 */
    handleDownloadPDF(record);
  } else if (action === 'export') {
    /** 导出 */
    handleExport();
  } else if (action === 'contractAlteration') {
    /** 合同变更 */
    router.push(`/sale/contract/contractForm?action=contractAlteration&formId=${record.id}`);
  }
}

/**
 * @function
 * @desc 处理上传操作
 */
 const uploadExcelFileAction = async (action: 'add' | 'close' | 'complete' | 'download', event?: any) => {
  if (action === 'add') {
    uploadExcelFileProps.value.show = true;
  } else if (action === 'close') {
    uploadExcelFileProps.value.show = false;
  } else if (action === 'complete') {
    uploadExcelFileProps.value.show = false;
    getList();
  } else if (action === 'download') {
    const { download } = event;
    const data = await apis.getImportTemplate();
    download.excel(data, '委托合同模版.xlsx');
  }
}

/**
 * @function
 * @desc 下载合同
 */
const handleDownloadWord = async (record) => {
  const messageInstance = ElMessage({
    message: h('p', { style: 'line-height: 1; font-size: 14px' }, [
      h('span', null, '文件正在下载中......'),
    ]),
    duration: 0
  });

  const payload = {
    id: record.id
  }
  const data = await apis.exportContract(payload).finally(() => {
    messageInstance.close();
  });
  download.word(data, '合同文本.docx');
}

/**
 * @function
 * @desc 下载盖章后的合同
 */
const handleDownloadPDF= async (record) => {
  const messageInstance = ElMessage({
    message: h('p', { style: 'line-height: 1; font-size: 14px' }, [
      h('span', null, '文件正在下载中......'),
    ]),
    duration: 0
  });

  const payload = {
    id: record.id
  }
  const data = await apis.exportContractPDF(payload).finally(() => {
    messageInstance.close();
  });
  download.pdf(data, '合同（盖章）.pdf');
}

/**
 * @function
 * @desc 发起审核
 */
// const launchAudit = (record) => {
//   apis.submitContract({ id: record.id }).then(() => {
//     message.success('发起审核成功');
//     handleQuery();
//   })
// }

/**
 * @function
 * @desc 取消上传
 */
const handleCloseUploadContract = () => {
  uploadContractProps.value.show = false;
}

/**
 * @function
 * @desc 完成上传
 */
const handleCompleteUploadContract = () => {
  handleCloseUploadContract();
  handleQuery();
}

/**
 * @function
 * @desc 关闭合同详情
 */
const handleCloseContractDetail = () => {
  contractDetailProps.value.show = false;
}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
