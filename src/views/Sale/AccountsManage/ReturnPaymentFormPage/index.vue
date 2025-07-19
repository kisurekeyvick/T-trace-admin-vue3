<template>
  <div class="ReturnPaymentFormPage" v-loading="loading">
    <!-- 【市场部】【回款申请】 -->
    <ReturnPaymentApplyForm 
      :title="title"
      :action="actionRef"
      :readable="disable"
      :inBpmnView="businessKey ? true : false"
      ref="formRef"
    >
      <!-- <template #FinanceReturnPaymentForm>
        <template v-if="financeReturnPaymentFormProps.show">
          <el-divider content-position="left">财务确认回款登记</el-divider>
          <div class="RefundFormBox">
            <FinanceReturnPaymentForm 
              :action="financeReturnPaymentFormProps.action"
              @complete="handleFinanceReturnPaymentFormSubmit"
              ref="financeReturnPaymentFormRef"
            />
          </div>
        </template>
      </template> -->
    </ReturnPaymentApplyForm>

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
import { BpmnProcessDefinitionKeyEnum, BpmnFinanceInvoiceStepEnum,
  BpmnProcessList
} from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
import * as ProcessInstanceApi from '@/api/bpm/processInstance';
import { NodeType, CandidateStrategy } from '@/components/SimpleProcessDesignerV2/src/consts';
/** 业务信息 */
import ReturnPaymentApplyForm from './components/ReturnPaymentApplyForm/index.vue';
import FinanceReturnPaymentForm from './components/FinanceReturnPaymentForm/index.vue';
import * as apis from '@/api/sale/returnPayment/index';
import { cloneDeep } from 'lodash-es';
import { buildTitle } from './config';
import { pick } from 'min-dash';
import { setupScannerListener } from '@/utils/barcode-listener';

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

//扫码枪扫码监听取消函数
let removeBarCodeListener: (() => void) | undefined;

/** 
 * @desc 财务审批参数配置信息
 */
const financeReturnPaymentFormRef = ref();
const financeReturnPaymentFormProps = ref<{
  /**
   * @desc 
   * 页面处于bpm/process-instance/detail 才会展示
   */
  show: boolean
  /** @desc 
   * 处于流程中，并且是财务审核，才能进行编辑
   * 如果流程结束了，action会被设置为view
   */
  action: 'edit' | 'view' | ''
}>({
  show: false,
  action: ''
});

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
    apis.createReturnPayment(formData) :
    apis.updateReturnPayment({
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
      apis.getReturnPaymentDetail(formIdRef.value).then(res => {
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
 * @desc 财务部开票
 */
const handleRefundFormSubmit = (formData: any) => {
  loading.value = true;
  apis.updateReturnPayment({
    ...formData,
    id: Number(formIdRef.value)
  }).then((res) => {
    if (res) {
      message.success('保存成功');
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
  const { action, formId } = query as any;
  formIdRef.value = formId || '';
  actionRef.value = action || 'add';
  disable.value = ['view'].includes(actionRef.value);

  if (action === 'view') {
    financeReturnPaymentFormProps.value = { show: true, action: 'view' };
  }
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

  const todoTask = props?.processDetail?.todoTask;
  if (todoTask) {
    const { taskDefinitionKey } = todoTask;
    const inProcessStep = taskDefinitionKey === BpmnFinanceInvoiceStepEnum.InvoiceProcessing;
    if (inProcessStep) {
      /** 财务审核，展示且能够编辑 */
      financeReturnPaymentFormProps.value = { show: true, action: 'edit' };
    } else {
      /** 非财务审核，则不展示 */
      financeReturnPaymentFormProps.value = { show: false, action: '' };
    }
  } else {
    /** 流程已经走完 */
    financeReturnPaymentFormProps.value = { show: true, action: 'view' };
  }
}

watch(() => props.processDetail, (processDetail: any) => {
  if (processDetail) {
    updateQueryParmasByProps();
  }
});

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
  laodFormData().then(() => {
    if (financeReturnPaymentFormProps.value.show) {
      financeReturnPaymentFormRef.value.onInitFormData(cacheFormData.value);
    }
  });
})

onActivated(() => {
  removeBarCodeListener = setupScannerListener((code) => {
    console.log('扫码结果：', code);
  });
});

onDeactivated(() => {
  removeBarCodeListener?.();
});

onBeforeUnmount(() => {
  removeBarCodeListener?.();
});
</script>
<script lang="ts">
export default { name: 'ReturnPaymentFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>