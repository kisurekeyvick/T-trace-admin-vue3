<template>
  <div class="leftForm">
      <el-divider content-position="left">
        基本信息
      </el-divider>
      <div class="basic-form">
        <el-form
          ref="baseFormRef"
          :model="baseFormData"
          :rules="baseFormRule"
          :inline="true"
          :label-width="90"
        >
        <el-row :gutter="6">
          <el-col :span="8">
            <el-form-item label="项目名称:" prop="name">
              <template v-if="readable">
                <span class="formBorderBottom">{{ baseFormData.name }}</span>
              </template>
              <template v-else>
                <el-input 
                  v-model="baseFormData.name"
                  maxlength="100"
                  show-word-limit
                  clearable
                  placeholder="请输入名称"
                />
              </template>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="客户:">
              <template v-if="readable">
                <span class="formBorderBottom">{{ customerInfo?.name }}</span>
              </template>
              <template v-else>
                <div class="">
                  <template v-if="customerInfo">
                    <el-tag 
                      class="elTagTaskItem"
                      type="success"
                      closable
                      @close="handleCloseCustomer()"
                    >{{ customerInfo?.name }}</el-tag>
                  </template>

                  <el-button 
                    class="elTagTaskItem-editBtn"
                    type="primary" 
                    plain
                    size="small"
                    :icon="EditPen"  
                    circle
                    @click="handleChooseCustomer()"
                  />

                  <!-- <span @click="handleChooseCustomer()">
                    <template v-if="customerInfo">
                      <el-button type="info" :icon="EditPen" circle />
                    </template>
                    <template v-else>
                      <el-button type="info" :icon="Plus" circle />
                    </template>
                  </span> -->
                </div>
              </template>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="联系人:">
              <span class="formBorderBottom">{{ customerInfo?.contact }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="传真:">
              <span class="formBorderBottom">{{ customerInfo?.fax }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="电话:">
              <span class="formBorderBottom">{{ customerInfo?.phone }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="邮箱:">
              <span class="formBorderBottom">{{ customerInfo?.email }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="客户地址:" class="formItemBlock">
              <span class="formBorderBottom formAddress">{{ customerInfo?.location }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="业务员:">
              <template v-if="readable">
                <!-- 查看状态 -->
                <span class="formBorderBottom">{{ baseFormData?.salesman?.nickname }}</span>
              </template>
              <template v-else>
                <template v-if="baseFormData?.salesman">
                  <el-tag 
                    class="elTagTaskItem"
                    type="success"
                    closable
                    @close="handleDeleteSalesman()"
                  >{{ baseFormData?.salesman?.nickname }}</el-tag>
                </template>

                <el-button 
                  class="elTagTaskItem-editBtn"
                  type="primary" 
                  plain
                  size="small"
                  :icon="EditPen"  
                  circle
                  @click="handleShowChooseSalesman()"
                />

                <!-- <span @click="handleShowChooseSalesman()">
                  <template v-if="baseFormData.salesman">
                    <el-button type="info" :icon="EditPen" circle />
                  </template>
                  <template v-else>
                    <el-button type="info" :icon="Plus" circle />
                  </template>
                </span> -->
              </template>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="8">
            <el-form-item label="报价日期:" prop="dateTime">
              <el-date-picker
                v-model="baseFormData.dateTime"
                type="date"
                placeholder="请选择日期"
                :style="{ width: '180px' }" 
              />
            </el-form-item>
          </el-col> -->
          <!-- <el-col :span="8">
            <el-form-item label="制单人:" prop="creator">
              <el-input 
                v-model="baseFormData.creator" 
                disabled
              />
            </el-form-item>
          </el-col> -->
          <!-- <el-form-item label="备注:" prop="description">
            <el-input
              type='textarea'
              rows="4"
              v-model="otherFormData.description"
            />
          </el-form-item> -->
        </el-row>
          <!-- <el-form-item label="单据编号:" prop="receiptNum">
            <el-input 
              v-model="baseFormData.receiptNum"
              maxlength="100"
              show-word-limit
              clearable
              placeholder="请输入名称"
              
            />
          </el-form-item> -->

          
          <!-- <el-form-item label="报价名称:" prop="name">
            <el-input 
              v-model="baseFormData.name"
              maxlength="100"
              show-word-limit
              clearable
              placeholder="请输入名称"
              
            />
          </el-form-item> -->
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

      <el-divider content-position="left">
        检测费用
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
            <template v-for="(tableFormItem, trIndex) in tableData.formList" :key="tableFormItem.key">
              <div class="tableBody-item">
                <span 
                  :class="[
                    isTableItemActive({ key: tableFormItem.key, fields: 'category'}) ? 'active' : ''
                  ]"
                  @click="handleTableItemClick(panelNameEnum.category, {
                    data: tableFormItem,
                    index: trIndex,
                    fields: 'category',
                  })"
                >
                  {{ tableFormItem.category?.label || '-' }}
                </span>
                <span 
                  :class="[
                    isTableItemActive({ key: tableFormItem.key, fields: 'position'}) ? 'active' : ''
                  ]"
                  @click="handleTableItemClick(panelNameEnum.position, {
                    data: tableFormItem,
                    index: trIndex,
                    fields: 'position',
                  })"
                >
                  {{ tableFormItem?.pointName || '-' }}
                </span>
                <div>
                  <template v-for="(factorItem, tdIndex) in tableFormItem.list" :key="factorItem.key">
                    <div class="tableBody-itemList">
                      <span
                        :class="[
                          isTableItemActive({ key: factorItem.key, fields: 'factor'}) ? 'active' : ''
                        ]"
                        @click="handleTableItemClick(panelNameEnum.factor, {
                          data: factorItem,
                          parentIndex: trIndex,
                          index: tdIndex,
                          fields: 'factor',
                        })"
                      >
                        {{ factorItem?.productName }}
                      </span>
                      <span>
                        <el-input-number
                          class="formItemInputNumber"
                          v-model="factorItem.frequency"
                          :min="1"
                          controls-position="right"
                          size="small"
                          @change="formItemPriceChange"
                        />
                      </span>
                      <span>
                        <el-input-number
                          class="formItemInputNumber"
                          v-model="factorItem.points"
                          :min="1"
                          controls-position="right"
                          size="small"
                          @change="formItemPriceChange"
                        />
                      </span>
                      <span>
                        <el-input-number
                          class="formItemInputNumber"
                          v-model="factorItem.period"
                          :min="1"
                          controls-position="right"
                          size="small"
                          @change="formItemPriceChange"
                        />
                      </span>
                      <span>
                        <el-input-number
                          class="formItemInputNumber"
                          v-model="factorItem.productPrice"
                          :min="1"
                          controls-position="right"
                          size="small"
                          disabled
                        />
                      </span>
                      <span>{{ factorItem.businessPrice }}</span>

                      <div 
                        class="tableBody-factorOperation"
                        v-if="!readable"
                      >
                        <el-tooltip
                          effect="dark"
                          content="向下添加一行"
                          placement="top-start"
                        >
                          <el-button
                            type="success" size="small" :icon="Plus" circle 
                            @click="handleAddRow({
                              type: 'td',
                              list: tableFormItem.list,
                              index: tdIndex
                            })"
                          />
                        </el-tooltip>
                        <template v-if="tableFormItem.list.length > 1">
                          <el-tooltip
                            effect="dark"
                            content="删除当前一行"
                            placement="top-start"
                          >
                            <el-button
                              type="danger" size="small" :icon="Delete" circle 
                              @click="handleDeleteRow({
                                type: 'td',
                                list: tableFormItem.list,
                                index: tdIndex
                              })"
                            />
                          </el-tooltip>
                        </template>
                      </div>
                    </div>
                  </template>
                </div>
                <div class="tableBody-rowOperation" v-if="!readable">
                  <el-tooltip
                    effect="dark"
                    content="向下添加类别"
                    placement="top-start"
                  >
                    <el-button
                      type="success" size="small" :icon="Plus" circle 
                      @click="handleAddRow({
                        type: 'tr',
                        list: tableData.formList,
                        index: trIndex
                      })"
                    />
                  </el-tooltip>
                  <template v-if="tableData.formList.length > 1">
                    <el-tooltip
                      effect="dark"
                      content="删除当前类别"
                      placement="top-start"
                    >
                      <el-button
                        type="danger" size="small" :icon="Delete" circle 
                        @click="handleDeleteRow({
                          type: 'tr',
                          list: tableData.formList,
                          index: trIndex
                        })"
                      />
                    </el-tooltip>
                  </template>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>

      <el-divider content-position="left">
        其他费用
      </el-divider>
      <el-form
        ref="otherFormRef"
        :model="otherFormData"
        :rules="otherFormRule"
        :label-width="140"
      >
        <el-form-item label="检测费:" prop="detectPrice">
          <el-input-number
            class="otheFormItemInputNumber"
            v-model="otherFormData.detectPrice"
            :min="0"
            :step="0.01"
            controls-position="right"
            size="small"
            disabled
            @change="formItemPriceChange"
          />
        </el-form-item>
        <el-form-item label="折扣系数(%):" prop="discountPercent">
          <el-input-number
            class="otheFormItemInputNumber"
            v-model="otherFormData.discountPercent"
            :min="0"
            :max="100"
            :step="0.01"
            :precision="2"
            controls-position="right"
            size="small"
            @change="formItemPriceChange"
          />
        </el-form-item>
        <el-form-item label="优惠后检测费(元):" prop="discountsTestingCost">
          <p class="yellow-weight">{{ otherFormData.discountsTestingCost }}</p>
        </el-form-item>
        <el-form-item label="人工差旅费(元):" prop="travelPrice">
          <el-input-number
            class="otheFormItemInputNumber"
            v-model="otherFormData.travelPrice"
            :min="0"
            :step="0.01"
            controls-position="right"
            size="small"
            @change="formItemPriceChange"
          />
        </el-form-item>
        <el-form-item label="专家评审费(元):" prop="expertReviewPrice">
          <el-input-number
            class="otheFormItemInputNumber"
            v-model="otherFormData.expertReviewPrice"
            :min="0"
            :step="0.01"
            controls-position="right"
            size="small"
            @change="formItemPriceChange"
          />
        </el-form-item>
        <el-form-item label="报告编制费(元):" prop="reportCompilationPrice">
          <el-input-number
            class="otheFormItemInputNumber"
            v-model="otherFormData.reportCompilationPrice"
            :min="0"
            :step="0.01"
            controls-position="right"
            size="small"
            @change="formItemPriceChange"
          />
        </el-form-item>
        <el-form-item label="税收管理费(%):" prop="vat">
          <el-input-number
            class="otheFormItemInputNumber"
            v-model="otherFormData.vat"
            :min="0"
            :max="100"
            :step="0.01"
            :precision="2"
            controls-position="right"
            size="small"
            @change="formItemPriceChange"
          />
        </el-form-item>

        <el-form-item label="备注:" prop="remark">
          <el-input
            type='textarea'
            rows="4"
            v-model="otherFormData.remark"
            :readonly="readable"
          />
        </el-form-item>
      </el-form>
  </div>
