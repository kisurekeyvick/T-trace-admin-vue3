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
      <el-form-item label="客户名称" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          placeholder="请输入客户名称"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="申请人" prop="applyName">
        <el-input
          v-model="queryParams.applyName"
          placeholder="请输入申请人名称"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="期望交付时间" prop="expectedDeliveryTime">
        <el-date-picker
          v-model="queryParams.expectedDeliveryTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="物资类型" prop="materialType">
        <el-select
          v-model="queryParams.materialType"
          placeholder="请选择物资类型"
          clearable
          filterable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.Purchase_Material_Type)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="采购明细" prop="applicationDetail">
        <el-input
          v-model="queryParams.applicationDetail"
          placeholder="请输入采购明细"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.Audit_Status)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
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
          @click="purchaseApplyAction('add')"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 
          新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="purchaseApplyAction('export')"
          :loading="exportLoading"
        >
          <Icon icon="ep:download" class="mr-5px" /> 
          导出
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
      <el-table-column align="left" fixed width="150" show-overflow-tooltip label="客户" prop="customerName" />
      <el-table-column label="申请人"  min-width="150" align="left" prop="applyName" />
      <el-table-column label="申请人部门" min-width="180" align="left" prop="applyDeptName" />

      <el-table-column label="申请事由" min-width="300" show-overflow-tooltip align="left" prop="applyReason" />
      <el-table-column
        label="期望交付时间"
        align="left"
        prop="expectedDeliveryTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="物资类型" min-width="200" align="left" prop="materialType">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.Purchase_Material_Type" :value="scope.row.materialType" />
        </template>
      </el-table-column>
      <!-- <el-table-column label="采购明细" align="left" prop="applicationDetail" /> -->
      <!-- <el-table-column label="附件" align="left" prop="fileUrl" /> -->
      <el-table-column label="状态" align="center" prop="status">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.Audit_Status" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column min-width="200" label="备注" align="left" prop="remark" />
      <el-table-column
        label="创建时间"
        align="left"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type" 
        :width="operationWidthRef"
      >
        <template #default="scope">
          <el-button
            link type="info" size="small"
            @click="purchaseApplyAction('view', scope.row)"
          >
            查看
          </el-button>
          <template v-if="canShowEdit(scope.row)">
            <el-button
              link
              type="primary" size="small"
              @click="purchaseApplyAction('edit', scope.row)"
            >
              编辑
            </el-button>
          </template>

          <template v-if="canShowLaunchAudit(scope.row)">
            <el-button link type="success" size="small" @click="purchaseApplyAction('audit', scope.row)">
              发起审核
            </el-button>
          </template>

          <template v-if="canShowDelete(scope.row)">
            <el-button
              link
              type="danger" size="small"
              @click="purchaseApplyAction('delete', scope.row)"
            >
              删除
            </el-button>
          </template>
          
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
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict';
import { ElMessage } from 'element-plus';
import { dateFormatter } from '@/utils/formatTime';
import download from '@/utils/download';
import * as apis from '@/api/contract/purchaseApply';
import { canShowDelete, canShowEdit, canShowLaunchAudit,
  getFixdOperationWidth
} from './config';

const message = useMessage();
const router = useRouter();

const loading = ref(true) // 列表的加载中
const list = ref<any[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  customerName: undefined,
  applyName: undefined,
  applyDeptName: undefined,
  applyTime: [],
  applyReason: undefined,
  expectedDeliveryTime: [],
  materialType: undefined,
  applicationDetail: undefined,
  status: undefined,
  remark: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

const operationWidthRef = ref<number>(100);

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await apis.getPurchaseApplicationPage(queryParams)
    list.value = data.list
    total.value = data.total

    operationWidthRef.value = getFixdOperationWidth(list.value);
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

/** 
 * @function
 * @desc 删除按钮操作
 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await apis.deletePurchaseApplication(id)
    message.success('删除成功')
    // 刷新列表
    await getList()
  } catch {}
}

/** 
 * @function
 * @desc 导出按钮操作
 */
const handleExport = async () => {
  const messageInstance = ElMessage({
    message: h('p', { style: 'line-height: 1; font-size: 14px' }, [
      h('span', null, '文件正在下载中......'),
    ]),
    duration: 0
  });

  const data = await apis.exportPurchaseApplication(queryParams).finally(() => {
    messageInstance.close();
  });

  download.excel(data, '采购申请.xls');
}

/**
 * @function
 * @desc 申请操作
 */
const purchaseApplyAction = (
  action: 'view' | 'add' | 'edit' | 'delete' | 'export' | 'audit', 
  record?: any) => {
  if (action === 'add') {
    router.push(`/purchase/purchaseApplyFormPage?action=add`);
  } else if (action === 'edit') {
    router.push(`/purchase/purchaseApplyFormPage?action=edit&formId=${record.id}`);
  } else if (action === 'view') {
    router.push(`/purchase/purchaseApplyFormPage?action=view&formId=${record.id}`);
  } else if (action === 'delete') {
    handleDelete(record.id);
  } else if (action === 'export') {
    /** 导出 */
    handleExport();
  } else if (action === 'audit') {
    apis.submitPurchaseApplication(record.id).then((res) => {
      if (res) {
        message.success('发起审核成功');
        handleQuery();
      }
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