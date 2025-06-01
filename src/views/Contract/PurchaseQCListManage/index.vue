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
      <el-form-item label="创建时间" prop="time">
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
        <el-button @click="purchaseFormAction('add')">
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
    >
      <el-table-column align="left" fixed width="150" label="项目名称" prop="name" />
      <el-table-column align="left" fixed width="150" label="供应商" prop="supplierName" />
      <el-table-column align="left" fixed width="150" label="联系人" prop="contact" />
      <el-table-column align="left" fixed width="150" label="业务员" prop="ownerUserName" />
      <el-table-column align="left" width="150" label="签订时间" prop="orderDateFormat" />
      <el-table-column align="left" width="150" label="合同有效期" prop="expireTimeFormat" />
      <el-table-column align="left" width="150" label="签订地点" prop="location" />
      <el-table-column align="left" width="150" label="优惠后金额(元)" prop="totalPrice" />
      <el-table-column align="left" width="150" label="付款方式" prop="paymentMethod" />
      <el-table-column align="left" width="150" label="到货时间" prop="arrivalTime" />
      <el-table-column align="left" width="150" label="创建时间" prop="createTimeFormat" />
      <el-table-column align="left" label="备注" prop="remark" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="300"
      >
        <template #default="scope">  
          <el-button link type="info" size="small" @click="purchaseFormAction('view', scope.row)">
            查看
          </el-button>
          <el-button link type="success" size="small" @click="purchaseFormAction('download', scope.row)">
            下载合同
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
  no: '',
  name: '',
  ownerUserName: '',
  projectCategory: '',
  time: [],
  // rangeTime: [],
  status: undefined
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
 * @desc 下载报价单
 */
 const handleDownload = async (record) => {
  const queryParams = {
    id: record.id
  };

  const messageInstance = ElMessage({
    message: h('p', { style: 'line-height: 1; font-size: 14px' }, [
      h('span', null, '文件正在下载中......'),
    ]),
    duration: 0
  });

  const data = await apis.exportPurchaseQC(queryParams).finally(() => {
    messageInstance.close();
  });
  download.word(data, '购销合同起草.doc');
}

/**
 * @function
 * @desc 对合同申请弹窗
 */
const purchaseFormAction = (action: 'add' | 'edit' | 'becomeContract' | 'download', record: any) => {
  if (action === 'download') {
    /** 下载合同 */
    handleDownload(record);
  } else {
    const getUrl = () => {
      let url  = '';
      
      if (action === 'becomeContract') {
        url = `/sale/contract/purchaseFormPage?action=add&copyPurchaseQCId=${record.id}`;
      } else {
        url = `/sale/contract/purchaseQCFormPage?action=${action}&formId=${record.id}`;
      }
      
      return url;
    }
    router.push(getUrl());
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