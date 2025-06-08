<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1250"
    @close="cancel()"
  >
    <ContentWrap>
      <!-- 搜索工作栏 -->
      <el-form
        ref="queryFormRef"
        :inline="true"
        :model="queryParams"
        class="-mb-15px"
        label-width="100px"
      >
      <el-form-item label="报价单号" prop="no">
        <el-input
          v-model="queryParams.no"
          class="!w-240px"
          clearable
          placeholder="请输入报价单号"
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
        <el-form-item label="客户" prop="customerName">
          <el-input
            v-model="queryParams.customerName"
            class="!w-240px"
            clearable
            placeholder="请输入客户"
            @keyup.enter="handleQuery"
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
        </el-form-item>
      </el-form>
    </ContentWrap>

    <!-- 列表 -->
    <ContentWrap>
      <el-alert 
        :closable="false"
        title="注意：只能选择已审核通过，并且没有被关联过的报价单" type="warning" show-icon>
        <template #icon>
          <Bell />
        </template>
      </el-alert>
      
      <div class="table-head">
        <span>当前选择报价单：</span>
        <template v-if="selectedPriceOrder">
          <el-tag 
            type="success" 
            closable
            @close="handleClosePriceOrder"
          >{{ selectedPriceOrder?.name }}</el-tag>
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
        class="ChoosePriceQuoteDialogTable"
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
        <el-table-column align="left" fixed width="200" label="报价单号" prop="no" />
        <el-table-column align="left" fixed width="150" label="项目名称" prop="name" />
        <el-table-column align="left" width="150" label="客户" prop="customerName" />
        <el-table-column align="left" min-width="150" label="报价金额(元)" prop="totalPrice" />
        <!-- <el-table-column align="left" width="150" label="联系人" prop="contact" />
        <el-table-column align="left" width="150" label="电话" prop="phone" /> -->
        <el-table-column align="left" width="150" label="制单人" prop="ownerUserName" />
        <el-table-column align="left" min-width="150" label="状态" prop="statusFormat">
          <template #default="scope">
            <el-tag :type="scope.row.statusTagType">{{ scope.row.statusFormat }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="left" min-width="200" label="创建时间" prop="createTimeFormat" />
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
        <el-button :loading="loading" type="primary" @click="submit()">完成选择</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as apis from '@/api/quotedPrice/record/index';
import { Bell } from '@element-plus/icons-vue';
import { priceFormat } from '@/views/PriceQuote/PriceCalculator/config';
import { getRecordAbnormalOptions, recordStatusList } from '@/views/PriceQuote/PriceRecordList/config';
import type { IListItem, IOptions } from '@/views/PriceQuote/PriceRecordList/config';
import dayjs from 'dayjs';
import { cloneDeep } from 'lodash-es';
import { ElTable } from 'element-plus';
import { omit } from 'lodash-es';

const message = useMessage();

/** 弹窗是否展示 */
const dialogVisible = ref<boolean>(true);

/** 列表加载数据 */
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  no: '',
  name: '',
  customerName: '',
  signContract: false,
  /** 状态为3，代表通过审核通过 */
  status: 3
})

const queryFormRef = ref() // 搜索的表单

/** 传递的参数 */
const props = defineProps<{
  choosedBusiness: any
  title: string
}>();

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @function
 * @desc 单选
 */
const radio = ref('');
const selectedPriceOrder = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedPriceOrder.value = cloneDeep(row);
}

watch(() => props.choosedBusiness, (choosedBusiness) => {
  if (choosedBusiness) {
    selectedPriceOrder.value = choosedBusiness;
  }
}, { immediate: true })

/**
 * @function
 * @desc 取消选择
 */
const handleClosePriceOrder = () => {
  selectedPriceOrder.value = null;
  radio.value = '';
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

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  const payload = {
    ...omit(queryParams, ['time']),
  };
  const { list: dataList, total: totalValue } = await apis.getQuotePriceRecordList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map((item, index) => {
    if (selectedPriceOrder.value && selectedPriceOrder.value.id === item.id) {
      radio.value = index;
    }

    const { createTime, totalPrice } = item;
    return {
      ...item,
      createTimeFormat: dayjs(createTime).format('YYYY-MM-DD HH:mm:ss'),
      totalPriceFormat: totalPrice ? priceFormat(totalPrice) : totalPrice,
      statusFormat: recordStatusList[item.status]['label'],
      statusTagType: recordStatusList[item.status]['tagType']
    }
  });
  total.value = totalValue;
}

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 人员选择提交
 */
const submit = () => {
  if (!selectedPriceOrder.value) {
    message.warning(`请选择一个订单`);
    return;
  }

  emit('complete', selectedPriceOrder.value);
}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>
<script lang="ts">
export default { name: 'ChoosePriceQuoteDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>