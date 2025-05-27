<template>
    <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="130px"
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
      <el-form-item label="客户名称" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          placeholder="请输入客户名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="统一社会信用代码" prop="creditCode">
        <el-input
          v-model="queryParams.creditCode"
          placeholder="请输入统一社会信用代码"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="通讯地址" prop="address">
        <el-input
          v-model="queryParams.address"
          placeholder="请输入通讯地址"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="联系人" prop="contact">
        <el-input
          v-model="queryParams.contact"
          placeholder="请输入联系人"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="联系方式" prop="contactInfo">
        <el-input
          v-model="queryParams.contactInfo"
          placeholder="请输入联系方式"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="历史交易完成次数" prop="historyCount">
        <el-input
          v-model="queryParams.historyCount"
          placeholder="请输入历史交易完成次数"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="争议次数" prop="disputeCount">
        <el-input
          v-model="queryParams.disputeCount"
          placeholder="请输入争议次数"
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
      <el-table-column label="客户名称" align="center" prop="customerName" />
      <el-table-column label="统一社会信用代码" align="center" prop="creditCode" />
      <el-table-column label="通讯地址" align="center" prop="address" />
      <el-table-column label="联系人" align="center" prop="contact" />
      <el-table-column label="联系方式" align="center" prop="contactInfo" />
      <el-table-column label="历史交易完成次数" align="center" prop="historyCount" />
      <el-table-column label="争议次数" align="center" prop="disputeCount" />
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
  <LedgerCustomerCreditProfileForm ref="formRef" @success="getList" />

  <template v-if="downFileProps.show">
    <UploadLedgerFile 
      title="上传客户年度资信评估"
      importUrl="trace/ledger-customer-credit-profile/import"
      @download="uploadLedgerFileAction('download', $event)"
      @close="uploadLedgerFileAction('close')"
      @complete="uploadLedgerFileAction('complete')"
    />
  </template>

  <!-- <div>
    客户年度资信评估
    
    序号	评估年度	客户名称	资信等级	评估意见

    如可继续交易/暂停交易/不再交易等
  </div> -->
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import * as apis from '@/api/ledger/customerCredit/customerCredit';
import LedgerCustomerCreditProfileForm from './components/LedgerCustomerCreditProfileForm/index.vue';
import UploadLedgerFile from '@/views/Ledger/common/components/UploadFile/index.vue';
import { getFileNameByHeader } from '@/views/Ledger/common/utils/index';

const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const list = ref<any[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  serialNo: undefined,
  customerName: undefined,
  creditCode: undefined,
  address: undefined,
  contact: undefined,
  contactInfo: undefined,
  historyCount: undefined,
  disputeCount: undefined,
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
    const data = await apis.getLedgerCustomerCreditProfilePage(queryParams)
    list.value = data.list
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
    await apis.deleteLedgerCustomerCreditProfile(id)
    message.success('删除成功');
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
    const data = await apis.exportLedgerCustomerCreditProfile(queryParams)
    download.excel(data, getFileNameByHeader({
      headers: data.info.headers,
      otherName: '客户信用信息档案.xlsx'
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
    const fileName = getFileName(info, '客户信用信息档案模版.xlsx');
    download.excel(data, fileName);
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
