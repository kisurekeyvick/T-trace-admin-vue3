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
      <el-form-item label="项目类别" prop="projectCategory">
        <el-select 
          v-model="queryParams.projectCategory" clearable class="!w-240px" placeholder="请选择项目类别">
          <el-option
            v-for="dict in projectTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="签约时间" prop="time">
        <el-date-picker
          v-model="queryParams.time"
          type="datetimerange"
          start-placeholder="请选择开始时间"
          end-placeholder="请选择结束时间"
          format="YYYY-MM-DD HH:mm:ss"
          date-format="YYYY/MM/DD ddd"
          time-format="A hh:mm:ss"
        />
      </el-form-item>
      <!-- <el-form-item label="合同周期" prop="rangeTime">
        <el-date-picker
          v-model="queryParams.rangeTime"
          type="datetimerange"
          start-placeholder="请选择开始时间"
          end-placeholder="请选择结束时间"
          format="YYYY-MM-DD HH:mm:ss"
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
        <el-button @click="handleAdd">
          <Icon class="mr-5px" icon="ep:plus" />
          新增合同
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
      <el-table-column align="left" fixed width="200" label="合同编号" prop="no" />
      <el-table-column align="left" fixed width="150" label="项目名称" prop="name" />
      <el-table-column align="left" fixed width="150" label="业务员" prop="ownerUserName" />
      <el-table-column align="left" width="150" label="签约日期" prop="orderDateTime" />
      <el-table-column align="left" width="150" label="客户名称" prop="customerName" />
      <el-table-column align="left" width="150" label="项目所在地" prop="location" />
      <el-table-column align="left" width="100" label="项目类别" prop="projectCategory">
        <template #default="scope">
          <el-tag 
              class="relate-order">
              {{ scope.row.projectCategoryFormat }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" width="200" label="关联订单" prop="businessName">
        <template #default="scope">
          <template v-if="scope.row.businessId">
            <el-tag 
              class="relate-order"
              @click="navigatePriceOrderDetail(scope.row)">
              <el-icon><Link /></el-icon>
              {{ scope.row.businessName }}
            </el-tag>
          </template>
          <template v-else>
            无
          </template>
        </template>
      </el-table-column>
      <el-table-column align="left" label="合同状态" prop="statusFormat">
        <template #default="scope">
          <el-tag 
            :type="scope.row.statusTag">
            {{ scope.row.statusFormat }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" label="联系人" prop="contact" />
      <el-table-column align="left" width="150" label="联系方式" prop="phone" />
      <el-table-column align="left" width="150" label="合同金额(元)" prop="totalPrice" />
      <el-table-column align="left" width="150" label="已回款金额(元)" prop="totalReceivablePrice" />
      <el-table-column align="left" min-width="300" label="备注" prop="remark" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="170"
      >
        <template #default="scope">
          <template v-if="canShowUpload(scope.row)">
            <el-button link type="primary" size="small" @click="handleUpload(scope.row)">
              上传合同
            </el-button>
          </template>
          
          <template v-if="canShowDownlaod(scope.row)">
            <el-button link type="primary" size="small" @click="handleDownload(scope.row)">
              下载合同
            </el-button>
          </template>
          
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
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

    <template v-if="uploadContractProps.show">
      <UploadContract 
        :record="uploadContractProps.record"
        :title="uploadContractProps.title"
        @close="handleCloseUploadContract"
        @complete="handleCompleteUploadContract"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { Link } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import * as apis from '@/api/contract/contractList/index';
import dayjs from 'dayjs';
import download from '@/utils/download';
import { cloneDeep, omit } from 'lodash-es';
import UploadContract from './components/UploadContract/index.vue';
import { getContractStatusOptions, contractStatusList, getProjectTypeOptions,
  projectTypeList
} from './config';
import type { IListItem } from './config';

const message = useMessage();
const router = useRouter();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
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

const queryFormRef = ref() // 搜索的表单
/** 合同状态 */
const contractStatusOptions = ref<any[]>(getContractStatusOptions());
/** 项目类别 */
const projectTypeOptions = ref<any[]>(getProjectTypeOptions());

/** 合同上传弹窗 */
const uploadContractProps = ref<{
  show: boolean
  record: any
  title: string
}>({
  show: false,
  record: null,
  title: ''
})

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/**
 * @function
 * @desc 是否能够下载合同
 */
const canShowDownlaod = (record: any) => {
  const { status, fileUrl } = record;
  if (!fileUrl) {
    return false;
  }
  const numStatus = Number(status);
  return !([0, 10, 20, 25].includes(numStatus))
}

/**
 * @function
 * @desc 是否能够上传合同
 *        草稿、审核退回  允合同上传
 */
const canShowUpload = (record: any) => {
  const { status } = record;
  const numStatus = Number(status);
  return [0, 20].includes(numStatus);
}

/**
 * @function
 * @desc 跳转到订单详情
 */
const navigatePriceOrderDetail = (record: any) => {
  router.push(`/quotedPrice/priceCalculator?action=view&formId=${record.businessId}`);
}

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  const timePayload = {}
  if (Array.isArray(queryParams.time) && queryParams.time.length > 0) {
    const [start, end] = queryParams.time;
    Object.assign(timePayload, {
      startTime: dayjs(new Date(start)).format('YYYY-MM-DD HH:mm:ss'),
      endTime: dayjs(new Date(end)).format('YYYY-MM-DD HH:mm:ss'),
    });
  }

  const payload = {
    ...omit(queryParams, ['time']),
    ...timePayload
  };
  const { list: dataList, total: totalValue } = await apis.getContractList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map(item => {
    const { status, orderDate, projectCategory } = item;
    return {
      ...item,
      statusFormat: contractStatusList[status]?.label || status,
      statusTag: contractStatusList[status]?.tagType || 'info',
      orderDateTime: orderDate ? dayjs(orderDate).format('YYYY-MM-DD') : '无',
      projectCategoryFormat: projectTypeList[projectCategory] || projectCategory
    }
  });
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
    
    apis.deleteContract(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/**
 * @function
 * @desc 编辑报价单
 */
const handleEdit = (record) => {
  router.push(`/contract/contractForm?action=edit&formId=${record.id}`);
}

/**
 * @function
 * @desc 新增合同
 */
const handleAdd = () => {
  router.push(`/contract/contractForm?action=add`);
}

/**
 * @function
 * @desc 下载合同
 */
const handleDownload = async (record) => {
  if (record.fileUrl) {
    window.open(record.fileUrl);
    return;
  }

  const messageInstance = ElMessage({
    message: h('p', { style: 'line-height: 1; font-size: 14px' }, [
      h('span', null, '文件正在下载中......'),
    ]),
    duration: 0
  });

  const payload = {
    // todo:
  }
  const response = await apis.exportContract(payload).finally(() => {
    messageInstance.close();
  });
  const filename = decodeURI(response.info.headers['content-disposition'].split('filename=')[1]);
  download.word(response.data, filename);
}

/**
 * @function
 * @desc 合同上传
 */
const handleUpload = (record) => {
  Object.assign(uploadContractProps.value, {
    show: true,
    record: cloneDeep(record),
    title: `上传 "${record.name}" 合同文件`
  })
}

/**
 * @function
 * @desc 取消上传
 */
const handleCloseUploadContract = () => {
  uploadContractProps.value.show = false;
}

/**
 * @function
 * @desc 完成上传
 */
const handleCompleteUploadContract = () => {
  handleCloseUploadContract();
  handleQuery();
}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
