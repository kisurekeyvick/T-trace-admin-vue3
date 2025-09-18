<template>
  <div class="PurchaseContractForm">
    <p class="PurchaseContractForm-title" v-if="title">
      {{ title }}
    </p>

    <el-divider content-position="left">
      基本信息
    </el-divider>

    <div class="basic-form">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRule"
        :label-width="150"
        :disabled="readable"
      >
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="合同标题:" prop="name">
              <el-input 
                v-model="formData.name" 
                placeholder="请输入"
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
            <el-form-item label="采购员:" required>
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
                class="!w-240px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="签订地点:" prop="location">
              <el-input
                type='textarea'
                :rows="4"
                v-model="formData.location"
              />
            </el-form-item>
          </el-col>

          <el-divider content-position="left">
            产品名称、型号、规格、数量、金额
          </el-divider>

          <div class="tableListBox">
            <div class="table-body">
              <div class="tableHead">
                <template v-for="(head, index) in tableData.tableHead" :key="index">
                  <span
                    :class="[
                      index === 1 ? 'secondTh' : '',
                      index === 2 ? 'thirdTh' : '',
                    ]">{{ head }}</span>
                </template>
              </div>
              <div class="tableBody">
                <template 
                  v-for="(tableFormItem, trIndex) in tableData.formList" 
                  :key="tableFormItem.key"
                >
                  <div class="tableBody-item">
                    <!-- 序号 -->
                    <span class="formItemOrder">{{ trIndex + 1 }}</span>
                    <!-- 名称 -->
                    <span class="formItemInputTxtBox">
                      <el-input
                        class="formItemInputTxt"
                        v-model="tableFormItem.name"
                        size="small"
                        :readonly="readable"
                      />
                    </span>
                    <!-- 品牌 -->
                    <span class="formItemInputTxtBox">
                      <el-input
                        class="formItemInputTxt"
                        v-model="tableFormItem.brand"
                        size="small"
                        :readonly="readable"
                      />
                    </span>
                    <!-- 型号 -->
                    <span class="formItemInputTxtBox">
                      <el-input
                        class="formItemInputTxt"
                        v-model="tableFormItem.model"
                        size="small"
                        :readonly="readable"
                      />
                    </span>
                    <!-- 数量 -->
                    <span class="formItemInputNumberBox">
                      <el-input-number
                        class="formItemInputNumber"
                        v-model="tableFormItem.count"
                        :min="1"
                        controls-position="right"
                        size="small"
                        :readonly="readable"
                        @change="formItemPriceChange"
                      />
                    </span>
                    <!-- 单位 -->
                    <span class="formItemInputSelect">
                      <!-- tableFormItem.units -->
                      <el-select 
                        v-model="tableFormItem.units" 
                        placeholder="请选择单位"
                        clearable
                        filterable
                        allow-create
                        default-first-option
                        :reserve-keyword="false"
                        :readonly="readable"
                      >
                        <el-option
                          v-for="dict in getStrDictOptions(DICT_TYPE.Purchase_Units)"
                          :key="dict.value"
                          :label="dict.label"
                          :value="dict.value"
                        />
                      </el-select>
                    </span>
                    <!-- 单价(元) -->
                    <span class="formItemInputNumberBox">
                      <el-input-number
                        class="formItemInputNumber"
                        v-model="tableFormItem.price"
                        :min="1"
                        controls-position="right"
                        size="small"
                        :readonly="readable"
                        @change="formItemPriceChange"
                      />
                    </span>
                    <!-- 总价(元) -->
                    <span class="formItemPriceTotal">{{ tableFormItem.totalPrice }}</span>
                    <!-- 备注 -->
                    <span class="formItemInputTxtBox">
                      <el-input
                        class="formItemInputTxt"
                        type='textarea'
                        :rows="2"
                        v-model="tableFormItem.remark"
                        size="small"
                        :readonly="readable"
                      />
                    </span>

                    <div 
                      class="tableBody-operation"
                      v-if="!readable"
                    >
                      <template v-if="tableData.formList.length > 1">
                        <el-tooltip
                          effect="dark"
                          content="删除当前一行"
                          placement="top-start"
                        >
                          <el-button
                            type="danger" size="small" :icon="Delete" circle 
                            @click="handleDeleteRow({
                              type: 'tr',
                              index: trIndex
                            })"
                          />
                        </el-tooltip>
                      </template>
                      <el-tooltip
                        effect="dark"
                        content="向下添加一行"
                        placement="top-start"
                      >
                        <el-button
                          type="success" size="small" :icon="Plus" circle 
                          @click="handleAddRow({
                            type: 'tr',
                            index: trIndex
                          })"
                        />
                      </el-tooltip>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>

          <el-col :span="24">
            <el-form-item label="折扣系数(%):" prop="discountPercent">
              <el-input-number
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
          </el-col>

          <el-col :span="24">
            <el-form-item label="优惠后金额(元):">
              <span>{{ formData.totalPrice }}</span>
            </el-form-item>
          </el-col>

          <el-divider content-position="left">
            其他
          </el-divider>

          <el-col :span="8">
            <el-form-item label="付款方式:" prop="paymentMethod">
              <el-input 
                v-model="formData.paymentMethod" 
                placeholder="请输入"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="到货时间:" prop="arrivalTime">
              <el-input 
                v-model="formData.arrivalTime" 
                placeholder="请输入"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="联系人:" prop="contact">
              <el-input 
                v-model="formData.contact" 
                placeholder="请输入"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="交货地点:" prop="deliveryPlace">
              <el-input 
                v-model="formData.deliveryPlace" 
                type='textarea'
                :rows="4"
                placeholder="请输入"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注:" prop="remark">
              <el-input
                type='textarea'
                :rows="4"
                v-model="formData.remark"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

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
          :canAdd="true"
          @close="handleSupplierAction('close')"
          @complete="handleCompleteChooseSupplier"
        />
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import { type FormInstance, type FormRules } from 'element-plus';
import { cloneDeep, omit, pick, debounce } from 'lodash-es';
import { UploadFile } from '@/components/UploadFile'
import { Plus, Delete, EditPen, Warning } from '@element-plus/icons-vue';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import ChooseSupplierDialog from '@/views/Custom/ProviderListManage/components/ChooseProviderDialog/index.vue';
import { priceToChineseCurrency } from '@/utils/common';
import { useUserStore } from '@/store/modules/user';
import type { IFormData, IChangePayload } from './config';
import { getInitFormData, formatResponeData, buildInitFormListData,
  buildTrData, getCalcluatorPriceInfo, payloadActionEnum
} from './config';

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view'
}>();

