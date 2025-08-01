<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item label="项目名称" prop="contractName">
        <el-input
          v-model="queryParams.contractName"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>

      <el-form-item label="客户名称" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          class="!w-240px"
          clearable
          placeholder="请输入"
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
            v-for="dict in getStrDictOptions(DICT_TYPE.Custom_Bpmn_Audit_Status)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="开票时间" prop="time">
        <el-date-picker
          v-model="queryParams.time"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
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
          @click="handleInvoiceAction('add')">
          <Icon class="mr-5px" icon="ep:plus" />
          开票申请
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
      <el-table-column align="left" fixed min-width="200" label="项目名称" show-overflow-tooltip prop="contractName" />
      <el-table-column align="left" min-width="200" label="合同编号" show-overflow-tooltip prop="contractNo" />
      <el-table-column align="left" min-width="200" label="客户名称" show-overflow-tooltip prop="customerName" />
      <el-table-column align="left" min-width="100" label="状态" prop="status">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.Custom_Bpmn_Audit_Status" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column align="left" width="180" label="开票日期" prop="date" :formatter="dateFormatter" />
      <el-table-column align="left" width="100" label="开票人" prop="invoiceIssuer" />
      <el-table-column align="left" min-width="150" label="开票金额(元)" prop="amount" />
      <el-table-column align="left" min-width="300" show-overflow-tooltip label="备注" prop="remark" />
      <el-table-column align="left" min-width="180" label="创建时间" :formatter="dateFormatter" prop="createTime" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
      >
        <template #default="scope">
          <el-button link type="info" size="small" @click="handleInvoiceAction('view', scope.row)">
            查看
          </el-button>
          <template v-if="canEdit(scope.row)">
            <el-button link type="primary" size="small" @click="handleInvoiceAction('edit', scope.row)">
              编辑
            </el-button>
          </template>
          <el-button
            link type="danger" size="small" 
            @click="handleInvoiceAction('delete', scope.row)"
            v-hasRole="['super_admin']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- <template v-if="formProps.show">
      <InvoiceFormDialog 
        :record="formProps.record"
        :title="formProps.title"
        :action="formProps.action"
        @close="handleCloseFormDialog"
        @complete="handleCompleteFormDialog"
      />
    </template> -->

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
import * as apis from '@/api/sale/invoice/index';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import { dateFormatter } from '@/utils/formatTime';
import { cloneDeep } from 'lodash-es';
import dayjs from 'dayjs';
import InvoiceFormDialog from './components/InvoiceFormDialog/index.vue';
import type { IListItem } from './config';
import { canEdit } from './config';
import { omit } from 'lodash-es';

const message = useMessage();
const router = useRouter();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  status: '',
  contractName: '',
  customerName: '',
  time: []
});
const queryFormRef = ref() // 搜索的表单

/** 回款表单弹窗 */
const formProps = ref<{
  show: boolean
  record: any
  action: 'add' | 'edit' | 'view'
  title: string
}>({
  show: false,
  record: null,
  action: 'add',
  title: '',
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { time } = queryParams;
    const payload = {
      ...omit(queryParams, ['time']),
      ...Array.isArray(time) && time.length > 0 && {
        startTime: time[0],
        endTime: time[1]
      }
    };

    const { list: dataList, total: totalValue } = await apis.getInvoiceList(payload);
    list.value = dataList.map(item => {
      const { date } = item;
      return {
        ...item,
        dateFormat: date ? dayjs(date).format('YYYY-MM-DD') : date
      };
    });
    total.value = totalValue;
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

// /**
//  * @function
//  * @desc 新增
//  */
// const handleAdd = () => {
//   formProps.value = {
//     show: true,
//     record: null,
//     action: 'add',
//     title: '新增开票'
//   };
// }

// /**
//  * @function
//  * @desc 查看
//  */
// const handleView = (record) => {
//   formProps.value = {
//     show: true,
//     record: cloneDeep(record),
//     action: 'view',
//     title: '查看开票'
//   };
// }

// /**
//  * @function
//  * @desc 查看详情
//  */
// const handleEdit = (record) => {
//   formProps.value = {
//     show: true,
//     record: cloneDeep(record),
//     action: 'edit',
//     title: '修改开票'
//   };
// }

// /**
//  * @function
//  * @desc 关闭表单弹窗
//  */
// const handleCloseFormDialog = () => {
//   formProps.value.show = false;
// }

// /**
//  * @function
//  * @desc 完成表单填写
//  */
// const handleCompleteFormDialog = () => {
//   handleCloseFormDialog();
//   getList();
// }

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除?`, '提示');
    
    apis.deleteInvoice(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/**
 * @function
 * @desc 开票操作
 */
const handleInvoiceAction = (action: 'view' | 'add' | 'edit' | 'delete', record: any) => {
  if (action === 'add') {
    /** 新增 */
    router.push(`/sale/accountsManage/invoiceFormPage?action=add`);
  } else if (action === 'edit') {
    /** 编辑 */
    router.push(`/sale/accountsManage/invoiceFormPage?action=edit&formId=${record.id}`);
  } else if (action === 'view') {
    /** 编辑 */
    router.push(`/sale/accountsManage/invoiceFormPage?action=view&formId=${record.id}`);
  } else if (action === 'delete') {
    handleDelete(record);
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>