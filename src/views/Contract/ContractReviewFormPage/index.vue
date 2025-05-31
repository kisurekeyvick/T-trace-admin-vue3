<template>
  <ContentWrap>
    <div v-loading="loading">
      <ContractReviewForm 
        :title="title"
        :action="actionRef"
        :readable="disable"
        :processInfo="{
          'visibleBlock': visibleBlock,
          'processDetail': processDetail,
          'processFinish': processFinish,
          'businessKey': businessKey
        }"
        ref="formRef"
      />

      <div class="footer" v-if="canShowBpmnSubmitBtn">
        <el-button type="primary" class="big-btn" @click="handleSave('bpmnSave')">提交</el-button>
      </div>
      <div class="footer" v-else-if="canShowCommonSubmitBtn">
        <el-button :class="[ disable ? 'big-btn' : '' ]" @click="handleCancel">{{ disable ? '返回' : '取消' }}</el-button>
        <template v-if="!disable">
          <el-button type="primary" class="big-btn" @click="handleSave('draft')">保存草稿</el-button>
          <el-button type="primary" class="big-btn" @click="handleSave('audit')">保存并发起审批</el-button>
        </template>
      </div>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import * as apis from '@/api/contract/contractReview/index';
import { useRouter } from 'vue-router';
import ContractReviewForm from '@/views/Contract/ContractReviewFormPage/components/ContractReviewForm/index.vue';
import { pick } from 'min-dash';
import { BpmnContractReviewStepEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
import { buildTitle, getBpmnFormData, formUpdateEnum, initFormByBpmnProcess,
  getBpmnUseField, validOpinion
} from './config';

const message = useMessage();
const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
  /** 流程实例中的表单id */
  businessKey?: string
  /** 流程详情信息 */
  processDetail: any
  /** 流程是否已经走完 */
  processFinish: boolean
}>();

/** 新增/编辑 */
const actionRef = ref<'add' | 'edit' | 'view' | 'audit' | 'auditFinish'>('add');
const formIdRef = ref<string>('');
const title = ref<string>('');
const disable = ref<boolean>(true);

/** 实例 */
const formRef = ref<any>(null);

/**
 * 展示开关
 */
const visibleBlock = ref<any>({
  /** 市场部 */
  market: false,
  /** 外场 */
  field: false,
  /** 实验室 */
  lab: false,
  /** 综合室 */
  composite: false,
  /** 展示评论 */
  final: false,
  /** 签名 */
  sign: false
});

const loading = ref<boolean>(false);

/**
 * @function
 * @desc bpmn流程，基于审核步骤，分别展示对应的表单内容
 * @param processDetail 
 */
const bpmnVisibleBlock = (processDetail: any) => {
  if (props.processFinish) {
    /** 如果流程已经走完了，则只需要纯展示即可 */
    visibleBlock.value = {
      /** 市场部 */
      market: true,
      /** 外场 */
      field: true,
      /** 实验室 */
      lab: true,
      /** 综合室 */
      composite: true,
      /** 展示评论 */
      final: true,
      /** 签名 */
      sign: true
    };

    return;
  }

  if (!processDetail.todoTask) {
    message.error('当前流程无待办任务!')
    return;
  }

  const { taskDefinitionKey } = processDetail.todoTask;

  const isFinal = taskDefinitionKey === BpmnContractReviewStepEnum.ContractReviewFinal;
  const isMarket = taskDefinitionKey === BpmnContractReviewStepEnum.ContractReviewMarket;
  const isField = taskDefinitionKey === BpmnContractReviewStepEnum.ContractReviewField;
  const isLab = taskDefinitionKey === BpmnContractReviewStepEnum.ContractReviewLab;
  const isComposite = taskDefinitionKey === BpmnContractReviewStepEnum.ContractReviewComposite;

  visibleBlock.value = {
      /** 市场部 */
    market: isFinal || isMarket,
    /** 外场 */
    field: isFinal || isField,
    /** 实验室 */
    lab: isFinal || isLab,
    /** 综合室 */
    composite: isFinal || isComposite,
    /** 展示评论 */
    final: isFinal,
    /** 是否展示签名 */
    sign: isMarket || isField || isLab || isComposite || isFinal
  };
}

/** 是否能展示bpmn提交按钮 */
const canShowBpmnSubmitBtn = computed(() => {
  return props.businessKey && !disable.value && !props.processFinish
});

/** 是否展示通用表单按钮 */
const canShowCommonSubmitBtn = computed(() => {
  return !props.businessKey
});

watch(() => props.processDetail, (processDetail: any) => {
  if (processDetail) {
    bpmnVisibleBlock(processDetail);
  }
}, { immediate: true })

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  router.push('/sale/contract/contractReviewListManage');
}

/**
 * @function
 * @desc bpmn审核表单详情
 */
