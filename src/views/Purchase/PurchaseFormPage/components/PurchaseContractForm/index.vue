<template>
  <div class="PurchaseContractForm">
    <p class="PurchaseContractForm-title" v-if="title">
      {{ title }}
    </p>

    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="基础信息" name="baseDetail">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRule"
          :label-width="110"
          :disabled="readable"
        >
          <el-row :gutter="24">
            <template v-if="formData.no">
              <el-col :span="8">
                <el-form-item label="合同编号:" prop="no">
                  <span>{{ formData.no }}</span>
                </el-form-item>
              </el-col>
            </template>
            <el-col :span="8">
              <el-form-item label="项目名称:" prop="name">
                <el-input 
                  v-model="formData.name" 
                  placeholder="请输入项目名称"
                  class="!w-240px"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="供应商:" required>
                <template v-if="readable">
                  <span class="formBorderBottom">{{ supplierRef?.name }}</span>
                </template>
                <template v-else>
                  <div class="">
                    <template v-if="supplierRef">
                      <el-tag 
                        class="elTagTaskItem"
                        type="success"
                        closable
                        @close="handleSupplierAction('clear')"
                      >{{ supplierRef?.name }}</el-tag>
                    </template>

                    <el-button 
                      class="elTagTaskItem-editBtn"
                      type="primary" 
                      plain
                      size="small"
                      :icon="EditPen"  
                      circle
                      @click="handleSupplierAction('choose')"
                    />
                  </div>
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="业务员:" required>
                <template v-if="readable">
                  <!-- 查看状态 -->
                  <span class="formBorderBottom">{{ salesmanRef?.nickname }}</span>
                </template>
                <template v-else>
                  <template v-if="salesmanRef">
                    <el-tag 
                      class="elTagTaskItem"
                      type="success"
                      closable
                      @close="handleSalesmanAction('clear')"
                    >{{ salesmanRef?.nickname }}</el-tag>
                  </template>

                  <el-button 
                    class="elTagTaskItem-editBtn"
                    type="primary" 
                    plain
                    size="small"
                    :icon="EditPen"  
                    circle
                    @click="handleSalesmanAction('choose')"
                  />
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="签订时间:" prop="orderDate">
                <el-date-picker
                  v-model="formData.orderDate"
                  placeholder="选择日期"
                  type="date"
                  clearable
                  class="!w-240px"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="合同有效期:" prop="expireTime">
                <el-date-picker
                  v-model="formData.expireTime"
                  placeholder="选择日期"
                  type="date"
                  clearable
                  class="!w-240px"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="合同类别:" prop="contractType">
                <el-select
                  v-model="formData.contractType"
                  placeholder="请选择类别"
                  clearable
                  class="!w-240px"
                >
                  <el-option
                    v-for="dict in getStrDictOptions(DICT_TYPE.Purchase_Content_Type)"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="签订地点:" prop="location">
                <el-input
                  type='textarea'
                  :rows="4"
                  clearable
                  v-model="formData.location"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="合计金额:" prop="totalProductPrice">
                <el-input-number
                  class="!w-240px"
                  v-model="formData.totalProductPrice"
                  :min="0"
                  :max="100"
                  :step="0.01"
                  :precision="2"
                  controls-position="right"
                  :readonly="readable"
                  @change="formItemPriceChange"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="发票类型:" prop="purchaseInvoiceType">
                <el-select v-model="formData.purchaseInvoiceType" clearable class="!w-240px" placeholder="请选择发票类型">
                  <el-option
                    v-for="dict in invoiceTypeOptions"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="发票税率:" prop="purchaseTaxType">
                <el-select v-model="formData.purchaseTaxType" clearable class="!w-240px" placeholder="请选择税率">
                  <el-option
                    v-for="dict in taxOptions"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>

            <!-- <el-col :span="8">
              <el-form-item label="折扣系数(%):" prop="discountPercent">
                <el-input-number
                  class="!w-240px"
                  v-model="formData.discountPercent"
                  :min="0"
                  :max="100"
                  :step="0.01"
                  :precision="2"
                  controls-position="right"
                  :readonly="readable"
                  @change="formItemPriceChange"
                />
              </el-form-item>
            </el-col> -->

            <!-- <el-divider content-position="left">
              其他
            </el-divider> -->

            <el-col :span="24">
              <el-form-item label="合同附件:" prop="fileUrl">
                <UploadFile 
                  v-model="formData.fileUrl"
                  :limit="100"
                  :fileSize="50"
                />
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="备注:" prop="remark">
                <el-input
                  type='textarea'
                  :rows="4"
                  v-model="formData.remark"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-tab-pane>
      <template v-if="action === 'view' && !inBpmnView">
        <el-tab-pane label="审批记录" name="bpmnRecord">
          <el-scrollbar>
            <ProcessInstanceTaskList
              ref="processInstanceTaskListRef"
            />
          </el-scrollbar>
        </el-tab-pane>
      </template>
    </el-tabs>

    <template v-if="chooseSalesmanProps.show">
      <ChooseUserDialog 
        :title="chooseSalesmanProps.title"
        :choosedPerson="chooseSalesmanProps.choosedPerson"
        :multiple="true"
        :range="{ min: 1, max: 1 }"
        :searchParams="{
          deptId: userStore.getUser.deptId
        }"
        @close="handleSalesmanAction('close')"
        @complete="handleCompleteChooseUserDialog"
      />
    </template>

    <template v-if="chooseSupplierProps.show">
      <ChooseSupplierDialog 
        :title="chooseSupplierProps.title"
        :choosedCustomer="chooseSupplierProps.chooseSupplier"
        :canAdd="false"
        @close="handleSupplierAction('close')"
        @complete="handleCompleteChooseSupplier"
      />
    </template>
  </div>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import ProcessInstanceTaskList from '@/views/bpm/processInstance/detail/ProcessInstanceTaskList.vue';
