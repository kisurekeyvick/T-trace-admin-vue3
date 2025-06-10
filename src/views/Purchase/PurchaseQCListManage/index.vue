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
      <el-form-item label="项目名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入项目名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="供应商" prop="supplierName">
        <el-input
          v-model="queryParams.supplierName"
          class="!w-240px"
          clearable
          placeholder="请输入业务员姓名"
          @keyup.enter="handleQuery"
        />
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
          v-model="queryParams.expireTime"
          type="daterange"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD"
          date-format="YYYY/MM/DD ddd"
          time-format="A hh:mm:ss"
        />
      </el-form-item>
      <!-- <el-form-item label="到货时间" prop="arrivalTime">
        <el-date-picker
          class="!w-240px"
          v-model="queryParams.arrivalTime"
          type="daterange"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD"
          date-format="YYYY/MM/DD ddd"
          time-format="A hh:mm:ss"
        />
      </el-form-item> -->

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
          新增起草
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
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="项目名称" prop="name" />
      <el-table-column align="left" fixed width="150" show-overflow-tooltip label="供应商" prop="supplierName" />
      <el-table-column align="left" fixed width="150" label="联系人" prop="contact" />
      <el-table-column align="left" fixed width="150" label="业务员" prop="ownerUserName" />
      <el-table-column align="left" width="150" label="签订时间" prop="orderDateFormat" />
      <el-table-column align="left" width="150" label="合同有效期" prop="expireTimeFormat" />
      <el-table-column align="left" width="150" show-overflow-tooltip label="签订地点" prop="location" />
      <el-table-column align="left" width="150" label="优惠后金额(元)" prop="totalPrice" />
      <el-table-column align="left" width="150" label="付款方式" prop="paymentMethod" />
      <el-table-column align="left" width="150" show-overflow-tooltip label="到货时间" prop="arrivalTime" />
      <el-table-column align="left" width="150" label="创建时间" prop="createTimeFormat" />
      <el-table-column align="left" label="备注" show-overflow-tooltip prop="remark" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="270"
      >
        <template #default="scope">  
          <el-button link type="info" size="small" @click="purchaseFormAction('view', scope.row)">
            查看
          </el-button>
          <el-button link type="success" size="small" @click="purchaseFormAction('download', scope.row)">
            下载
          </el-button> 
          <el-button link type="success" size="small" @click="purchaseFormAction('becomeContract', scope.row)">
            成为购销合同
          </el-button> 
          <el-button link type="primary" size="small" @click="purchaseFormAction('edit', scope.row)">
            编辑
          </el-button> 
          <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
            删除
          </el-button>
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
import * as apis from '@/api/contract/purchaseQCList/index';
import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';
import download from '@/utils/download';
import { getTimeList } from '@/utils/common';
import { cloneDeep, omit } from 'lodash-es';
import { getContractStatusOptions, contractStatusList,
  canShowLaunchAudit, canShowEdit, canShowDelete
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
  name: '',
  supplierName: '',
  ownerUserName: '',
  orderDate: [],
  expireTime: [],
  // arrivalTime: []
});

/** 合同状态 */
const contractStatusOptions = ref<any[]>(getContractStatusOptions());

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
    ...omit(queryParams, ['orderDate', 'expireTime', 'arrivalTime']),
    ...getTimeList(orderDate, ['orderDateStart', 'orderDateEnd']),
    ...getTimeList(expireTime, ['expireTimeStart', 'expireTimeEnd']),
    // ...getTimeList(arrivalTime, ['arrivalTimeStartTime', 'arrivalTimeEndTime']),
  };
  
  const { list: dataList, total: totalValue } = await apis.getPurchaseQCList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map(item => {
    const { createTime, status, expireTime, orderDate } = item;
    return {
      ...item,
      statusFormat: contractStatusList[status]?.label || status,
      createTimeFormat: createTime ? dayjs(createTime).format('YYYY-MM-DD') : '无',
      expireTimeFormat: expireTime ? dayjs(expireTime).format('YYYY-MM-DD') : '无',
      orderDateFormat: orderDate ? dayjs(orderDate).format('YYYY-MM-DD') : '无',
    }
  });
  total.value = totalValue;
}

/**
 * @function
 * @desc 下载购销起草合同
 */
 const handleDownload = async (record) => {
  const messageInstance = ElMessage({
    message: h('p', { style: 'line-height: 1; font-size: 14px' }, [
      h('span', null, '文件正在下载中......'),
    ]),
    duration: 0
  });

  const data = await apis.exportPurchaseQC({ id: record.id }).finally(() => {
    messageInstance.close();
  });
  download.word(data, '购销合同起草.docx');
}

/**
 * @function
 * @desc 对合同申请弹窗
 */
const purchaseFormAction = (action: 'add' | 'view' | 'edit' | 'becomeContract' | 'download', record?: any) => {
  if (action === 'download') {
    /** 下载合同 */
    handleDownload(record);
  } else if (action === 'becomeContract') {
    router.push(`/purchase/manage/purchaseFormPage?action=add&copyPurchaseQCId=${record.id}`);
  } else if (action === 'view') {
    router.push(`/purchase/manage/purchaseQCFormPage?action=view&formId=${record.id}`);
  } else if (action === 'add') {
    router.push(`/purchase/manage/purchaseQCFormPage?action=add`);
  } else if (action === 'edit') {
    router.push(`/purchase/manage/purchaseQCFormPage?action=edit&formId=${record.id}`);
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
    
    apis.deletePurchaseQC(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>