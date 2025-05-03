<template>
  <div class="ContractForm">
    <p class="ContractForm-title" v-if="title">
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
      >
        <el-row :gutter="24">
          <template v-if="action !== 'add' && contractInfo">
            <el-col :span="8">
              <el-form-item label="合同编号:" prop="no">
                <span class="formBorderBottom">{{ contractInfo.no }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="合同签约时间:" prop="orderDate">
                <span class="formBorderBottom">{{ contractInfo.orderDateTime }}</span>
              </el-form-item>
            </el-col>
          </template>

          <el-col :span="8">
            <el-form-item label="关联报价订单:" prop="name">
              <div class="">
                <template v-if="readable">
                  <!-- 只读状态 -->
                  <el-tag 
                    class="elTagTaskItem"
                    type="success"
                    :closable="false"
                    @click="navigatePriceOrderDetail()"
                  >
                    <el-icon><Link /></el-icon>
                    {{ businessInfo?.name }}
                  </el-tag>
                </template>
                <template v-else>
                  <!-- 编辑状态 -->
                  <template v-if="businessInfo">
                    <el-tag 
                      class="elTagTaskItem"
                      type="success"
                      :closable="readable ? false : true"
                      @close="handleClearPriceOrder()"
                    >{{ businessInfo?.name }}</el-tag>
                  </template>

                  <el-button 
                    class="elTagTaskItem-editBtn"
                    type="primary" 
                    plain
                    size="small"
                    :icon="EditPen"  
                    circle
                    @click="handleChoosePriceOrder()"
                  />

                  <p class="yellow-msg">注意：只能选择已审核通过，并且没有被关联过的报价单</p>
                </template>

                <!-- <span @click="handleChoosePriceOrder()">
                  <template v-if="businessInfo">
                    <el-button type="info" :icon="EditPen" circle />
                  </template>
                  <template v-else>
                    <el-button type="info" :icon="Plus" circle />
                  </template>
                </span> -->
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="合同单位:" >
              <span class="formBorderBottom">{{ businessInfo?.customerName }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="联系人:" prop="contact">
              <span class="formBorderBottom">{{ businessInfo?.contact }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="联系方式:" prop="phone">
              <span class="formBorderBottom">{{ businessInfo?.phone }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="业务员:" prop="ownerUserId">
              <span class="formBorderBottom">{{ businessInfo?.ownerUserName }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="项目名称:" prop="name">
              <!-- <el-input 
                v-model="formData.name" 
                placeholder="请输入"
              /> -->
              <span class="formBorderBottom">{{ formData?.name }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="项目所在地:" prop="location">
              <span class="formBorderBottom">{{ businessInfo?.location }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="项目类别:" prop="projectCategory">
              <el-select 
                v-model="formData.projectCategory" 
                :disabled="readable"
                clearable class="!w-240px" placeholder="请选择">
                <el-option
                  v-for="dict in projectTypeOptions"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="合同周期:" prop="time">
              <el-date-picker
                v-model="formData.time"
                type="daterange"
                start-placeholder="合同开始时间"
                end-placeholder="合同结束时间"
                format="YYYY-MM-DD"
                date-format="YYYY/MM/DD ddd"
                time-format="A hh:mm:ss"
                :readonly="readable"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="折扣率(%):" prop="discountPercent">
              <span class="formBorderBottom price-value">{{ businessInfo?.discountPercent }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="人工差旅费(元):" prop="travelPrice">
              <span class="formBorderBottom price-value">{{ businessInfo?.travelPrice }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="合同金额(元):" prop="phone">
              <span class="formBorderBottom price-value">{{ businessInfo?.totalPrice }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="6">
          <el-col :span="24">
            <el-form-item label="备注:" prop="remark">
              <el-input
                type='textarea'
                :rows="4"
                v-model="formData.remark"
                :readonly="readable"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <template v-if="chooseBusinessProps.show">
      <ChoosePriceQuoteDialog 
        :title="chooseBusinessProps.title"
        :choosedBusiness="chooseBusinessProps.choosedBusiness"
        @close="handleClosePriceOrder"
        @complete="handleCompletePriceOrder"
      />
    </template>
  </div>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import { type FormInstance, type FormRules } from 'element-plus';
import { getProjectTypeOptions } from '@/views/Contract/ContractListManage/config';
import { Plus, Delete, Flag, EditPen, Link } from '@element-plus/icons-vue';
import { cloneDeep, debounce, omit, pick } from 'lodash-es';
import ChoosePriceQuoteDialog from '@/views/PriceQuote/PriceRecordList/components/ChoosePriceQuoteDialog/index.vue';
import { getInitFormData, formatResponeData } from './config';
import { IFormData } from './config';

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view'
}>();

const router = useRouter();

/** 项目类别 */
const projectTypeOptions = ref<any[]>(getProjectTypeOptions());
/** 关联订单信息 */
const businessInfo = ref<any>(null);
/** 合同固定不变信息 */
const contractInfo = ref<any>(null);

const message = useMessage();

/** 选择订单弹窗 */
const chooseBusinessProps  = ref<{
  show: boolean
  title: string
  choosedBusiness: any,
}>({
  show: false,
  title: '',
  choosedBusiness: null,
})

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  projectCategory: [{  required: true, message: '请选择项目类别', trigger: 'blur' }],
  name: [{  required: true, message: '请输入项目名称', trigger: 'blur' }],
  time: [{  required: true, message: '请选择时间', trigger: 'blur' }],
});

/**
 * @function
 * @desc 清空选择的订单
 */
const handleClearPriceOrder = () => {
  businessInfo.value = null;
}

/**
 * @function
 * @desc 跳转到订单详情
 */
const navigatePriceOrderDetail = () => {
  const path = router.resolve({ name: 'PriceCalculator', query: {
    action: 'view',
    formId: businessInfo.value['id']
  } }).href;

  window.open(path, '_blank');
}

/**
 * @function
 * @desc 选择订单
 */
const handleChoosePriceOrder = () => {
  chooseBusinessProps.value = {
    show: true,
    title: '报价单选择',
    choosedBusiness: cloneDeep(businessInfo.value)
  };
}

/**
 * @function
 * @desc 关闭选择订单
 */
const handleClosePriceOrder = () => {
  chooseBusinessProps.value.show = false;
}

/**
 * @function
 * @desc 完成选择报价单
 */
const handleCompletePriceOrder = (businessInfoValue) => {
  handleClosePriceOrder();
  businessInfo.value = cloneDeep(businessInfoValue);
  formData.name = businessInfoValue.name;
}

/**
 * @function
 * @desc 获取表单数据
 */
const onGetFormData = () => {
  if (!businessInfo) {
    message.warning('请选择关联订单');
    return Promise.reject();
  }

  return new Promise((resolve, reject) => {
    formRef.value?.validate().then(res => {
      const { time } = formData;
      const [ start, end ] = time;
      const payload = {
        ...omit(formData, ['time']),
        startTime: dayjs(start).format('YYYY-MM-DD 00:00:00'),
        endTime: dayjs(end).format('YYYY-MM-DD 23:59:59'),
        ...pick(businessInfo.value, [
          'customerId', 'customerName', 'location',
          'ownerUserId', 'ownerUserName', 'contact', 
          'phone', 'totalPrice',
        ]),
        businessId: businessInfo.value['id'],
        businessName: businessInfo.value['name'],
        orderDate: dayjs().format('YYYY-MM-DD HH:mm:ss')
      };
      
      resolve(payload);
    })
  });
}

/**
 * @function
 * @desc 初始化表单数据
 */
const onInitFormData = async (resData: any) => {
  const { nextFormData, nextBusinessInfo, nextContractInfo } = await formatResponeData(resData);
  Object.assign(formData, {
    ...nextFormData
  });
  businessInfo.value = nextBusinessInfo;
  contractInfo.value = nextContractInfo;
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData
})

</script>
<script lang="ts">
export default { name: 'ContractForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>