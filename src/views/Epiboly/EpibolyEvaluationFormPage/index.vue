<template>
  <div class="EpibolyEvaluationFormPage" v-loading="loading">
    <EpibolyEvaluationForm 
      :title="title"
      :action="actionRef"
      :readable="disable"
      :inBpmnView="businessKey ? true : false"
      :processInfo="{
        'visibleBlock': visibleBlock,
        'processDetail': processDetail,
        'processFinish': processFinish,
        'businessKey': businessKey
      }"
      ref="formRef"
    />

    <template v-if="businessKey">
      <!-- 处于流程中的展示 -->
      <!-- <el-button type="primary" class="big-btn" @click="handleSave('bpmnSave')">提交</el-button> -->
    </template>
    <template v-else>
      <!-- 正常表单展示 -->
       <div class="footer">
          <el-button :class="[ disable ? 'big-btn' : '' ]" @click="handleCancel">{{ disable ? '返回' : '取消' }}</el-button>
          <template v-if="!disable">
            <el-button type="primary" class="big-btn" @click="handleSave('draft')">保存草稿</el-button>
            <el-button type="primary" class="big-btn" @click="handleSave('audit')">保存并发起审批</el-button>
          </template>
        </div>
    </template>
  </div>
</template>
<script lang="ts" setup>
import * as apis from '@/api/epiboly/evaluation/index';
import { useRouter } from 'vue-router';
import EpibolyEvaluationForm from '@/views/Epiboly/EpibolyEvaluationFormPage/components/EpibolyEvaluationForm/index.vue';
import { buildTitle, formUpdateEnum } from './config';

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
  /** 评审意见 */
  reviewOpinion: {
    show: false,
    disable: false
  },
})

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
      reviewOpinion: {
        show: true,
        disable: true
      }
    };
  }

  if (!processDetail.todoTask) {
    message.error('当前流程无待办任务!')
    return;
  }

  visibleBlock.value = {
    /** 评审意见 */
    reviewOpinion: {
      show: true,
      disable: false
    },
  }
}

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
  router.push('/epiboly/EpibolyEvaluationManage');
}

/**
 * @function
 * @desc bpmn审核表单详情
 */
const loadBpmnDetail = () => {
  apis.getEvaluationDetail({ id: formIdRef.value }).then(res => {
    if (res) {
      formRef.value && formRef.value.onInitFormData({
        source: res,
        action: formUpdateEnum.bpmnFormMountedUpdate
      });
    }
  });
}

/**
 * @function
 * @desc 普通表单详情
 */
const loadBaseDetail = () => {
  apis.getEvaluationDetail({ id: formIdRef.value }).then(res => {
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

    let useApi: any = Promise.reject('')
    if (actionRef.value === 'add') {
      useApi = apis.createEvaluation({
        ...payload
      });
    } else {
      useApi = apis.updateEvaluation({
        ...payload,
        id: formIdRef.value
      });
    }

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
 * @desc 保存并发起审批
 */
const saveAudit = async (payload) => {
  const newId = await saveDraft(payload);
  loading.value = true;
  apis.submitEvaluation({ id: newId }).then(res => {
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
const handleSave = async (action?: string) => {
  const formData = await formRef?.value.onGetFormData(action);

  if (action === 'bpmnSave') {
    /** bpmn流程 */
  } else if (action === 'audit') {
    saveAudit(formData);
  } else if(action === 'draft') {
    saveDraft(formData).then(() => {
      message.success('保存成功');
      handleCancel();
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
export default { name: 'ApplyEpibolyFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>