</template>
<script lang="ts" setup>
import { h, markRaw } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { useUserStore } from '@/store/modules/user';
import { usePriceStore } from '@/store/modules/price';
import { Plus, Delete, Flag, EditPen, Warning } from '@element-plus/icons-vue';
import { cloneDeep, debounce, pick } from 'lodash-es';
import { ElNotification, ElMessageBox } from 'element-plus'
import ChooseStaffDialog from '@/views/Task/LaunchTask/components/ChooseStaffDialog/index.vue';
import ChooseCustomerDialog from '@/views/Task/LaunchTask/components/ChooseCustomerDialog/index.vue';
import ChooseGoodsDialog from '@/views/PriceQuote/PriceCalculator/components/ChooseGoodsDialog/index.vue';
import type { IPositionFormData } from '@/views/PriceQuote/PriceCalculator/components/RightPanelPositionForm/config';
import type { ISampleTreeItem } from '@/views/PriceQuote/PriceCalculator/components/RightPanelCategoryForm/config';
import { getInitBaseFormData, getInitOtherFormData, panelNameEnum, 
  payloadActionEnum, buildTdData, buildTrData, buildInitFormListData,
  buildRequestFormData, buildResponseFormData, getCalcluatorPriceInfo,
  loadCustomerById, validTableFormList
} from './config';
import type { IBaseFormData, IChangePayload, activeTableItemInfo,
  IOtherFormData
} from './config';

