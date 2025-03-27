<template>
  <ContentWrap>
    <ContractForm 
      :title="title"
      :action="actionRef"
      :readable="false"
      ref="formRef"
    />

    <div class="footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" class="big-btn" @click="handleSave('draft')">保存草稿</el-button>
      <el-button type="primary" class="big-btn" @click="handleSave('audit')">保存并发起审批</el-button>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import { useRouter } from 'vue-router';
import * as apis from '@/api/contract/contractList/index';
import ContractForm from '@/views/Contract/ContractFormPage/components/ContractForm/index.vue';
import { buildTitle } from './config';
import { cloneDeep, omit } from 'lodash-es';

const message = useMessage();
const router = useRouter();

/** 新增/编辑 */
const actionRef = ref<string>('add');
const formIdRef = ref<string>('');
const title = ref<string>('');

/** 缓存当前的合同详情数据 */
const cahceHistoryContract = ref<any>(null);

/** 实例 */
const formRef = ref<any>(null);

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
      cahceHistoryContract.value = cloneDeep(res);
      formRef.value && formRef.value.onInitFormData(res);
    }
  });
}

/**
 * @function
 * @desc 保存
 */
const handleSave = async (status?: string) => {
  console.log('formRef?.value', formRef?.value)

  const formData = await formRef?.value.onGetFormData();
  const useApi = actionRef.value === 'add' ? 
    apis.createContract(formData) : 
    apis.updateContract({
      ...omit(formData, ['orderDate']),
      orderDate: cahceHistoryContract.value.orderDate ? cahceHistoryContract.value.orderDate : dayjs().format('YYYY-MM-DD'),
      id: formIdRef.value
    });
    
  useApi.then(res => {
    if (res) {
      if (res && status === 'audit') {
        /** 保存之后，立即发起上级审核 */
        apis.submitContract({
          id: res
        }).then(resData => {
          if (resData) {
            message.success('发起审核成功');
            handleCancel();
          }
        });
      } else {
        /** 保存草稿 */
        message.success('保存成功');
        handleCancel();
      }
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