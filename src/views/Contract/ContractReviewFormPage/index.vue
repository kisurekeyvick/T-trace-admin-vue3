<template>
  <ContentWrap>
    <ContractReviewForm 
      :title="title"
      :action="actionRef"
      :readable="disable"
      :visibleBlock="visibleBlock"
      ref="formRef"
    />

    <div class="footer" v-if="!businessKey">
      <el-button :class="[ disable ? 'big-btn' : '' ]" @click="handleCancel">{{ disable ? '返回' : '取消' }}</el-button>
      <template v-if="!disable">
        <el-button type="primary" class="big-btn" @click="handleSave('draft')">保存草稿</el-button>
        <el-button type="primary" class="big-btn" @click="handleSave('audit')">保存并发起审批</el-button>
      </template>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import * as apis from '@/api/contract/contractReview/index';
import { useRouter } from 'vue-router';
import ContractReviewForm from '@/views/Contract/ContractReviewFormPage/components/ContractReviewForm/index.vue';
import { buildTitle } from './config';
import { cloneDeep, omit } from 'lodash-es';
import { pick } from 'min-dash';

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

/**
 * 展示开关
 */
const visibleBlock = {
  /** 市场部 */
  market: false,
  /** 外场 */
  field: false,
  /** 实验室 */
  lab: false,
  /** 综合室 */
  composite: false,
  /** 展示评论 */
  comment: false
}

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  router.push('/sale/contract/contractReviewListManage');
}

/**
 * @function
 * @desc 加载详情数据
 */
const laodDetail = () => {
  if (!formIdRef.value) {
    return;
  }

  apis.getContractReviewDetail({ id: formIdRef.value }).then(res => {
    if (res) {
      // cahceHistoryContract.value = cloneDeep(res);
      formRef.value && formRef.value.onInitFormData(res);
    }
  });
}

/**
 * @function
 * @desc 保存草稿
 */
const saveDraft = (payload: any) => {
  return new Promise((resolve) => {
    apis.createContractReview(payload).then(res => {
      if (res) {
        debugger
        resolve(res)
      }
    })
  })
}

/**
 * @function
 * @desc 保存并发起审批
 */
const saveAudit = async (payload) => {
  const newId = await saveDraft(payload);
  apis.submitContractReview({ id: newId }).then(res => {
    if (res) {
      message.success('保存并发起审批成功');
      handleCancel();
    }
  })
}

/**
 * @function
 * @desc 保存
 */
const handleSave = async (status?: string) => {
  // 烤鱼测试项目1
  // TLBJ20250502000001
  // HT20250503000001
  const formData = await formRef?.value.onGetFormData();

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
  if (status === 'draft') {
    saveDraft(draftPayload).then(() => {
      message.success('保存成功');
      handleCancel();
    });
  } else if (status === 'audit') {
    saveAudit(draftPayload);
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
export default { name: 'ContractReviewFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>