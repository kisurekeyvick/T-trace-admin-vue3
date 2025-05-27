<template>
    <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="90px"
    >
      <el-form-item label="序号" prop="serialNo">
        <el-input
          v-model="queryParams.serialNo"
          placeholder="请输入序号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="开票日期" prop="invoiceDate">
        <el-date-picker
          v-model="queryParams.invoiceDate"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="发票类型" prop="invoiceType">
        <el-select
          v-model="queryParams.invoiceType"
          placeholder="请选择发票类型"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="item in invoiceTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="开票单位" prop="issuer">
        <el-input
          v-model="queryParams.issuer"
          placeholder="请输入开票单位"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="发票号码" prop="invoiceNo">
        <el-input
          v-model="queryParams.invoiceNo"
          placeholder="请输入发票号码"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="价税合计" prop="totalAmount">
        <el-input
          v-model="queryParams.totalAmount"
          placeholder="请输入价税合计"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="币种" prop="currency">
        <el-input
          v-model="queryParams.currency"
          placeholder="请输入币种"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="开票性质" prop="invoiceProperty">
        <el-select
          v-model="queryParams.invoiceProperty"
          placeholder="请选择开票性质"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="item in invoicePropertyOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="发票状态" prop="invoiceStatus">
        <el-select
          v-model="queryParams.invoiceStatus"
          placeholder="请选择发票状态"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="item in invoiceStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="关联合同" prop="relatedContract">
        <el-input
          v-model="queryParams.relatedContract"
          placeholder="请输入关联合同"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="开票人" prop="issuerPerson">
        <el-input
          v-model="queryParams.issuerPerson"
          placeholder="请输入开票人"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="物流信息" prop="logisticsInfo">
        <el-input
          v-model="queryParams.logisticsInfo"
          placeholder="请输入物流信息"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type='primary' @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
        <el-button
          type="success"
          plain
          @click="uploadLedgerFileAction('add')"
        >
          <Icon icon="ep:upload" class="mr-5px" /> 上传
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <!-- <el-table-column label="主键ID" align="center" prop="id" /> -->
      <el-table-column label="序号" align="center" prop="serialNo" />
      <el-table-column label="开票日期" align="center" prop="invoiceDateFormat" />
      <el-table-column label="发票类型" align="center" prop="invoiceTypeFormat" />
      <el-table-column label="开票单位" align="center" prop="issuer" />
      <el-table-column label="发票号码" align="center" prop="invoiceNo" />
      <el-table-column label="价税合计" align="center" prop="totalAmount" />
      <el-table-column label="币种" align="center" prop="currency" />
      <el-table-column label="开票性质" align="center" prop="invoicePropertyFormat" />
      <el-table-column label="发票状态" align="center" prop="invoiceStatusFormat" />
      <el-table-column label="关联合同" align="center" prop="relatedContract" />
      <el-table-column label="开票人" align="center" prop="issuerPerson" />
      <el-table-column label="物流信息" align="center" prop="logisticsInfo" />
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column 
        fixed="right"
        label="操作" align="center" min-width="120px">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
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
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <LedgerContractInvoiceForm ref="formRef" @success="getList" />

  <template v-if="downFileProps.show">
    <UploadLedgerFile 
      title="上传合同发票信息管理"
      importUrl="trace/ledger-contract-invoice/import"
      @download="uploadLedgerFileAction('download', $event)"
      @close="uploadLedgerFileAction('close')"
      @complete="uploadLedgerFileAction('complete')"
    />
  </template>
  <!-- <div>
    合同发票信息管理
    
    
    开票登记											
											
序号	开票日期	发票类型	开票单位	发票号码	价税合计	币种	开票性质	发票状态	关联合同	开票人	物流信息
		增值税专用发票/电子普通发票					已收款后开票/先开票后收款	正常/作废	合同编号：XXXX、合同名称:XXXXX		
											
											
											
收票登记											
											
序号	收票日期	发票类型	收票单位	发票号码	价税合计	币种	开票性质	发票状态	关联合同	收票人	物流信息
		增值税专用发票/电子普通发票					已支付后收票/先收票后支付	正常/作废	合同编号：XXXX、合同名称:XXXXX		

  </div> -->
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import * as apis from '@/api/ledger/contractPerformance/contractInvoice/index';
import LedgerContractInvoiceForm from './components/LedgerContractInvoiceForm/index.vue';
import { 
  invoiceTypeList, getInvoiceTypeOptions,
  invoicePropertyList, getInvoicePropertyOptions,
  invoiceStatusList, getInvoiceStatusOptions
} from './config';
import dayjs from 'dayjs';
import UploadLedgerFile from '@/views/Ledger/common/components/UploadFile/index.vue';
import { getFileNameByHeader } from '@/views/Ledger/common/utils/index';

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<any[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  serialNo: undefined,
  invoiceDate: [],
  invoiceType: undefined,
  issuer: undefined,
  invoiceNo: undefined,
  totalAmount: undefined,
  currency: undefined,
  invoiceProperty: undefined,
  invoiceStatus: undefined,
  relatedContract: undefined,
  issuerPerson: undefined,
  logisticsInfo: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

const invoiceTypeOptions = ref<any>(getInvoiceTypeOptions())
const invoicePropertyOptions = ref<any>(getInvoicePropertyOptions())
const invoiceStatusOptions = ref<any>(getInvoiceStatusOptions())

/** 上传文件 */
const downFileProps = ref<{
  show: boolean
}>({ show: false })

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await apis.getLedgerContractInvoicePage(queryParams)
    list.value = data.list.map(i => {
      const { invoiceType, invoiceProperty, invoiceStatus, invoiceDate } = i;
      return {
        ...i,
        invoiceDateFormat: invoiceDate ? dayjs(invoiceDate).format('YYYY-MM-DD') : '',
        invoiceTypeFormat: invoiceTypeList[invoiceType] || '',
        invoicePropertyFormat: invoicePropertyList[invoiceProperty] || '',
        invoiceStatusFormat: invoiceStatusList[invoiceStatus] || '',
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

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await apis.deleteLedgerContractInvoice(id)
    message.success('删除成功')
    // 刷新列表
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await apis.exportLedgerContractInvoice(queryParams)
    download.excel(data, getFileNameByHeader({
      headers: data.info.headers,
      otherName: '合同发票信息管理.xlsx'
    }));
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/**
 * @function
 * @desc 处理上传操作
 */
 const uploadLedgerFileAction = async (action: 'add' | 'close' | 'complete' | 'download', event: any) => {
  if (action === 'add') {
    downFileProps.value.show = true;
  } else if (action === 'close') {
    downFileProps.value.show = false;
  } else if (action === 'complete') {
    downFileProps.value.show = false;
    getList();
  } else if (action === 'download') {
    const { getFileName, download } = event;
    const { data, info } = await apis.getImportTemplate();
    const fileName = getFileName(info, '合同发票信息管理模版.xlsx');
    download.excel(data, fileName);
  }
}


/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
