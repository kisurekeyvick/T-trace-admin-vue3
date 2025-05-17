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
        :label-width="110"
        :disabled="readable"
      >
        <el-row :gutter="24">
          <template v-if="formData.no">
            <el-col :span="8">
              <el-form-item label="合同编号:" prop="name">
                <span>{{ formData.no }}</span>
              </el-form-item>
            </el-col>
          </template>
          <el-col :span="8">
            <el-form-item label="项目名称:" prop="name">
              <el-input 
                v-model="formData.name" 
                placeholder="请输入"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="供应商:" required>
              <template v-if="readable">
                <span class="formBorderBottom">{{ customerRef?.name }}</span>
              </template>
              <template v-else>
                <div class="">
                  <template v-if="customerRef">
                    <el-tag 
                      class="elTagTaskItem"
                      type="success"
                      closable
                      @close="handleCustomerAction('clear')"
                    >{{ customerRef?.name }}</el-tag>
                  </template>

                  <el-button 
                    class="elTagTaskItem-editBtn"
                    type="primary" 
                    plain
                    size="small"
                    :icon="EditPen"  
                    circle
                    @click="handleCustomerAction('choose')"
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
            <el-form-item label="签订时间:" prop="signTime">
              <el-date-picker
                v-model="formData.signTime"
                placeholder="选择日期"
                type="date"
                class="!w-240px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="合同有效期:" prop="validTime">
              <el-date-picker
                v-model="formData.validTime"
                placeholder="选择日期"
                type="date"
                class="!w-240px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="签订地点:" prop="signAddress">
              <el-input
                type='textarea'
                :rows="4"
                v-model="formData.signAddress"
              />
            </el-form-item>
          </el-col>
          <!-- <el-col :span="8">
            <el-form-item label="联系人:" prop="contact">
              <span class="formBorderBottom">{{ customerRef?.contact }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="联系方式:" prop="phone">
              <span class="formBorderBottom">{{ customerRef?.phone }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="传真:">
              <span class="formBorderBottom">{{ customerRef?.fax }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="电话:">
              <span class="formBorderBottom">{{ customerRef?.phone }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="邮箱:">
              <span class="formBorderBottom">{{ customerRef?.email }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="地址:" class="formItemBlock">
              <span class="formBorderBottom formAddress">{{ customerRef?.location }}</span>
            </el-form-item>
          </el-col> -->

          <template v-if="false">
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
                      <span class="formItemPriceTotal">{{ tableFormItem.total }}</span>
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
                                index: tdIndex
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
                              index: tdIndex
                            })"
                          />
                        </el-tooltip>
                      </div>
                    </div>
                  </template>
                </div>
              </div>
            </div>
          </template>

          <el-col :span="8">
            <el-form-item label="合计金额:" prop="totalPrice">
              <el-input-number
                class="!w-240px"
                v-model="formData.totalPrice"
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
          </el-col>

          <!-- <el-divider content-position="left">
            其他
          </el-divider> -->

          <el-col :span="24">
            <el-form-item label="合同附件:" prop="fileUrls">
              <UploadFile 
                v-model="formData.fileUrls"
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
          @close="handleSalesmanAction('close')"
          @complete="handleCompleteChooseUserDialog"
        />
      </template>

      <template v-if="chooseCustomerProps.show">
        <ChooseCustomerDialog 
          :title="chooseCustomerProps.title"
          :choosedCustomer="chooseCustomerProps.choosedCustomer"
          @close="handleCustomerAction('close')"
          @complete="handleCompleteChooseCustomer"
        />
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import { type FormInstance, type FormRules } from 'element-plus';
import { cloneDeep, omit, pick, debounce } from 'lodash-es';
import { UploadFile } from '@/components/UploadFile'
import { Plus, Delete, EditPen, Warning } from '@element-plus/icons-vue';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import ChooseCustomerDialog from '@/views/Custom/CustomListManage/components/ChooseCustomerDialog/index.vue';
import type { IFormData, IChangePayload } from './config';
import { getInitFormData, formatResponeData, buildInitFormListData,
  buildTrData, getCalcluatorPriceInfo, payloadActionEnum, getDiscountPrice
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

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入项目名称', trigger: 'blur' }],
  fileUrls: [{  required: true, message: '请上传文件', trigger: 'blur' }],
  signTime: [{  required: true, message: '请选择签订时间', trigger: 'blur' }],
  validTime: [{  required: true, message: '请选择合同有效期', trigger: 'blur' }],
  signAddress: [{  required: true, message: '请输入签阅地点', trigger: 'blur' }],
  totalPrice: [{  required: true, message: '请输入合计金额', trigger: 'blur' }],
});

/** 当前选择的客户 */
const customerRef = ref<any>(null);
/** 选择客户弹窗 */
const chooseCustomerProps = ref<{
  show: boolean
  title: string
  choosedCustomer: any,
}>({
  show: false,
  title: '',
  choosedCustomer: null,
});

/** table数据 */
const tableData = ref<{
  tableHead: string[]
  formList: any[]
}>({
  tableHead: ['序号', '名称', '品牌', '型号', '数量', '单价(元)','总价(元)', '备注'],
  formList: buildInitFormListData()
});

/**
 * @function
 * @desc 针对选择客户的操作
 */
 const handleCustomerAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的客户 */
    customerRef.value = null;
  } else if (action === 'choose') {
    /** 清空选择的客户 */
    chooseCustomerProps.value = {
      show: true,
      title: '客户选择',
      choosedCustomer: cloneDeep(customerRef.value)
    };
  } else if (action === 'close') {
    /** 关闭选择客户 */
    chooseCustomerProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成客户选择
 */
const handleCompleteChooseCustomer = (choosedCustomerValue) => {
  handleCustomerAction('close');
  
  customerRef.value = {
    ...choosedCustomerValue,
    contact: choosedCustomerValue.contacts,
    fax: choosedCustomerValue.facsimile,
    location: choosedCustomerValue.address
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
  // const {  
  //   formList, totalPrice
  // } = getCalcluatorPriceInfo({
  //   formList: tableData.value.formList,
  //   discountPercent: formData.discountPercent
  // });

  // tableData.value.formList = formList;
  const totalPrice = getDiscountPrice({
    totalPrice: formData.totalPrice,
    discountPercent: formData.discountPercent
  })

  const payload: IChangePayload = {
    action: payloadActionEnum.priceUpdate,
    payload: {
      value: totalPrice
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

  if (!customerRef.value) {
    message.warning('请选择客户');
    return Promise.reject();
  }

  return new Promise((resolve, reject) => {
    formRef.value?.validate().then(res => {
      const payload = {
        ...formData,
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
  const { nextFormData, nextCustomerInfo, nextSalesmanInfo } = await formatResponeData(resData);
  Object.assign(formData, {
    ...nextFormData
  });
  customerRef.value = nextCustomerInfo;
  salesmanRef.value = nextSalesmanInfo;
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