const message = useMessage();
const userStore = useUserStore()
/** price Store */
const priceStore = usePriceStore();

/** emit事件 */
const emit = defineEmits(['change']);

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
}>();

/** 基础表单配置 */
const baseFormRef = ref<FormInstance>();
const baseFormData = reactive<IBaseFormData>(getInitBaseFormData(userStore.getUser));
const baseFormRule = reactive<FormRules<any>>({
  receiptNum: [{  required: true, message: '请输入单据编号', trigger: 'blur' }],
  dateTime: [{  required: true, message: '请选择报价日期', trigger: 'blur' }],
  name: [{  required: true, message: '请输入报价名称', trigger: 'blur' }],
});

/** 处于编辑状态的table内容项 */
const activeTableItem = ref<activeTableItemInfo | null>(null);

/** table数据 */
const tableData = ref<{
  tableHead: string[]
  formList: any[]
}>({
  tableHead: ['类别', '点位', '检测因子', '频次', '点位数', '周期', '单价(元)','总价(元)'],
  formList: buildInitFormListData()
});

/** 其他费用 */
const otherFormRef = ref<FormInstance>();
const otherFormData = reactive<IOtherFormData>(getInitOtherFormData());
const otherFormRule = reactive<FormRules<any>>({});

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

const customerInfo = computed(() => {
  if (baseFormData?.customerInfo) {
    return baseFormData?.customerInfo;
  } else {
    return null;
  }
});

