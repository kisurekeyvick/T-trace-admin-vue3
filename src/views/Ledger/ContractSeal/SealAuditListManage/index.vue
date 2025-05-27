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
      <el-form-item label="用印日期" prop="sealDate">
        <el-date-picker
          v-model="queryParams.sealDate"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="用印文件名称" prop="fileName">
        <el-input
          v-model="queryParams.fileName"
          placeholder="请输入用印文件名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="用印类型" prop="sealType">
        <el-select
          v-model="queryParams.sealType"
          placeholder="请选择用印类型"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="是否外出用印" prop="isExternal">
        <el-input
          v-model="queryParams.isExternal"
          placeholder="请输入是否外出用印"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="用印地点" prop="sealPlace">
        <el-input
          v-model="queryParams.sealPlace"
          placeholder="请输入用印地点"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="申请人" prop="applicant">
        <el-input
          v-model="queryParams.applicant"
          placeholder="请输入申请人"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="审批人" prop="approver">
        <el-input
          v-model="queryParams.approver"
          placeholder="请输入审批人"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="审批结果" prop="approvalResult">
        <el-input
          v-model="queryParams.approvalResult"
          placeholder="请输入审批结果"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="审批日期" prop="approvalDate">
        <el-date-picker
          v-model="queryParams.approvalDate"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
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
        <el-button type="primary" @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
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
      <el-table-column label="序号" align="center" prop="serialNo" />
      <el-table-column label="申请日期" align="center" prop="applyDateFormat" />
      <el-table-column label="用印日期" align="center" prop="sealDateFormat" />
      <el-table-column label="用印文件名称" align="center" prop="fileName" />
      <el-table-column label="用印类型" align="center" prop="sealType" />
      <el-table-column label="是否外出用印" align="center" prop="isExternal" />
      <el-table-column label="用印地点" align="center" prop="sealPlace" />
      <el-table-column label="申请人" align="center" prop="applicant" />
      <el-table-column label="审批人" align="center" prop="approver" />
      <el-table-column label="审批结果" align="center" prop="approvalResult" />
      <el-table-column label="审批日期" align="center" prop="approvalDateFormat" />
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column
        label="操作" 
        fixed="right" 
        align="center" min-width="120px">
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
  <LedgerSealApplyApprovalForm ref="formRef" @success="getList" />

  <template v-if="downFileProps.show">
    <UploadLedgerFile 
      title="上传合同用印申请、审批"
      importUrl="trace/ledger-seal-apply-approval/import"
      @download="uploadLedgerFileAction('download', $event)"
      @close="uploadLedgerFileAction('close')"
      @complete="uploadLedgerFileAction('complete')"
    />
  </template>

  <!-- <div>
    合同用印申请、审批
    序号	申请日期	用印日期	用印文件名称	用印类型	是否外出用印	用印地点	申请人	审批人	审批结果	审批日期
  </div> -->
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime';
import download from '@/utils/download';
import LedgerSealApplyApprovalForm from './components/LedgerSealApplyApprovalForm/index.vue';
import * as apis from '@/api/ledger/contractSeal/ledgersealapplyapproval/index';
import dayjs from 'dayjs';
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
  applyDate: [],
  sealDate: [],
  fileName: undefined,
  sealType: undefined,
  isExternal: undefined,
  sealPlace: undefined,
  applicant: undefined,
  approver: undefined,
  approvalResult: undefined,
  approvalDate: [],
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
    const data = await apis.getLedgerSealApplyApprovalPage(queryParams)
    list.value = data.list.map(i => {
      const { approvalDate, applyDate, sealDate } = i;
      return {
        ...i,
        applyDateFormat: applyDate ? dayjs(applyDate).format('YYYY-MM-DD') : '',
        sealDateFormat: sealDate ? dayjs(sealDate).format('YYYY-MM-DD') : '',
        approvalDateFormat: approvalDate ? dayjs(approvalDate).format('YYYY-MM-DD') : ''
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
    await apis.deleteLedgerSealApplyApproval(id)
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
    const data = await apis.exportLedgerSealApplyApproval(queryParams)
    download.excel(data, getFileNameByHeader({
      headers: data.info.headers,
      otherName: '合同用印申请、审批管理.xlsx'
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
    const fileName = getFileName(info, '合同用印申请、审批管理模版.xlsx');
    download.excel(data, fileName);
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
