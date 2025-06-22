<template>
  <div class="EpibolyEvaluationFormPage" v-loading="loading">
    <EpibolyEvaluationForm 
      :title="title"
      :action="actionRef"
      :readable="disable"
      :inBpmnView="businessKey ? true : false"
      ref="formRef"
    />

    <template v-if="businessKey">
      <!-- 处于流程中的展示 -->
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
import { buildTitle } from './config';

const message = useMessage();
const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
  /** 流程实例 */
  businessKey?: string
}>();

/** 新增/编辑 */
const actionRef = ref<'add' | 'edit' | 'view'>('add');
const formIdRef = ref<string>('');
const title = ref<string>('');
const disable = ref<boolean>(true);

/** 实例 */
const formRef = ref<any>(null);

const loading = ref<boolean>(false);

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  router.push('/epiboly/EpibolyEvaluationManage');
}

/**
 * @function
 * @desc 加载详情数据
 */
const laodDetail = () => {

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
      useApi = apis.createPurchase({
        ...payload
      });
    } else {
      useApi = apis.updatePurchase({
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
  apis.submitPurchase({ id: newId }).then(res => {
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
  const formData = await formRef?.value.onGetFormData();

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