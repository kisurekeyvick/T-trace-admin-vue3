<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1200"
    @close="cancel()"
  >
    <ContentWrap>
      <!-- 搜索工作栏 -->
      <el-form
        ref="queryFormRef"
        :inline="true"
        :model="queryParams"
        class="-mb-15px"
        label-width="90px"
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
        <el-form-item label="项目名称" prop="name">
          <el-input
            v-model="queryParams.name"
            class="!w-240px"
            clearable
            placeholder="请输入项目名称"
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
        <!-- <el-form-item label="签约时间" prop="time">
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
        </el-form-item>
      </el-form>
    </ContentWrap>

    <ContentWrap>
      <div class="table-head">
        <span>当前选择的合同：</span>
        <template v-if="selectedContract">
          <el-tag 
            type="success" 
            closable
            @close="handleClearContract"
          >{{ selectedContract?.name }}</el-tag>
        </template>
        <template v-else>
          <el-tag type="info">-- 未选择 --</el-tag>
        </template>
      </div>

      <el-table 
        v-loading="loading"
        :data="list"
        :width="1400"
        ref="radioTableRef"
        row-key="id"
      >
        <el-table-column type="selection" fixed width="40">
          <template #default="scope">
            <el-radio 
              class="radioTableControl"
              v-model="radio" 
              :label="scope.$index" 
              @change="handleRadioChange(scope.$index, scope.row)" 
            />
          </template>
        </el-table-column>
        <el-table-column align="left" fixed width="200" show-overflow-tooltip label="合同编号" prop="no" />
        <el-table-column align="left" fixed width="200" show-overflow-tooltip label="项目名称" prop="name" />
        <el-table-column align="left" width="150" label="业务员" prop="ownerUserName" />
        <el-table-column align="left" width="150" label="合同金额(元)" prop="totalPrice" />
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
        <el-table-column align="left" min-width="100" label="合同状态" prop="statusFormat">
          <template #default="scope">
            <el-tag 
              :type="scope.row.statusTag">
              {{ scope.row.statusFormat }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column align="left" min-width="150" label="联系人" prop="contact" />
        <el-table-column align="left" width="150" label="联系方式" prop="phone" />
        <el-table-column align="left" width="150" label="合同金额(元)" prop="totalPrice" />
        <el-table-column align="left" width="150" label="已回款金额(元)" prop="totalReceivablePrice" />
        <el-table-column align="left" min-width="300" label="备注" prop="remark" />
      </el-table>

      <!-- 分页 -->
      <Pagination
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNo"
        :total="total"
        @pagination="getList"
      />
    </ContentWrap>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="loading" type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { Link } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { ArrowDown } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import * as apis from '@/api/contract/contractList/index';
import dayjs from 'dayjs';
import download from '@/utils/download';
import { cloneDeep, omit } from 'lodash-es';
import { getContractStatusOptions, contractStatusList, getProjectTypeOptions,
  projectTypeList, canShowDownlaod, canShowUpload, canShowDelete, canEdit
} from '@/views/Contract/ContractListManage/config';
import type { IListItem } from '@/views/Contract/ContractListManage/config';
import { ElTable } from 'element-plus';

const message = useMessage();
const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
  choosedContract: any
  title: string
}>();

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

const dialogVisible = ref(true);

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

/**
 * @function
 * @desc 单选
 */
const radio = ref('');
const selectedContract = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedContract.value = cloneDeep(row);
}

/**
 * @function
 * @desc 删除已选的合同
 */
const handleClearContract = () => {
  selectedContract.value = null;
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

/**
 * @function
 * @desc 跳转到订单详情
 */
const navigatePriceOrderDetail = (record: any) => {
  const path = router.resolve({ name: 'PriceCalculator', query: {
    action: 'view',
    formId: record.businessId
  } }).href;

  window.open(path, '_blank');

  // router.push(`/quotedPrice/priceCalculator?action=view&formId=${record.businessId}`);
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
  list.value = dataList.map((item, index) => {
    const { status, orderDate, projectCategory } = item;
    if (selectedContract.value && selectedContract.value.id === item.id) {
      radio.value = index;
    }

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

watch(() => props.choosedContract, (choosedContract) => {
  if (choosedContract) {
    selectedContract.value = choosedContract;
  }
}, { immediate: true })

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 仪器选择提交
 */
const submit = () => {
  if (!selectedContract.value) {
    message.warning(`请选择一个合同`);
    return;
  }

  emit('complete', selectedContract.value);
}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>
<script lang="ts">
export default { name: 'ContractChooseDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>