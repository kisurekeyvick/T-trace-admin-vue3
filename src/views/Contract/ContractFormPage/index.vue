<template>
  <ContentWrap>
    <ContractForm 
      :title="title"
    />
  </ContentWrap>
</template>
<script lang="ts" setup>
import { useRouter } from 'vue-router';
import * as apis from '@/api/contract/contractList/index';
import ContractForm from '@/views/Contract/ContractFormPage/components/ContractForm/index.vue';
import dayjs from 'dayjs';
import { buildTitle } from './config';

const message = useMessage();
const router = useRouter();

/** 新增/编辑 */
const actionRef = ref<string>('add');
const formIdRef = ref<string>('');
const title = ref<string>('');

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  router.push('/contract/contractListManage');
}

/**
 * @function
 * @desc 加载详情数据
 */
 const laodDetail = () => {
  if (!formIdRef.value) {
    return;
  }

  apis.getContractDetail({ id: formIdRef.value }).then(res => {
    if (res) {
      debugger
      // LeftFormRef.value && LeftFormRef.value.onInitFormData(res);
    }
  });
}


onMounted(() => {
  const { query } = router.currentRoute.value;
  const { action, formId } = query as any;
  formIdRef.value = formId || '';
  actionRef.value = action || 'add';

  title.value = buildTitle(actionRef.value);

  laodDetail();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>