/** emit事件 */
const emit = defineEmits(['change']);

const router = useRouter();
const message = useMessage();
const userStore = useUserStore();

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入项目名称', trigger: 'blur' }],
  fileUrls: [{  required: true, message: '请上传文件', trigger: 'blur' }],
  orderDate: [{  required: true, message: '请选择签订时间', trigger: 'blur' }],
  expireTime: [{  required: true, message: '请选择合同有效期', trigger: 'blur' }],
  signAddress: [{  required: true, message: '请输入签阅地点', trigger: 'blur' }],
});

/** 当前选择的供应商 */
const supplierRef = ref<any>(null);
/** 选择供应商弹窗 */
const chooseSupplierProps = ref<{
  show: boolean
  title: string
  chooseSupplier: any,
}>({
  show: false,
  title: '',
  chooseSupplier: null,
});

/** table数据 */
const tableData = ref<{
  tableHead: string[]
  formList: any[]
}>({
  tableHead: ['序号', '名称', '品牌', '型号', '数量', '单位', '单价(元)','总价(元)', '备注'],
  formList: buildInitFormListData()
});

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

/** 当前选择的采购员 */
const salesmanRef = ref<any>(null);
/** 选择采购员弹窗 */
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
  const {  
    formList, totalPrice, totalProductPrice
  } = getCalcluatorPriceInfo({
    formList: tableData.value.formList,
    discountPercent: formData.discountPercent
  });

  tableData.value.formList = formList;
  /** 更新最终价格 */
  formData.totalProductPrice = Number(totalProductPrice);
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
const handleAddRow = (payload: {
  type: 'td' | 'tr',
  index: number
}) => {
  const { index, type } = payload;
  const list = tableData.value.formList;
  if (type === 'tr') {
    list.splice(index + 1, 0, buildTrData());
  }
}

/**
 * @function
 * @desc 删除一行
 */
 const handleDeleteRow = (payload: {
  type: 'td' | 'tr',
  index: number
}) => {
  const { index, type } = payload;
  const list = tableData.value.formList;
  if (type === 'tr' && list.length <= 1) {
    message.warning('不可删除');
    return;
  }

  list.splice(index, 1);

  nextTick(() => {
    launchCalcluatorPrice();
  });
}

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

  const isProductInfoValid = tableData.value.formList.every(i => i.count > 0 && i.price > 0);
  if (!isProductInfoValid) {
    message.warning('请继续完善 产品名称、型号、规格、数量、金额');
    return Promise.reject();
  }

  return new Promise((resolve, reject) => {
    formRef.value?.validate().then(res => {
      const productInfo = tableData.value.formList.map(i => {
        return {
          ...omit(i, ['key'])
        }
      });
      
      const { orderDate, expireTime } = formData;
      const payload = {
        ...formData,
        orderDate: dayjs(orderDate).valueOf(),
        expireTime: dayjs(expireTime).valueOf(),
        productInfo,
        /**  */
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

/**
 * @function
 * @desc 初始化表单数据
 */
const onInitFormData = async (resData: any) => {
  const { nextFormData, productInfo, nextSalesmanInfo, nextSupplierInfo } = await formatResponeData(resData);
  Object.assign(formData, {
    ...nextFormData
  });

  tableData.value.formList = productInfo;
  supplierRef.value = nextSupplierInfo;
  salesmanRef.value = nextSalesmanInfo;

  const payload: IChangePayload = {
    action: payloadActionEnum.priceUpdate,
    payload: {
      totalPriceText: formData.totalPriceText
    }
  };
  emit('change', payload);
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData
})

</script>
<script lang="ts">
export default { name: 'PurchaseContractForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>