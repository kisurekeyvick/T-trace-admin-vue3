<template>
  <el-drawer
    v-model="drawerVisible"
    :title="title"
    @close="handleCancel"
  >
    <div class="customer-detail">
      <el-descriptions
        title=""
        direction="horizontal"
        :column="1"
        border
      >
        <el-descriptions-item label="企业名称" label-align="center">{{ record.name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="法人代表" label-align="center">{{ record.legalRepresentative || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系人" label-align="center">{{ record.contacts || '-' }}</el-descriptions-item>
        <el-descriptions-item label="传真" label-align="center">{{ record.facsimile || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话" label-align="center">{{ record.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="固定电话" label-align="center">{{ record.landline || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮政编码" label-align="center">{{ record.zipCode || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱" label-align="center">{{ record.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="地址" label-align="center">{{ record.address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="采样点位" width="50" label-align="center">{{ getPointLocation }}</el-descriptions-item>
        <el-descriptions-item label="开票单位名称" label-align="center">{{ record.invoiceCompanyName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="开票税号" label-align="center">{{ record.invoiceTax || '-' }}</el-descriptions-item>
        <el-descriptions-item label="开票单位地址" label-align="center">{{ record.invoiceCompanyAddress || '-' }}</el-descriptions-item>
        <el-descriptions-item label="开票开户银行" label-align="center">{{ record.invoiceBank || '-' }}</el-descriptions-item>
        <el-descriptions-item label="开票银行账户" label-align="center">{{ record.invoiceBankAccount || '-' }}</el-descriptions-item>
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

/** 传递的参数 */
const props = defineProps<{
  record: any
  title: string
}>();

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

const drawerVisible = ref(true);

/**
 * @desc 取消上传
 */
const handleCancel = () => {
  emit('close');
}

const getPointLocation = computed(() => {
  if (props?.record?.pointLocation ) {
    const list = JSON.parse(props?.record?.pointLocation || '[]');
    return list.map(i => i.label).join('、');
  }

  return '-'
})

</script>
<script lang="ts">
export default { name: 'DetailView' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>