import { type FormInstance, type FormRules } from 'element-plus';
import { cloneDeep, omit, pick, debounce } from 'lodash-es';
import { UploadFile } from '@/components/UploadFile';
import { priceToChineseCurrency } from '@/utils/common';
import { useUserStore } from '@/store/modules/user';
import { Plus, Delete, EditPen, Warning } from '@element-plus/icons-vue';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import ChooseSupplierDialog from '@/views/Custom/ProviderListManage/components/ChooseProviderDialog/index.vue';
import type { IFormData, IChangePayload } from './config';
import { getInitFormData, formatResponeData, buildInitFormListData,
  buildTrData, getCalcluatorPriceInfo, payloadActionEnum
} from './config';

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view'
  inBpmnView: boolean
}>();

/** emit事件 */
const emit = defineEmits(['change']);

const router = useRouter();
const message = useMessage();
const userStore = useUserStore();

/** 当前的Tab */
const activeTab = ref('baseDetail')

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入项目名称', trigger: 'blur' }],
  fileUrl: [{  required: true, message: '请上传文件', trigger: 'blur' }],
  orderDate: [{  required: true, message: '请选择签订时间', trigger: 'blur' }],
  expireTime: [{  required: true, message: '请选择合同有效期', trigger: 'blur' }],
  signAddress: [{  required: true, message: '请输入签阅地点', trigger: 'blur' }],
  totalProductPrice: [{  required: true, message: '请输入合计金额', trigger: 'blur' }],
  contractType: [{  required: true, message: '请选择合同类别', trigger: 'blur' }],
});

/** 流程审批实例 */
const processInstanceTaskListRef = ref<any>(null);

/** 当前选择的客户 */
const supplierRef = ref<any>(null);
/** 选择客户弹窗 */
const chooseSupplierProps = ref<{
  show: boolean
  title: string
  chooseSupplier: any,
}>({
  show: false,
  title: '',
  chooseSupplier: null,
});

/** 发票类型 */
const invoiceTypeOptions = ref<any[]>([]);
/** 税率 */
const taxOptions = ref<any[]>([]);

/** table数据 */
// const tableData = ref<{
//   tableHead: string[]
//   formList: any[]
// }>({
//   tableHead: ['序号', '名称', '品牌', '型号', '数量', '单价(元)','总价(元)', '备注'],
//   formList: buildInitFormListData()
// });

