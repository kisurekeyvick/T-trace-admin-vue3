<template>
  <div class="PurchaseApplyForm" v-loading="loading">
    <!-- 申请表单 -->
    <ApplyForm 
      :title="title"
      :action="actionRef"
      :readable="disable"
      :inBpmnView="businessKey ? true : false"
      ref="formRef"
    />

    <!-- 非bpmn流程下，才能展示 -->
    <div class="footer" v-if="!businessKey">
      <el-button @click="handleCancel" class="big-btn">{{ disable ? '返回' : '取消' }}</el-button>
      
      <template v-if="actionRef !== 'view'">
        <el-button @click="handleSaveForm('draft')" class="big-btn" type="primary">保存草稿</el-button>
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
import ApplyForm from './components/ApplyForm/index.vue';
import * as apis from '@/api/contract/purchaseApply';
import { buildTitle, formUpdateEnum } from './config';
import { cloneDeep } from 'lodash-es';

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
 * @desc 保存并发起审批
 */
const saveAudit = async (payload) => {
  const newId = await saveDraft(payload);
  loading.value = true;
  apis.submitPurchaseApplication(newId as number).then(res => {
    if (res) {
      message.success('保存并发起审批成功');
      handleCancel();
    }
  }).finally(() => {
    loading.value = false;
  });
}

/**
 * @function
 * @desc 保存
 */
const saveDraft = (formData) => {
  return new Promise((resolve) => {
    loading.value = true;

    const useApi = actionRef.value === 'add' ? 
    apis.createPurchaseApplication(formData) :
    apis.updatePurchaseApplication({
      ...formData,
      id: formRef.value
    });

    useApi.then(res => {
      if (res) {
        resolve(res)
      }
    }).finally(() => {
      loading.value = false;
    });
  })
}

/**
 * @function
 * @desc 保存
 */
const handleSaveForm = async (action?: string) => {
  const formData = await formRef?.value.onGetFormData();

  if (action === 'audit') {
    saveAudit(formData);
  } else if (action === 'draft') {
    saveDraft(formData).then(() => {
      message.success('保存成功');
      handleCancel();
    });
  }
}

/**
 * @function
 * @desc 普通表单详情
 */
// const loadBaseDetail = () => {
//   apis.getPurchaseApplication(formIdRef.value).then(res => {
//     if (res) {
//       formRef.value && formRef.value.onInitFormData({
//         source: res,
//         action: formUpdateEnum.formDetailUpdate
//       });
//     }
//   });
// }

/**
 * @function
 * @desc 加载表单数据
 */
const laodDetail = () => {
  if (formIdRef.value) {
    return new Promise((resolve) => {
      loading.value = true;
      apis.getPurchaseApplication(formIdRef.value).then(res => {
        if (res) {
          cacheFormData.value = cloneDeep(res);
          debugger
          formRef.value.onInitFormData({
            source: res,
            action: formUpdateEnum.formDetailUpdate
          });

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
  laodDetail();
})
</script>
<script lang="ts">
export default { name: 'PurchaseApplyFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>