<template>
  <el-drawer
    v-model="drawerVisible"
    :title="title"
    @close="handleCancel"
  >
    <div class="contract-detail">
      <el-descriptions
        title=""
        direction="horizontal"
        :column="1"
        border
      >
        <el-descriptions-item label="合同编号" label-align="center">{{ detail.no || '-' }}</el-descriptions-item>
        <el-descriptions-item label="合同签约时间" label-align="center">{{ detail.orderDateTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="业务员" width="50" label-align="center">{{ detail.ownerUserName }}</el-descriptions-item>
        <el-descriptions-item label="项目名称" label-align="center">{{ detail.name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="关联订单" label-align="center">
          <el-tag 
            class="relate-order"
            @click="navigatePriceOrderDetail()">
            <el-icon><Link /></el-icon>
            {{ detail.businessName }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="合同单位" label-align="center">{{ detail.customerName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系人" label-align="center">{{ detail.contact || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系方式" label-align="center">{{ detail.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="项目所在地" label-align="center">{{ detail.location || '-' }}</el-descriptions-item>
        <el-descriptions-item label="项目类别" label-align="center">{{ detail.projectCategoryFormat || '-' }}</el-descriptions-item>
        <el-descriptions-item label="合同周期" label-align="center">{{ detail.periodTime }}</el-descriptions-item>
        <el-descriptions-item label="折扣率(%)" label-align="center">{{ detail.discountPercent || '-' }}</el-descriptions-item>
        <el-descriptions-item label="人工差旅费(元)" label-align="center">{{ detail.travelPrice || '-' }}</el-descriptions-item>
        <el-descriptions-item label="合同金额(元)" label-align="center">{{ detail.totalPrice || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" label-align="center">{{ detail.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
    </div>

    <template #footer>
      <div style="flex: auto">
        <el-button @click="handleCancel">关闭</el-button>
      </div>
    </template>
  </el-drawer>
</template>
<script lang="ts" setup>
import { Link } from '@element-plus/icons-vue';
import * as apis from '@/api/contract/contractList/index';
import { formatResponeData } from '@/views/Contract/ContractFormPage/components/ContractForm/config';
import { projectTypeList } from '@/views/Contract/ContractListManage/config';
import dayjs from 'dayjs';

const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
  record: any
  title: string
}>();

/** 详情数据 */
const detail = ref<any>({})

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

const drawerVisible = ref(true);

/**
 * @desc 取消
 */
const handleCancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 跳转到订单详情
 */
const navigatePriceOrderDetail = () => {
  const path = router.resolve({ name: 'PriceCalculator', query: {
    action: 'view',
    formId: detail.value.businessId
  } }).href;

  window.open(path, '_blank');
  // router.push(`/sale/quotedPrice/priceCalculator?action=view&formId=${detail.value.businessId}`);
}

/**
 * @function
 * @desc 更新合同详情
 */
const updateDetail = () => {
  Object.assign(detail.value, {
    ...props.record
  });
  
  apis.getContractDetail({ id: props.record.id }).then(async (res) => {
    if (res) {
      /**
       * TODO: 等待联调走通
       */
      const { nextBusinessInfo, nextContractInfo } = await formatResponeData(res);
      const { projectCategory, startTime, endTime } = res;
      Object.assign(detail.value, {
        ...res,
        ...nextContractInfo,
        ...nextBusinessInfo,
        projectCategoryFormat: projectTypeList[projectCategory] || '-',
        periodTime: `${dayjs(startTime).format('YYYY/MM/DD HH:mm')} ~ ${dayjs(endTime).format('YYYY/MM/DD HH:mm')}`
      })
    }
  });
}

onMounted(() => {
  updateDetail();
})
</script>
<script lang="ts">
export default { name: 'ContractDetailDrawer' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>