<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="110px"
    >
      <el-form-item label="申请编号" prop="serialNo">
        <el-input
          v-model="queryParams.serialNo"
          placeholder="请输入申请编号"
          clearable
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
      <el-form-item label="用印文件名称" prop="applyFileName">
        <el-input
          v-model="queryParams.applyFileName"
          placeholder="请输入用印文件名称"
          clearable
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
          <el-option
            v-for="dict in getStrDictOptions(DICT_TYPE.SEAL_APPLICATION_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="是否电子用印" prop="isESeal">
        <el-select
          v-model="queryParams.isESeal"
          placeholder="请选择是否电子用印"
          clearable
          class="!w-240px"
        >
          <el-option label="是" :value="true" />
          <el-option label="否" :value="false" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" /> 
          搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" /> 
          重置
        </el-button>
        <el-button
          type="primary"
          plain
          @click="handleFormAction('add')"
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
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table 
      v-loading="loading" 
      :data="list" 
      :stripe="true" 
      :show-overflow-tooltip="true"
    >
      <el-table-column fixed label="申请编号" min-width="200" show-overflow-tooltip align="left" prop="serialNo" />
      <el-table-column fixed label="用印文件名称" min-width="250" show-overflow-tooltip align="left" prop="applyFileName" />
      <el-table-column fixed label="用印类型" min-width="120" align="left" prop="sealType">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.SEAL_APPLICATION_TYPE" :value="scope.row.sealType" />
        </template>
      </el-table-column>
      <el-table-column label="电子用印" min-width="80" align="left" prop="isESealFormat" />
      <el-table-column align="left" width="120" label="状态" prop="statusFormat">
        <template #default="scope">
          <el-tag 
            :type="scope.row.statusTag">
            {{ scope.row.statusFormat }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="申请人" min-width="100" align="left" prop="applicant" />
      <el-table-column label="申请日期" min-width="180" align="left" :formatter="dateFormatter" prop="applyDate" />
      <el-table-column label="用印理由" min-width="350" show-overflow-tooltip align="left" prop="applyReason" />
      <el-table-column label="用印人" min-width="100" align="left" prop="sealUser" />
      <el-table-column label="用印日期" min-width="180" align="left" :formatter="dateFormatter" prop="sealDate" />
      <el-table-column label="审批人" min-width="150" align="left" prop="approver" />
      <!-- <el-table-column label="审批结果" min-width="150" align="left" prop="approvalResult" /> -->
      <el-table-column label="审批日期" min-width="180" align="left" :formatter="dateFormatter" prop="approvalDate" />
    
      <!-- <el-table-column
        label="创建时间"
        align="left"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      /> -->
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        width="280px"
      >
        <template #default="scope">
          <el-button
            link
            type="info"
            @click="handleFormAction('view', scope.row)"
          >
            查看
          </el-button>

          <template v-if="canEdit(scope.row)">
            <el-button
              link
              type="primary"
              @click="handleFormAction('edit', scope.row)"
            >
              编辑
            </el-button>
          </template>
          
          <template v-if="canDelete(scope.row)">
            <el-button
              link
              type="danger"
              @click="handleDelete(scope.row.id)"
              v-hasRole="['super_admin']"
            >
              删除
            </el-button>
          </template>

          <template v-if="scope.row.preSealFilePath">
            <el-link
              :href="getFileFullPath(scope.row.preSealFilePath)"
              :download="scope.row.applyFileName"
              target="_blank"
              type="primary"
              :icon="Download"
              class="link-file"
              :underline="false"
            >
              待用印文件
            </el-link>
          </template>

          <template v-if="scope.row.postSealFilePath">
            <el-link
              :href="getFileFullPath(scope.row.postSealFilePath)"
              :download="scope.row.applyFileName"
              target="_blank"
              type="primary"
              :icon="Download"
              class="link-file"
              :underline="false"
            >
              盖章文件
            </el-link>
          </template>
          <!-- <el-dropdown
            @command="(command) => handleCommand(command, scope.row)"
          >
            <span class="el-dropdown-link">
              更多
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu >
                <template v-if="scope.row.preSealFilePath">
                  <el-dropdown-item command="preSealFilePath">
                    下载用印前文件
                  </el-dropdown-item>
                </template>
                <template v-if="scope.row.postSealFilePath">
                  <el-dropdown-item command="postSealFilePath">
                    下载盖章后文件
                  </el-dropdown-item>
                </template>
              </el-dropdown-menu>
            </template>
          </el-dropdown> -->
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
</template>
<script setup lang="ts">
import { Download } from '@element-plus/icons-vue';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import { dateFormatter } from '@/utils/formatTime';
import download from '@/utils/download'
import * as apis from '@/api/contract/sealApply/index';
import { config } from '@/config/axios/config';
import { getFileTypeByUrl, downloadFile, getFileFullPath } from '@/utils/common';
import { statusList, getStatusOptions, canEdit, canDelete } from './config';

const message = useMessage() // 消息弹窗
const router = useRouter();

const loading = ref(true) // 列表的加载中
const list = ref<any[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  serialNo: '',
  applyDate: [],
  sealDate: [],
  applyFileName: undefined,
  // preSealFilePath: undefined,
  // postSealFilePath: undefined,
  sealType: undefined,
  isESeal: undefined,
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 合同状态 */
const statusOptions = ref<any[]>(getStatusOptions());

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await apis.getSealApplyPage(queryParams)
    list.value = data.list.map(item => {
      const { isESeal, status } = item;
      return {
        ...item,
        statusFormat: statusList[status]?.label || status,
        statusTag: statusList[status]?.tagType || 'info',
        isESealFormat: isESeal === true ? '是' : isESeal === false ? '否' : ''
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
    await apis.deleteSealApply(id)
    message.success('删除成功')
    // 刷新列表
    await getList()
  } catch {}
}

/**
 * @function
 * @desc 表单操作
 */
const handleFormAction = (action: 'view' | 'add' | 'edit', record: any) => {
  if (action === 'add') {
    /** 新增 */
    router.push(`/purchase/pdfSealFormPage?action=add`);
  } else if (action === 'edit') {
    /** 编辑 */
    router.push(`/purchase/pdfSealFormPage?action=edit&formId=${record.id}`);
  } else if (action === 'view') {
    /** 编辑 */
    router.push(`/purchase/pdfSealFormPage?action=view&formId=${record.id}`);
  }
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await apis.exportSealApply(queryParams)
    download.excel(data, '用印申请.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/**
 * @function
 * @desc 下来操作
 */
const handleCommand = (command: 'preSealFilePath' | 'postSealFilePath', record: any) => {
  if (
    command === 'preSealFilePath' ||
    command === 'postSealFilePath'
  ) {
    const commandList = {
      preSealFilePath: '用印前文件',
      postSealFilePath: '已用印后文件',
    };
    const fileName = `${record.applyFileName || ''}_${commandList[command]}.${getFileTypeByUrl(record[command])}`;
    downloadFile({
      fileUrl: record[command], 
      fileName,
      isRelativePath: true
    });
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>