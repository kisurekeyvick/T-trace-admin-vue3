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
      <el-form-item label="合同类别:" prop="contractType">
        <el-select
          v-model="queryParams.contractType"
          placeholder="请选择类别"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getStrDictOptions(DICT_TYPE.Purchase_Content_Type)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="合同编号" prop="no">
        <el-input
          v-model="queryParams.no"
          class="!w-240px"
          clearable
          placeholder="请输入合同编号"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="合同名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入合同名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="存量类型" prop="stockType">
        <el-select v-model="queryParams.stockType" clearable class="!w-240px" placeholder="请选择存量类型">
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
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="签订时间" prop="orderDate">
        <el-date-picker
          class="!w-240px"
          v-model="queryParams.orderDate"
          type="daterange"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD"
          date-format="YYYY/MM/DD ddd"
          time-format="A hh:mm:ss"
        />
      </el-form-item>
      <el-form-item label="合同有效期" prop="expireTime">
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
          @click="purchaseFormAction('add')">
          <Icon class="mr-5px" icon="ep:plus" />
          新增购销合同
        </el-button>
        <el-button 
          type="success"
          plain
          @click="purchaseFormAction('export')">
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
      <el-table-column align="left" fixed min-width="250" show-overflow-tooltip label="项目名称" prop="name" />
      <el-table-column align="left" min-width="150" show-overflow-tooltip label="合同类别" prop="contractType">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.Purchase_Content_Type" :value="scope.row.contractType" />
        </template>
      </el-table-column>
      <el-table-column align="left" width="150" label="签订时间" prop="orderDate" :formatter="dateFormatter2" />
      <el-table-column align="left" width="150" label="合同有效期" prop="expireTime" :formatter="dateFormatter2" />
      <el-table-column align="left" width="120" label="合同类型" prop="typeFormat">
        <template #default="scope">
          <el-tag 
            :type="scope.row.typeTag">
            {{ scope.row.typeFormat }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" width="120" label="合同状态" prop="statusFormat">
        <template #default="scope">
          <template v-if="scope.row.statusFormat">
            <el-tag 
              :type="scope.row.statusTag">
              {{ scope.row.statusFormat }}
            </el-tag>
          </template>
        </template>
      </el-table-column>
      <el-table-column align="left" width="150" label="签订地点" prop="location" />
      <el-table-column align="left" width="250" label="供应商" show-overflow-tooltip prop="supplierName" />
      <el-table-column align="left" width="150" label="创建时间" prop="createTime" :formatter="dateFormatter2" />
      <el-table-column align="left" min-width="200" label="备注" prop="remark" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        :width="operationWidthRef"
      >
        <template #default="scope">
          <template v-if="canShowView(scope.row)">
            <el-button link type="info" size="small" @click="purchaseFormAction('view', scope.row)">
              查看 {{ scope.row.type }}
            </el-button> 
          </template>
          <template v-if="canShowEdit(scope.row)">
            <el-button link type="primary" size="small" @click="purchaseFormAction('edit', scope.row)">
              编辑
            </el-button> 
          </template>
          <template v-if="canShowLaunchAudit(scope.row)">
            <el-button link type="primary" size="small" @click="purchaseFormAction('audit', scope.row)">
              发起审核
            </el-button> 
          </template>
          <template v-if="canShowDelete(scope.row)">
            <el-button link type="danger" size="small" @click="purchaseFormAction('delete', scope.row)">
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

    <template v-if="uploadExcelFileProps.show">
      <CustomUploadFile
        title="上传购销"
        importUrl="trace/purchase-sale-contract/import"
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
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime';
import * as apis from '@/api/contract/purchaseList/index';
import dayjs from 'dayjs';
import download from '@/utils/download';
import CustomUploadFile from '@/components/CustomUploadFile/index.vue';
import { getTimeList } from '@/utils/common';
import { cloneDeep, omit } from 'lodash-es';
import { getContractStatusOptions, contractStatusList,
  canShowLaunchAudit, canShowEdit, canShowDelete, getContractTypeOptions,
  contractTypeList, canShowView, getFixdOperationWidth
} from './config';
import type { IListItem } from './config';

const message = useMessage();
const router = useRouter();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryFormRef = ref() // 搜索的表单
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  no: '',
  name: '',
  supplierName: '',
  ownerUserName: '',
  orderDate: [],
  expireTime: [],
  status: undefined,
  contractType: undefined
});

const exportLoading = ref(false) // 导出的加载中

/** 合同状态 */
const contractStatusOptions = ref<any[]>(getContractStatusOptions());
/** 合同类型 */
const contractTypeOptions = ref<any[]>(getContractTypeOptions());

const operationWidthRef = ref<number>(100);

/** 上传文件 */
const uploadExcelFileProps = ref<{
  show: boolean
}>({ show: false })

const purchaseFormProps = ref<{
  show: boolean
  record: any
  title: string
  action: 'add' | 'edit'
}>({
  show: false,
  record: null,
  title: '',
  action: 'add'
});

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  const { orderDate, expireTime } = queryParams;
  const payload = {
    ...omit(queryParams, ['time']),
    ...getTimeList(orderDate, ['orderDateStartTime', 'orderDateEndTime']),
    ...getTimeList(expireTime, ['expireTimeStartTime', 'expireTimeEndTime']),
  };
  const { list: dataList, total: totalValue } = await apis.getPurchaseList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map(item => {
    const { status, stockType } = item;
    return {
      ...item,
      statusTag: contractStatusList[status]?.tagType || 'info',
      statusFormat: contractStatusList[status]?.label || status,
      typeFormat: contractTypeList[stockType]?.label || stockType,
      typeTag: contractTypeList[stockType]?.tagType || 'info',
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
    
    apis.deletePurchase(record.id).then(() => {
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
    const data = await apis.exportPurchaseList({
      ...queryParams, pageSize: -1
    });
    download.excel(data, '购销合同管理.xlsx');
  } catch {
  } finally {
    exportLoading.value = false;
  }
}

/**
 * @function
 * @desc 对合同申请弹窗
 */
const purchaseFormAction = (
  action: 'add' | 'edit' | 'view' | 'delete' | 'audit' | 'export', 
  record?: any
) => {
  if (action === 'add') {
    router.push(`/purchase/purchaseFormPage?action=add`);
  } else if (action === 'edit') {
    router.push(`/purchase/purchaseFormPage?action=edit&formId=${record.id}`);
  } else if (action === 'view') {
    router.push(`/purchase/purchaseFormPage?action=view&formId=${record.id}`);
  } else if (action === 'delete') {
    handleDelete(record);
  } else if (action === 'audit') {
    apis.submitPurchase({ id: record.id }).then(() => {
      message.success('发起审核成功');
      handleQuery();
    })
  } else if (action === 'export') {
    /** 导出 */
    handleExport();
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
    download.excel(data, '采购合同导入模版.xlsx');
  }
}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>