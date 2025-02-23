<template>
  <ContentWrap>
    <el-divider content-position="left">
      基本信息
    </el-divider>

    <div class="basic-form">
      <el-form
        ref="baseFormRef"
        :model="baseFormData"
        :rules="baseFormRule"
        :inline="true"
        :label-width="140"
      >
        <el-form-item label="单据编号:" prop="receiptNum">
          <el-input 
            v-model="baseFormData.receiptNum"
            maxlength="100"
            show-word-limit
            clearable
            placeholder="请输入名称"
            :style="{ width: '240px' }" 
          />
        </el-form-item>
        <el-form-item label="报价日期:" prop="dateTime">
          <el-date-picker
            v-model="baseFormData.dateTime"
            type="date"
            placeholder="请选择日期"
            :style="{ width: '240px' }" 
          />
        </el-form-item>
        <el-form-item label="报价名称:" prop="name">
          <el-input 
            v-model="baseFormData.name"
            maxlength="100"
            show-word-limit
            clearable
            placeholder="请输入名称"
            :style="{ width: '240px' }" 
          />
        </el-form-item>
        <el-form-item label="业务员:">
          <template v-if="baseFormData?.salesman">
            <el-tag 
              class="elTagTaskItem"
              type="success"
              closable
              @close="handleDeleteSalesman()"
            >{{ baseFormData?.salesman?.name }}</el-tag>
          </template>

          <span @click="handleShowChooseSalesman()">
            <template v-if="baseFormData.salesman">
              <el-button type="info" :icon="EditPen" circle />
            </template>
            <template v-else>
              <el-button type="info" :icon="Plus" circle />
            </template>
          </span>
        </el-form-item>
        <el-form-item label="制单人:" prop="creator">
          <el-input 
            v-model="baseFormData.creator" 
            disabled
            :style="{ width: '240px' }" 
          />
        </el-form-item>
        <el-form-item label="客户来源:">
          <template v-if="baseFormData?.customerInfo?.customer">
            <el-tag 
              class="elTagTaskItem"
              type="success"
              closable
              @close="handleCloseCustomer()"
            >{{ baseFormData?.customerInfo?.customer?.name }}</el-tag>
          </template>

          <span @click="handleChooseCustomer()">
            <template v-if="baseFormData?.customerInfo?.customer">
              <el-button type="info" :icon="EditPen" circle />
            </template>
            <template v-else>
              <el-button type="info" :icon="Plus" circle />
            </template>
          </span>
        </el-form-item>
      </el-form>
    </div>

    <template v-if="chooseCustomerProps.show">
      <ChooseCustomerDialog 
        :title="chooseCustomerProps.title"
        :choosedCustomer="chooseCustomerProps.choosedCustomer"
        @close="handleCloseChooseCustomer"
        @complete="handleCompleteChooseCustomer"
      />
    </template>

    <template v-if="chooseSalesmanProps.show">
      <ChooseStaffDialog 
        :title="chooseSalesmanProps.title"
        :choosedPersonList="chooseSalesmanProps.choosedPersonList"
        :min="1"
        :max="1"
        @close="handleCloseChooseSalesman"
        @complete="handleCompleteChooseSalesman"
      />
    </template>

    <template v-if="chooseGoodsProps.show">
      <ChooseGoodsDialog 
        :title="chooseGoodsProps.title"
        :choosedGoodsList="chooseGoodsProps.choosedGoodsList"
        :min="1"
        :max="Infinity"
        @close="handleCloseChooseGoods"
        @complete="handleCompleteChooseGoods"
      />
    </template>
  </ContentWrap>
  <ContentWrap>
    <el-divider content-position="left">
      商品信息
    </el-divider>
  </ContentWrap>
  <ContentWrap>
    <el-divider content-position="left">
      委外
    </el-divider>
  </ContentWrap>
</template>
<script lang="ts" setup>
import type { FormInstance, FormRules } from 'element-plus';
import { useUserStore } from '@/store/modules/user';
import { Plus, Delete, Flag, EditPen } from '@element-plus/icons-vue';
import { cloneDeep } from 'lodash-es';
import ChooseStaffDialog from '@/views/Task/LaunchTask/components/ChooseStaffDialog/index.vue';
import ChooseCustomerDialog from '@/views/Task/LaunchTask/components/ChooseCustomerDialog/index.vue';
import ChooseGoodsDialog from '@/views/PriceQuote/PriceCalculator/components/ChooseGoodsDialog/index.vue';
import { getInitBaseFormData } from './config'; 
import type { IBaseFormData } from './config';

const message = useMessage();
const userStore = useUserStore()

/** 基础表单配置 */
const baseFormRef = ref<FormInstance>();
const baseFormData = reactive<IBaseFormData>(getInitBaseFormData(userStore.getUser));
const baseFormRule = reactive<FormRules<any>>({
  receiptNum: [{  required: true, message: '请输入单据编号', trigger: 'blur' }],
  dateTime: [{  required: true, message: '请选择报价日期', trigger: 'blur' }],
  name: [{  required: true, message: '请输入报价名称', trigger: 'blur' }],
});

/** 选择客户弹窗 */
const chooseCustomerProps = ref<{
  show: boolean
  title: string
  choosedCustomer: any,
}>({
  show: false,
  title: '',
  choosedCustomer: null,
})

/** 选择采样员弹窗 */
const chooseSalesmanProps = ref<{
  show: boolean
  title: string
  choosedPersonList: any[],
}>({
  show: false,
  title: '',
  choosedPersonList: [],
});

/** 选择商品弹窗 */
const chooseGoodsProps = ref<{
  show: boolean
  title: string
  choosedGoodsList: any[],
}>({
  show: false,
  title: '',
  choosedGoodsList: [],
});

/**
 * @function
 * @desc 清空选择的客户
 */
const handleCloseCustomer = () => {
  baseFormData.customerInfo = {};
}

/**
 * @function
 * @desc 选择客户
 */
const handleChooseCustomer = () => {
  chooseCustomerProps.value = {
    show: true,
    title: '客户选择',
    choosedCustomer: cloneDeep(baseFormData.customerInfo)
  };
}

/**
 * @function
 * @desc 关闭选择客户
 */
const handleCloseChooseCustomer = () => {
  chooseCustomerProps.value.show = false;
}

/**
 * @function
 * @desc 完成客户选择
 */
 const handleCompleteChooseCustomer = (choosedCustomerValue) => {
  handleCloseChooseCustomer();

  baseFormData.customerInfo = {
    customer: cloneDeep(choosedCustomerValue)
  };
}

/**
 * @function
 * @desc 打开人员选择
 */
const handleShowChooseSalesman = () => {
  chooseSalesmanProps.value = {
    show: true,
    title: '业务人员选择',
    choosedPersonList: baseFormData.salesman ? [cloneDeep(baseFormData.salesman)] : [],
  };
}

/**
 * @function
 * @desc 删除业务员
 */
const handleDeleteSalesman = () => {
  baseFormData.salesman = null
}

/**
 * @function
 * @desc 取消选择业务员
 */
const handleCloseChooseSalesman = () => {
  chooseSalesmanProps.value.show = false;
}

/**
 * @function
 * @desc 完成业务人员选择
 */
const handleCompleteChooseSalesman = (list) => {
  handleCloseChooseSalesman();

  baseFormData.salesman = list[0];
}

const handleCloseChooseGoods = () => {
  chooseGoodsProps.value.show = false;
}

const handleCompleteChooseGoods = () => {
  handleCloseChooseGoods();
}
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>