/**
 * table项点击，展开右侧panel
 */
const handleTableItemClick = (panelName: panelNameEnum, panelData: any) => {
  if (props.readable) {
    return;
  }

  /** 更新活跃中的tableItem */
  activeTableItem.value = {
    key: panelData.data.key,
    fields: panelData.fields
  };

  const payload: IChangePayload = {
    action: payloadActionEnum.panelShow,
    payload: {
      panelName,
      panelData: {
        ...panelData,
        ...panelName === panelNameEnum.position && {
          customInfo: baseFormData?.customerInfo || null
        }
      }
    }
  };

  // if (panelData.fields === 'category') {
  //   /** 分类不能随意更改 */
  //   const rowData = tableData.value.formList[panelData.index];
  //   const childHadEdit = rowData.list.some(item => item.factor);
  //   if (childHadEdit) {
  //     ElNotification.warning({
  //       title: '提示',
  //       message: '已存在因子，不可随意更改类型',
  //       type: 'warning',
  //     });
  //     return;
  //   }
  // }

  emit('change', payload);
}

/**
 * @function
 * @desc 判断是否处于活跃状态
 */
const isTableItemActive = (activeTableItemInfo: activeTableItemInfo) => {
  if (!activeTableItem.value) {
    return false;
  }

  const { key, fields } = activeTableItem.value;
  return activeTableItemInfo.key === key && activeTableItemInfo.fields === fields;
}

