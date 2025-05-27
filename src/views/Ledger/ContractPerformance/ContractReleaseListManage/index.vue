<template>
    <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="100px"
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
      <el-form-item label="申请日期" prop="applyDate">
        <el-date-picker
          v-model="queryParams.applyDate"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="申请单位" prop="applyOrg">
        <el-input
          v-model="queryParams.applyOrg"
          placeholder="请输入申请单位"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="合同编号" prop="contractNo">
        <el-input
          v-model="queryParams.contractNo"
          placeholder="请输入合同编号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="合同名称" prop="contractName">
        <el-input
          v-model="queryParams.contractName"
          placeholder="请输入合同名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="合同价款" prop="contractAmount">
        <el-input
          v-model="queryParams.contractAmount"
          placeholder="请输入合同价款"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="解除原因" prop="terminationReason">
        <el-input
          v-model="queryParams.terminationReason"
          placeholder="请输入解除原因"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="解除日期" prop="terminationDate">
        <el-date-picker
          v-model="queryParams.terminationDate"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="解除协议编号" prop="terminationAgreementNo">
        <el-input
          v-model="queryParams.terminationAgreementNo"
          placeholder="请输入解除协议编号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="违约金额" prop="penaltyAmount">
        <el-input
          v-model="queryParams.penaltyAmount"
          placeholder="请输入违约金额"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="经办人" prop="handler">
        <el-input
          v-model="queryParams.handler"
          placeholder="请输入经办人"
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
      <el-table-column label="申请日期" align="center" prop="applyDateFormat" />
      <el-table-column label="申请单位" align="center" prop="applyOrg" />
      <el-table-column label="合同编号" align="center" prop="contractNo" />
      <el-table-column label="合同名称" align="center" prop="contractName" />
      <el-table-column label="合同价款" align="center" prop="contractAmount" />
      <el-table-column label="解除原因" align="center" prop="terminationReason" />
      <el-table-column label="解除日期" align="center" prop="terminationDateFormat" />
      <el-table-column label="解除协议编号" align="center" prop="terminationAgreementNo" />
      <el-table-column label="违约金额" align="center" prop="penaltyAmount" />
      <el-table-column label="经办人" align="center" prop="handler" />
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
  <LedgerContractTerminationForm ref="formRef" @success="getList" />

  <template v-if="downFileProps.show">
    <UploadLedgerFile 
      title="上传合同解除信息管理"
      importUrl="trace/ledger-contract-termination/import"
      @download="uploadLedgerFileAction('download', $event)"
      @close="uploadLedgerFileAction('close')"
      @complete="uploadLedgerFileAction('complete')"
    />
  </template>
  <!-- <div>
    合同解除信息管理
    
    支出性合同解除台账										
序号	申请日期	申请单位	合同编号	合同名称	合同价款	解除原因	解除日期	解除协议编号	违约金额	经办人
01	2023/6/21	杭州尚贤环境工程有限公司	TLJC-XZ-2023005	技术服务合同（环评技术服务）	￥20,000.00 	双方协商	2023/6/21	TLJC-XZ-2023005-1	0	蒋婷婷


  </div> -->
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import * as apis from '@/api/ledger/contractPerformance/contractRelease/index';
import LedgerContractTerminationForm from './components/LedgerContractTerminationForm/index.vue';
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
  applyDate: [],
  applyOrg: undefined,
  contractNo: undefined,
  contractName: undefined,
  contractAmount: undefined,
  terminationReason: undefined,
  terminationDate: [],
  terminationAgreementNo: undefined,
  penaltyAmount: undefined,
  handler: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 上传文件 */
const downFileProps = ref<{
  show: boolean
}>({ show: false })

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await apis.getLedgerContractTerminationPage(queryParams)
    list.value = data.list.map(i => {
      const { applyDate, terminationDate } = i;
      return {
        ...i,
        applyDateFormat: applyDate ? dayjs(applyDate).format('YYYY-MM-DD') : '',
        terminationDateFormat: terminationDate ? dayjs(terminationDate).format('YYYY-MM-DD') : '',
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
    await apis.deleteLedgerContractTermination(id)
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
    const data = await apis.exportLedgerContractTermination(queryParams)
    download.excel(data, getFileNameByHeader({
      headers: data.info.headers,
      otherName: '合同解除信息管理.xlsx'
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
    const fileName = getFileName(info, '合同解除信息管理模版.xlsx');
    download.excel(data, fileName);
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
