<template>
  <div class="ContractForm" v-loading="loading">
    <ContractForm 
      :title="title"
      :action="actionRef"
      :readable="disable"
      :inBpmnView="businessKey ? true : false"
      ref="formRef"
    />

    <div class="footer" v-if="!businessKey">
      <el-button :class="[ disable ? 'big-btn' : '' ]" @click="handleCancel">{{ disable ? '返回' : '取消' }}</el-button>
      <template v-if="!disable">
        <el-button type="primary" class="big-btn" @click="handleSave('draft')">保存草稿</el-button>
        <el-button type="primary" class="big-btn" @click="handleSave('audit')">保存并发起审批</el-button>
      </template>
    </div>
  </div>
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

/** 传递的参数 */
const props = defineProps<{
  /** 流程实例 */
  businessKey?: string
}>();

/** 新增/编辑 */
const actionRef = ref<'add' | 'edit' | 'view' | 'contractAlteration'>('add');
const formIdRef = ref<string>('');
const copyFormIdRef = ref<string>('');
const title = ref<string>('');
const disable = ref<boolean>(true);

/** 缓存当前的合同详情数据 */
const cahceHistoryContract = ref<any>(null);

/** 实例 */
const formRef = ref<any>(null);

const loading = ref<boolean>(false);

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  router.push('/sale/contract/contractListManage');
}

/**
 * @function
 * @desc 加载详情数据
 */
const laodDetail = () => {
  if (formIdRef.value) {
    loading.value = true;
    apis.getContractDetail({ id: formIdRef.value }).then(res => {
      if (res) {
        cahceHistoryContract.value = cloneDeep(res);
        formRef.value && formRef.value.onInitFormData(res);
      }
    }).finally(() => {
      loading.value = false;
    });
  } else if (copyFormIdRef.value) {
    // loading.value = true;
    // apis.getContractDetail({ id: copyFormIdRef.value }).then(res => {
    //   if (res) {
    //     cahceHistoryContract.value = cloneDeep(res);
    //     formRef.value && formRef.value.onInitFormData(res);
    //   }
    // }).finally(() => {
    //   loading.value = false;
    // });
  }
}

/**
 * @function
 * @desc 保存
 */
const handleSave = async (status?: string) => {
  console.log('formRef?.value', formRef?.value)

  loading.value = true;
  const formData = await formRef?.value.onGetFormData();
  const useApi = actionRef.value === 'add' ? 
    apis.createContract(formData) : 
    apis.updateContract({
      ...omit(formData, ['orderDate']),
      // orderDate: cahceHistoryContract.value.orderDate ? cahceHistoryContract.value.orderDate : `${new Date(dayjs().format('YYYY-MM-DD')).getTime()}`,
      id: Number(formIdRef.value)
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
  }).finally(() => {
    loading.value = false;
  });
}

/**
 * @function
 * @desc 合同详情/编辑的参数获取
 */
const updateQueryParamsByRouter = () => {
  const { query } = router.currentRoute.value;
  const { action, formId, copyFormId } = query as any;
  formIdRef.value = formId || '';
  copyFormIdRef.value = copyFormId || '';
  actionRef.value = action || 'add';
  disable.value = actionRef.value === 'view';
}

/**
 * @function
 * @desc 应用于bpmn流程合同单预览
 */
const updateQueryParmasByProps = () => {
  const formId = props.businessKey;
  formIdRef.value = formId || '';
  actionRef.value = 'view';
  disable.value = true;
}

const updateQueryParams = () => {
  if (props.businessKey) {
    updateQueryParmasByProps();
  } else {
    updateQueryParamsByRouter();
    title.value = buildTitle(actionRef.value);
  }
}

onMounted(() => {
  updateQueryParams();

  laodDetail();
})
</script>
<script lang="ts">
export default { name: 'ContractFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>