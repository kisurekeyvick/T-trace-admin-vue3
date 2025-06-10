<template>
  <div class="PurchaseContractForm" v-loading="loading">
    <PurchaseContractForm 
      :title="title"
      :action="actionRef"
      :readable="disable"
      :inBpmnView="businessKey ? true : false"
      @change="handleFormChange"
      ref="formRef"
    />

    <template v-if="businessKey">
      <!-- 处于流程中的展示 -->
      <div class="footer bpmnFooter">
        <div class="bpmnFooter-price">
          合计人民币元（大写）：
          <span class="price-value">{{ totalPriceText }}</span>
        </div>
      </div>
    </template>
    <template v-else-if="pageFromRef === 'ledger'">
      <!-- 处于台账的展示 -->
      <div class="footer">
        <el-button class="big-btn" @click="handleCancel">取消</el-button>
        <el-button type="primary" class="big-btn" @click="handleSave('draft')">保存</el-button>

        <div class="footer-price">
          合计人民币元（大写）：
          <span class="price-value">{{ totalPriceText }}</span>
        </div>
      </div>
    </template>
    <template v-else>
      <!-- 正常表单展示 -->
      <div class="footer">
        <el-button :class="[ disable ? 'big-btn' : '' ]" @click="handleCancel">{{ disable ? '返回' : '取消' }}</el-button>
        <template v-if="!disable">
          <el-button type="primary" class="big-btn" @click="handleSave('draft')">保存草稿</el-button>
          <el-button type="primary" class="big-btn" @click="handleSave('audit')">保存并发起审批</el-button>
        </template>

        <div class="footer-price">
          合计人民币元（大写）：
          <span class="price-value">{{ totalPriceText }}</span>
        </div>
      </div>
    </template>
  </div>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import * as apis from '@/api/contract/purchaseList/index';
import * as purchaseQCApis from '@/api/contract/purchaseQCList/index';
import { useRouter } from 'vue-router';
import PurchaseContractForm from '@/views/Purchase/PurchaseFormPage/components/PurchaseContractForm/index.vue';
import type { IChangePayload } from '@/views/Purchase/PurchaseFormPage/components/PurchaseContractForm/config';
import { payloadActionEnum } from '@/views/Purchase/PurchaseFormPage/components/PurchaseContractForm/config';
import { buildTitle, priceFormat } from './config';
import { cloneDeep, omit } from 'lodash-es';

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
const copyPurchaseQCIdRef = ref<string>('');
const pageFromRef = ref<string>('');
const title = ref<string>('');
const disable = ref<boolean>(true);

/** 缓存当前的合同详情数据 */
const cahceHistoryContract = ref<any>(null);

/** 实例 */
const formRef = ref<any>(null);

const loading = ref<boolean>(false);

/** 最终价格 */
const totalPriceText = ref<string | undefined>('');

/** 最终价格 */
// const finalPrice = ref<number | undefined>(undefined);

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  if (pageFromRef.value === 'ledger') {
    history.go(-1);
  } else {
    router.push('/purchase/manage/purchaseListManage');
  }
  
}

const handleFormChange = (event: IChangePayload) => {
  if (event.action === payloadActionEnum.priceUpdate) {
    // finalPrice.value = event.payload.value;
    totalPriceText.value = event.payload.totalPriceText;
  } 
}

/**
 * @function
 * @desc 加载详情数据
 */
const laodDetail = () => {
  if (copyPurchaseQCIdRef.value) {
    purchaseQCApis.getPurchaseQCDetail({ id: copyPurchaseQCIdRef.value }).then(res => {
      if (res) {
        formRef.value && formRef.value.onInitFormData(res);
      }
    });
  } else if (formIdRef.value) {
    apis.getPurchaseDetail({ id: formIdRef.value }).then(res => {
      if (res) {
        formRef.value && formRef.value.onInitFormData(res);
      }
    });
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
  const { action, formId, copyPurchaseQCId, pageFrom } = query as any;
  formIdRef.value = formId || '';
  copyPurchaseQCIdRef.value = copyPurchaseQCId || '';
  actionRef.value = action || 'add';
  pageFromRef.value = pageFrom || '';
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
export default { name: 'PurchaseFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>