/**
 * @function
 * @desc 添加一行
 */
const handleAddRow = (payload: {
  type: 'td' | 'tr',
  list: any[]
  index: number
}) => {
  const { list, index, type } = payload;
  if (type === 'td') {
    list.splice(index + 1, 0, buildTdData());
  } else if (type === 'tr') {
    list.splice(index + 1, 0, buildTrData());
  }
}

/**
 * @function
 * @desc 删除一行
 */
const handleDeleteRow = (payload: {
  type: 'td' | 'tr',
  list: any[]
  index: number
}) => {
  const { list, index, type } = payload;
  if (type === 'td' && list.length <= 1) {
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
 * @desc 清空选择的客户
 */
const handleCloseCustomer = () => {
  baseFormData.customerInfo = null;
  priceStore.updateCustomerToRightPanel(null);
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

  const backUpData = cloneDeep(choosedCustomerValue);
  Object.assign(backUpData, {
    contact: backUpData.contacts,
    fax: backUpData.facsimile,
    location: backUpData.address
  });
  baseFormData.customerInfo = backUpData;

  /** 向右侧panel表单推送更新的客户信息 */
  priceStore.updateCustomerToRightPanel(cloneDeep(choosedCustomerValue))
}

/**
 * @function
 * @desc 打开人员选择
 */
const handleShowChooseSalesman = () => {
  console.log('baseFormData.salesman', baseFormData.salesman)
  debugger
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

  const salesman = list[0];
  baseFormData.salesman = {
    ...pick(salesman, ['deptId', 'deptName', 'id', 'name']),
    nickname: salesman.nickname || salesman.name,
  };
}

const handleCloseChooseGoods = () => {
  chooseGoodsProps.value.show = false;
}

const handleCompleteChooseGoods = () => {
  handleCloseChooseGoods();
}

/**
 * @function
 * @desc 更新采样点位数据
 */
const onUpdatePosition = (payload: {
  source: any
  value: IPositionFormData
}) => {
  const { source, value } = payload;
  const { index, fields } = source;
  const targetFormItem = tableData.value.formList[index];

  if (fields === 'position' && targetFormItem) {
    Object.assign(targetFormItem, {
      pointId: value.uuid,
      pointName: value.label,
    });
    targetFormItem['position'] = value;
  }
}

/**
 * @function
 * @desc 更新分类
 */
const onUpdateCategory = (payload: {
  source: any
  value: ISampleTreeItem
}) => {
  const { source, value } = payload;
  const { index, fields } = source;
  const targetFormItem = tableData.value.formList[index];

  if (fields === 'category' && targetFormItem) {
    Object.assign(targetFormItem, {
      categoryId: value.id,
      categoryName: value.label,
    });
    targetFormItem['category'] = value;
  }
}

/**
 * @function
 * @desc 更新因子
 */
const onUpdateFactor = (payload: {
  source: any
  value: IPositionFormData
}) => {
  const { source, value } = payload;
  const { index, fields, parentIndex } = source;
  const targetFormItem = tableData.value.formList[parentIndex];

  if (fields === 'factor' && targetFormItem) {
    const { price, id, name } = value as any;
    const source = targetFormItem['list'][index];

    Object.assign(source, {
      'productId': id,
      'productName': name,
      'factor': value,
      'productPrice': price
    });

    nextTick(() => {
      launchCalcluatorPrice();
    });
  }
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
 * @desc 发起价格计算
 */
const launchCalcluatorPrice = () => {
  const {  
    formList, totalPrice, discountsTestingCost
  } = getCalcluatorPriceInfo({
    formList: tableData.value.formList,
    otherFormData: otherFormData
  });

  tableData.value.formList = formList;
  otherFormData.discountsTestingCost = discountsTestingCost;

  const payload: IChangePayload = {
    action: payloadActionEnum.priceUpdate,
    payload: {
      panelName: null,
      value: totalPrice
    }
  };
  emit('change', payload);
}

/**
 * @function
 * @desc 初始化表单数据
 */
const onInitFormData = (resData) => {
  const { baseFormData: baseFormDataValue, 
    otherFormData: otherFormDataValue, formList } = buildRequestFormData(resData);
  Object.assign(baseFormData, { ...baseFormDataValue });
  Object.assign(otherFormData, { ...otherFormDataValue });
  tableData.value.formList = formList;
  
  /** 加载客户信息数据 */
  const customerPayload = {
    id: baseFormDataValue.customerInfo.id
  }
  loadCustomerById(customerPayload).then(res => {
    baseFormData.customerInfo = res;

    /** 向右侧panel表单推送更新的客户信息 */
    priceStore.updateCustomerToRightPanel(cloneDeep(res));
  });

  nextTick(() => {
    launchCalcluatorPrice();
  });
}

/**
 * @function
 * @desc 初始化其他费用表单数据
 */
const onInitOtherFormData = (resFormData) => {
  Object.assign(otherFormData, {
    ...resFormData
  });

  nextTick(() => {
    launchCalcluatorPrice();
  });
}

/**
 * @function
 * @desc 表单校验
 */
const validFormData = () => {
  return new Promise(async (resolve, reject) => {
    baseFormRef?.value?.validate().then(baseRes => {
      if (!baseRes) {
        resolve(false);
        return;
      }

      otherFormRef?.value?.validate().then(async (otherRes) => {
        if (!otherRes) {
          resolve(false);
          return;
        }

        let isValid: boolean = true;
        if (!customerInfo) {
          ElNotification.warning({
            title: '提示',
            message: '请选择客户',
            type: 'warning',
            duration: 1000 * 30
          });

          isValid = false;
        }

        if (!baseFormData?.salesman) {
          ElNotification.warning({
            title: '提示',
            message: '请选择业务员',
            type: 'warning',
            duration: 1000 * 30
          });

          isValid = false;
        }

        const isFormListValid = await validTableFormList(cloneDeep(tableData.value.formList));
        if (!isFormListValid) {
          ElNotification.warning({
            title: '提示',
            message: '请完善 "检测费用" 列表配置，存在漏配置的 "类别"、"点位"、"检测因子"',
            type: 'warning',
            duration: 1000 * 30
          });

          isValid = false;
        }

        resolve(isValid);
      });
    });
  })
}

/**
 * @function
 * @desc 获取表单数据，用于接口调用
 */
const onGetFormData = async () => {
  const isValid = await validFormData();
  if (!isValid) {
    return Promise.reject('');
  }

  if (otherFormData.discountPercent < 70) {
    return new Promise((resolve, reject) => {
      ElMessageBox({
        title: '提示',
        message: h('div', null, [
            h('p', null, [
              h('span', null, '已低于正常价格，请确认是否继续提交审核？')
            ]),
        ]),
        icon: markRaw(Warning),
        type: 'warning'
      }).then(() => {
        const finalFormData = buildResponseFormData({
          baseFormData,
          formList: tableData.value.formList as any,
          otherFormData
        });

        resolve(finalFormData);
      }).catch(() => {
        reject(null);
      });
    });
  } else {
    const finalFormData = buildResponseFormData({
      baseFormData,
      formList: tableData.value.formList as any,
      otherFormData
    });

    return finalFormData;
  }
}

/** 
 * @desc 向外暴露方法
 */
defineExpose({
  'onUpdatePosition': onUpdatePosition,
  'onUpdateCategory': onUpdateCategory,
  'onUpdateFactor': onUpdateFactor,
  'onInitFormData': onInitFormData,
  'onInitOtherFormData': onInitOtherFormData,
  'onGetFormData': onGetFormData
})
</script>
<script lang="ts">
export default { name: 'LeftForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>