const loadBpmnDetail = () => {
  loading.value = true;

  /** 重新加载 */
  apis.getContractReviewDetail({ id: formIdRef.value }).then(resDetail => {
    if (resDetail) {
      if (props.processFinish) {
        /** 设置表单为bpmn流程结束，纯预览 */
        actionRef.value = 'auditFinish';
        disable.value = true;

        /** 流程如果已经结束了，则展示全部内容 */
        const bpmnFormData = initFormByBpmnProcess({
          updateField: 'reviewConclusion', resDetail
        });
        formRef.value && formRef.value.onInitFormData({
          source: resDetail,
          action: formUpdateEnum.bpmnProcessFinish,
          bpmnFormData,
          updateField: 'reviewConclusion'
        });
      } else {
        /** 存在待办任务 */
        const todoTask = props.processDetail.todoTask;
        const useApiName = getBpmnUseField(todoTask);
        const bpmnFormData = initFormByBpmnProcess({
          updateField: useApiName, resDetail
        });
        formRef.value && formRef.value.onInitFormData({
          source: resDetail,
          action: formUpdateEnum.bpmnFormMountedUpdate,
          bpmnFormData,
          updateField: useApiName
        });
      }
    }
  }).finally(() => {
    loading.value = false;
  });
}

/**
 * @function
 * @desc 普通表单详情
 */
const loadBaseDetail = () => {
  apis.getContractReviewDetail({ id: formIdRef.value }).then(res => {
    if (res) {
      formRef.value && formRef.value.onInitFormData({
        source: res,
        action: formUpdateEnum.formDetailUpdate
      });
    }
  });
}

/**
 * @function
 * @desc 加载详情数据
 */
const laodDetail = () => {
  if (!formIdRef.value) {
    return;
  }

  if (props.businessKey) {
    /** bpmn审核表单详情 */
    loadBpmnDetail();
  } else {
    /** 普通表单详情 */
    loadBaseDetail();
  }
}

/**
 * @function
 * @desc 保存草稿
 */
const saveDraft = (payload: any) => {
  return new Promise((resolve) => {
    loading.value = true;
    apis.createContractReview(payload).then(res => {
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
 * @desc 保存并发起审批
 */
const saveAudit = async (payload) => {
  const newId = await saveDraft(payload);
  loading.value = true;
  apis.submitContractReview({ id: newId }).then(res => {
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
 * @desc bpmn的数据保存
 */
const handleBpmnSave = async (formData: any) => {
  const { payload, useApiName } = await getBpmnFormData({
    formData, 
    todoTask: props.processDetail.todoTask
  });
  
  const data = {}
  const { taskDefinitionKey } = props.processDetail.todoTask;
  if (taskDefinitionKey === BpmnContractReviewStepEnum.ContractReviewFinal) {
    /** 技术负责人最终评审 */
    Object.assign(data, {
      id: Number(props.businessKey),
      ...payload
    });
  } else {
    /** 4个部门人的评审 */
    const { signaturePicture } = formData[useApiName];
    if (!signaturePicture) {
      message.warning('请点击按钮进行签名')
      return;
    }

    const isValid = validOpinion(payload);
    if (!isValid) {
      message.warning('请继续完善评审意见');
      return;
    }

    Object.assign(data, {
      id: Number(props.businessKey),
      reviewOpinion: payload
    });
  }

  loading.value = true;
  apis.updateContractReviewOpinion(useApiName, data).then((res) => {
    if (res) {
      message.success('提交成功');

      /** 重新加载 */
      apis.getContractReviewDetail({ id: formIdRef.value }).then(resDetail => {
        if (resDetail) {
          const bpmnFormData = initFormByBpmnProcess({
            updateField: useApiName, resDetail
          });
          formRef.value && formRef.value.onInitFormData({
            source: resDetail,
            action: formUpdateEnum.bpmnFormSubmitUpdate,
            bpmnFormData
          });
        }
      }).finally(() => {
        loading.value = false;
      });
    }
  }).catch(() => {
    loading.value = false;
  });
}

/**
 * @function
 * @desc 基础表单数据保存
 */
const baseFormSave = ({ formData, action }: {
  formData: any; action?: string
}) => {
  const draftPayload = {
    ...pick(formData, [
      'projectName', 'projectCode', 'contractNo','remark'
    ]),
    planStartTime: new Date(dayjs(formData.planStartTime).format('YYYY-MM-DD')).getTime(),
    reviewTime: new Date(dayjs(formData.reviewTime).format('YYYY-MM-DD')).getTime(),
    ...formIdRef.value && {
      id: Number(formIdRef.value)
    }
  };
  
  if (action === 'draft') {
    saveDraft(draftPayload).then(() => {
      message.success('保存成功');
      handleCancel();
    });
  } else if (action === 'audit') {
    saveAudit(draftPayload);
  }
}

/**
 * @function
 * @desc 保存
 */
const handleSave = async (action?: string) => {
  const formData = await formRef?.value.onGetFormData();
 
  if (action === 'bpmnSave') {
    handleBpmnSave(formData);
  } else {
    baseFormSave({
      formData, action
    });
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
  disable.value = actionRef.value === 'view';
}

/**
 * @function
 * @desc 应用于bpmn流程合同评审预览
 */
const updateQueryParmasByProps = () => {
  const formId = props.businessKey;
  formIdRef.value = formId || '';
  disable.value = false;
  actionRef.value = 'audit';
}

const updateQueryParams = () => {
  if (props.businessKey) {
    updateQueryParmasByProps();
    title.value = '';
  } else {
    updateQueryParamsByRouter();
    title.value = buildTitle(actionRef.value);
  }
}

onMounted(() => {
  formRef.value.onResetFormData();

  updateQueryParams();

  laodDetail();
})
</script>
<script lang="ts">
export default { name: 'ContractReviewFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>