/**
 * @function
 * @desc 针对选择供应商的操作
 */
 const handleSupplierAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的供应商 */
    supplierRef.value = null;
  } else if (action === 'choose') {
    /** 清空选择的供应商 */
    chooseSupplierProps.value = {
      show: true,
      title: '供应商选择',
      chooseSupplier: cloneDeep(supplierRef.value)
    };
  } else if (action === 'close') {
    /** 关闭选择供应商 */
    chooseSupplierProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成客户选择
 */
const handleCompleteChooseSupplier = (chooseSupplierValue) => {
  handleSupplierAction('close');
  
  supplierRef.value = {
    ...chooseSupplierValue,
    contact: chooseSupplierValue.contacts,
    fax: chooseSupplierValue.facsimile,
    location: chooseSupplierValue.address
  };
}

/** 当前选择的业务员 */
const salesmanRef = ref<any>(null);
/** 选择采样员弹窗 */
const chooseSalesmanProps = ref<{
  show: boolean
  title: string
  choosedPerson: any[],
}>({
  show: false,
  title: '',
  choosedPerson: [],
}); 

/**
 * @function
 * @desc 针对业务人员操作
 */
const handleSalesmanAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 删除业务人员 */
    salesmanRef.value = null;
  } else if (action === 'choose') {
    /** 选择业务人员 */
    chooseSalesmanProps.value = {
      show: true,
      title: '业务人员选择',
      choosedPerson: salesmanRef.value ? [cloneDeep(salesmanRef.value)] : [],
    };
  } else if (action === 'close') {
    /** 取消选择业务人员 */
    chooseSalesmanProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成业务人员选择
 */
const handleCompleteChooseUserDialog = (list) => {
  handleSalesmanAction('close');
  salesmanRef.value = list[0];
}

/**
 * @function
 * @desc 发起价格计算
 */
const launchCalcluatorPrice = () => {
  const totalPrice = getCalcluatorPriceInfo({
    totalProductPrice: formData.totalProductPrice,
    discountPercent: 100 //formData.discountPercent
  });

  formData.totalPrice = Number(totalPrice);
  formData.totalPriceText = Number(totalPrice) === 0 ? '-':  priceToChineseCurrency(Number(totalPrice));

  const payload: IChangePayload = {
    action: payloadActionEnum.priceUpdate,
    payload: {
      value: totalPrice,
      totalPriceText: formData.totalPriceText
    }
  };
  emit('change', payload);
}

/**
 * @function
 * @desc 基于数量变价重新计算价格
 */
const formItemPriceChange = debounce(() => {
  launchCalcluatorPrice();
}, 200);


/**
 * @function
 * @desc 添加一行
 */
// const handleAddRow = (payload: {
//   type: 'td' | 'tr',
//   index: number
// }) => {
//   const { index, type } = payload;
//   const list = tableData.value.formList;
//   if (type === 'tr') {
//     list.splice(index + 1, 0, buildTrData());
//   }
// }

/**
 * @function
 * @desc 删除一行
 */
//  const handleDeleteRow = (payload: {
//   type: 'td' | 'tr',
//   index: number
// }) => {
//   const { index, type } = payload;
//   const list = tableData.value.formList;
//   if (type === 'tr' && list.length <= 1) {
//     message.warning('不可删除');
//     return;
//   }

//   list.splice(index, 1);

//   nextTick(() => {
//     launchCalcluatorPrice();
//   });
// }

/**
 * @function
 * @desc 获取表单数据
 */
const onGetFormData = () => {
  if (!salesmanRef.value) {
    message.warning('请选择业务人员');
    return Promise.reject();
  }

  if (!supplierRef.value) {
    message.warning('请选择客户');
    return Promise.reject();
  }

  return new Promise((resolve) => {
    formRef.value?.validate().then(res => {
      const { orderDate, expireTime, fileUrl } = formData;
      const payload = {
        ...formData,
        fileUrl: Array.isArray(fileUrl) ? fileUrl[0] : '',
        orderDate: dayjs(orderDate).valueOf(),
        expireTime: dayjs(expireTime).valueOf(),
        /** 业务员 */
        ownerUserId: salesmanRef.value.id,
        ownerUserName: salesmanRef.value.nickname,
        /** 供应商 */
        supplierId: supplierRef.value.id,
        supplierName: supplierRef.value.name,
        /** 大写金额 */
        totalPriceText: priceToChineseCurrency(formData.totalPrice || 0),
      };
      
      resolve(payload);
    });
  })
}

const loadBpmnTasks = (id: string) => {
  if (processInstanceTaskListRef.value) {
    processInstanceTaskListRef.value.onLoadTasks(id);
  }
}

/**
 * @function
 * @desc 初始化表单数据
 */
const onInitFormData = async (resData: any) => {
  const { nextFormData, nextSupplierInfo, nextSalesmanInfo } = await formatResponeData(resData);
  Object.assign(formData, {
    ...nextFormData
  });
  supplierRef.value = nextSupplierInfo;
  salesmanRef.value = nextSalesmanInfo;

  const payload: IChangePayload = {
    action: payloadActionEnum.priceUpdate,
    payload: {
      totalPriceText: formData.totalPriceText
    }
  };
  emit('change', payload);

  nextTick(() => {
    const { processInstanceId } = resData;
    loadBpmnTasks(processInstanceId);
  });
}

/**
 * @function
 * @desc 加载词典数据
 */
const loadDictData = () => {
  return new Promise((resolve) => {
    invoiceTypeOptions.value = getStrDictOptions(DICT_TYPE.Purchase_Invoice_Type).map(i => ({
      ...i,
      value: Number(i.value)
    }))
    taxOptions.value = getStrDictOptions(DICT_TYPE.Purchase_Tax_Type).map(i => ({
      ...i,
      value: Number(i.value)
    }))

    resolve('');
  });
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData
})

onMounted(() => {
  loadDictData();
})
</script>
<script lang="ts">
export default { name: 'PurchaseContractForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>