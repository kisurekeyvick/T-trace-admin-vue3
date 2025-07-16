<template>
  <div class="InvoiceForm" v-loading="loading">
    <!-- 【市场部】【开票申请】 -->
    <InvoiceApplyForm 
      :title="title"
      :action="actionRef"
      :readable="disable"
      :inBpmnView="businessKey ? true : false"
      ref="formRef"
    />

    <!-- 【财务部】【开票登记】 -->

    <!-- 非bpmn流程下，才能展示 -->
    <div class="footer" v-if="!businessKey">
      <el-button @click="handleCancel" class="big-btn">{{ disable ? '返回' : '取消' }}</el-button>
      
      <template v-if="actionRef !== 'view'">
        <!-- 普通编辑 -->
        <el-button @click="handleSaveForm('audit')" class="big-btn" type="primary">保存并发起审批</el-button>
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
/** 流程相关信息 */
import { BpmnProcessDefinitionKeyEnum, BpmnSealApplicationStepEnum,
  BpmnProcessList
} from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
import * as ProcessInstanceApi from '@/api/bpm/processInstance';
import { NodeType, CandidateStrategy } from '@/components/SimpleProcessDesignerV2/src/consts';
/** 业务信息 */
import InvoiceApplyForm from './components/InvoiceApplyForm/index.vue';
import * as apis from '@/api/sale/invoice/index';
import { cloneDeep } from 'lodash-es';
import { buildTitle } from './config';

const message = useMessage();
const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
  /** 表单ID */
  businessKey?: string
  queryInfo: {
    id: string
    taskId: string
    processDefinitionKey: BpmnProcessDefinitionKeyEnum | ''
  }
  /** 流程实例 */
  processDetail: any
  activityNodes: ProcessInstanceApi.ApprovalNodeInfo[]
}>();

/** 新增/编辑 */
const formRef = ref();
const actionRef = ref<'add' | 'edit' | 'view'>('add');
const formIdRef = ref<string>('');
const title = ref<string>('');
const disable = ref<boolean>(true);
const loading = ref<boolean>(false);
const cacheFormData = ref();

/** 流程信息 */
const processFinish = ref<boolean>(true);

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  history.go(-1);
}

/**
 * @function
 * @desc 保存
 */
 const handleSaveForm = async (status?: string) => {
  const formData = await formRef?.value.onGetFormData();
  loading.value = true;
  const useApi = actionRef.value === 'add' ? 
    apis.createInvoice(formData) :
    apis.updateInvoice({
      ...formData,
      id: formRef.value
    });

  useApi.then(res => {
    if (res && status === 'audit') {
      message.success('发起审核成功');
      handleCancel();
    }
  }).finally(() => {
    loading.value = false;
  });
}

/**
 * @function
 * @desc 加载表单数据
 */
 const laodFormData = () => {
  if (formIdRef.value) {
    return new Promise((resolve) => {
      loading.value = true;
      apis.getInvoiceDetail(formIdRef.value).then(res => {
        if (res) {
          cacheFormData.value = cloneDeep(res);
          formRef.value.onInitFormData(res);

          resolve('')
        }
      }).finally(() => {
        loading.value = false;
      });
    })
  } else {
    return Promise.reject('');
  }
}

/**
 * @function
 * @desc 合同详情/编辑的参数获取
 */
 const updateQueryParamsByRouter = () => {
  const { query } = router.currentRoute.value;
  const { action, formId } = query as any;
  formIdRef.value = formId || '';
  actionRef.value = action || 'add';
  disable.value = ['view'].includes(actionRef.value);
}

/**
 * @function
 * @desc 应用于bpmn流程合同单预览
 */
const updateQueryParmasByProps = () => {
  const businessKey = props.businessKey;
  actionRef.value = 'view';
  disable.value = true;
  formIdRef.value = businessKey || '';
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
  laodFormData();
})
</script>
<script lang="ts">
export default { name: 'InvoiceFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>