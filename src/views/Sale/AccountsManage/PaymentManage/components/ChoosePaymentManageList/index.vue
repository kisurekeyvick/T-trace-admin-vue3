<template>
    <div class="ChoosePaymentManageList">
        <ContentWrap>
            <el-form
                ref="queryFormRef"
                :inline="true"
                :model="queryParams"
                class="-mb-15px"
                label-width="68px"
            >
                <el-form-item label="项目名称" prop="contractName">
                    <el-input
                    v-model="queryParams.contractName"
                    class="!w-240px"
                    clearable
                    placeholder="请输入"
                    />
                </el-form-item>

                <el-form-item label="客户名称" prop="customerName">
                    <el-input
                    v-model="queryParams.customerName"
                    class="!w-240px"
                    clearable
                    placeholder="请输入"
                    />
                </el-form-item>

                <el-form-item label="状态" prop="status">
                    <el-select
                    v-model="queryParams.status"
                    placeholder="请选择状态"
                    clearable
                    class="!w-240px"
                    >
                    <el-option
                        v-for="dict in getStrDictOptions(DICT_TYPE.Custom_Bpmn_Audit_Status)"
                        :key="dict.value"
                        :label="dict.label"
                        :value="dict.value"
                    />
                    </el-select>
                </el-form-item>

                <el-form-item label="付款时间" prop="time">
                    <el-date-picker
                    v-model="queryParams.time"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    type="daterange"
                    start-placeholder="开始时间"
                    end-placeholder="结束时间"
                    :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
                    class="!w-240px"
                    />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="handleQuery">
                        <Icon class="mr-5px" icon="ep:search" />
                        搜索
                    </el-button>
                    <el-button @click="resetQuery">
                        <Icon class="mr-5px" icon="ep:refresh" />
                        重置
                    </el-button>
                </el-form-item>
            </el-form>
        </ContentWrap>

        <!-- 列表 -->
        <ContentWrap>
            <div class="table-head">
                <span>当前选择：</span>

                <template v-if="multiple">
                    <!-- 多选 -->
                    <template v-if="multipleSelection.length > 0">
                        <template v-for="(selectedItem, index) in multipleSelection" :key="selectedItem.id">
                            <el-tag 
                                type="success" 
                                class="table-head_tagItem"
                                closable
                                @close="handleClearFactor(index)"
                                v-if="selectedItem?.contractName"
                            >{{ selectedItem?.contractName }}</el-tag>
                        </template>
                    </template>
                    <template v-else>
                        <el-tag type="info">-- 未选择 --</el-tag>
                    </template>
                </template>
                <template v-else>
                    <!-- 单选 -->
                    <template v-if="selectedPayment">
                        <el-tag 
                            type="success" 
                            class="table-head_tagItem"
                            closable
                            @close="handleClearFactor(-1)"
                            v-if="selectedPayment?.contractName"
                        >{{ selectedPayment?.contractName }}</el-tag>
                    </template>
                    <template v-else>
                        <el-tag type="info">-- 未选择 --</el-tag>
                    </template>
                </template>
            </div>

            <template v-if="multiple">
                <el-table 
                    v-loading="loading"
                    :data="list"
                    :width="1400"
                    stripe
                    @selection-change="handleSelectionChange"
                    ref="multipleTableRef"
                    row-key="id"
                >
                    <el-table-column align="left" fixed type="selection" :selectable="selecMultipleTable" width="55" />
                    <el-table-column align="left" fixed width="200" show-overflow-tooltip label="项目名称" prop="contractName" />
                    <el-table-column align="left" fixed width="200" show-overflow-tooltip label="项目编号" prop="contractNo" />
                    <el-table-column align="left" min-width="120" label="状态" prop="status">
                        <template #default="scope">
                        <dict-tag :type="DICT_TYPE.Custom_Bpmn_Audit_Status" :value="scope.row.status" />
                        </template>
                    </el-table-column>
                    <el-table-column align="left" min-width="250" label="客户名称" prop="customerName" />
                    <el-table-column align="left" width="180" label="付款时间" prop="dateFormat" />
                    <el-table-column align="left" min-width="150" label="付款金额(元)" prop="amount" />
                    <el-table-column align="left" min-width="300" show-overflow-tooltip label="备注" prop="remark" />
                </el-table>
            </template>
            <template v-else>
                <el-table 
                    v-loading="loading"
                    :data="list"
                    :width="1400"
                    ref="radioTableRef"
                    row-key="id"
                    stripe
                >
                    <el-table-column type="selection" fixed width="40">
                        <template #default="scope">
                            <el-radio 
                                class="radioTableControl"
                                v-model="radio" 
                                :label="scope.$index" 
                                @change="handleRadioChange(scope.$index, scope.row)" 
                            />
                        </template>
                    </el-table-column>
                    <el-table-column align="left" fixed width="200" show-overflow-tooltip label="项目名称" prop="contractName" />
                    <el-table-column align="left" fixed width="200" show-overflow-tooltip label="项目编号" prop="contractNo" />
                    <el-table-column align="left" min-width="120" label="状态" prop="status">
                        <template #default="scope">
                        <dict-tag :type="DICT_TYPE.Custom_Bpmn_Audit_Status" :value="scope.row.status" />
                        </template>
                    </el-table-column>
                    <el-table-column align="left" min-width="250" label="客户名称" prop="customerName" />
                    <el-table-column align="left" width="180" label="付款时间" prop="dateFormat" />
                    <el-table-column align="left" min-width="150" label="付款金额(元)" prop="amount" />
                    <el-table-column align="left" min-width="300" show-overflow-tooltip label="备注" prop="remark" />
                </el-table>
            </template>

            <!-- 分页 -->
            <Pagination
                v-model:limit="queryParams.pageSize"
                v-model:page="queryParams.pageNo"
                :total="total"
                @pagination="getList"
            />
        </ContentWrap>
    </div>
</template>
<script lang="ts" setup>
import * as apis from '@/api/sale/payment/index';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import { cloneDeep, omit } from 'lodash-es';
import { ElTable } from 'element-plus';
import dayjs from 'dayjs';
import type { IListItem } from '@/views/Sale/AccountsManage/PaymentManage/config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  choosedPayment: any
  multiple?: boolean
  range?: {
    max: number
    min: number
  },
  disableIdList?: string[]
  searchParams?: any
}>();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  contractName: '',
  customerName: '',
  time: [],
});
const queryFormRef = ref() // 搜索的表单

/**
 * @function
 * @desc 单选
 */
 const radio = ref('');
const selectedPayment = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedPayment.value = cloneDeep(row);
}

/**
 * @desc table多选
 */
const multipleSelection = ref<any[]>([])
const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
}
const selecMultipleTable = (row: any) => !(props.disableIdList || []).includes(row.id)

watch(() => props.choosedPayment, (choosedPayment) => {
  if (choosedPayment && !props.multiple) {
    selectedPayment.value = choosedPayment;
  } else if (Array.isArray(choosedPayment) && props.multiple) {
    /** 多选 */
    multipleSelection.value = choosedPayment;
  }
}, { immediate: true })

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { time } = queryParams;
    const payload = {
      ...omit(queryParams, ['time']),
      ...Array.isArray(time) && time.length > 0 && {
        startTime: time[0],
        endTime: time[1]
      }
    };

    const { list: dataList, total: totalValue } = await apis.getPaymentList(payload);
    list.value = dataList.map((item, index) => {
        const { date } = item;
        if (selectedPayment.value && selectedPayment.value.id === item.id) {
            radio.value = index;
        }

        return {
            ...item,
            dateFormat: date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : date
        };
    });

    total.value = totalValue;

    if (props.multiple) {
        nextTick(() => {
        const choosedIdList = (props?.choosedPayment || []).map(i => i.id);
            list.value.forEach((item: any) => {
                if (choosedIdList.includes(item.id)) {
                    multipleTableRef.value?.toggleRowSelection(item, true);
                }
            });
        });
    }
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/**
 * @function
 * @desc 多选提交
 */
 const submitByMultiple = () => {
  if (multipleSelection.value.length === 0) {
    message.warning(`请选择至少一个`);
    return;
  }

  if (props.range) {
    const { min, max } = props.range;
    if (multipleSelection.value.length < min) {
      message.warning(`请至少选择${min}个`);
      return;
    }

    if (multipleSelection.value.length > max) {
      message.warning(`不可超过${max}个`);
      return;
    }
  }

  // emit('complete', cloneDeep(multipleSelection.value));
  return cloneDeep(multipleSelection.value);
}

/**
 * @function
 * @desc 单选
 */
const submitBySingle = () => {
  if (!selectedPayment.value) {
    message.warning(`请选择一个`);
    return;
  }

  // emit('complete', selectedFactor.value);
  return selectedPayment.value;
}

/**
 * @function
 * @desc 选择提交
 */
const onSubmit = () => {
  if (props.multiple) {
    return submitByMultiple();
  } else {
    return submitBySingle();
  }
}

/**
 * @function
 * @desc 重置
 */
const onReset = () => {
  return new Promise((resolve) => {
    /** 单选 */
    radio.value = '';
    selectedPayment.value = null;

    /** 多选 */
    multipleSelection.value = [];
    multipleTableRef?.value?.clearSelection();

    /** 查询条件 */
    queryFormRef.value.resetFields();

    resolve('');
  })
}

/** 
 * @desc 向外暴露方法
 */
defineExpose({
  onSubmit: onSubmit,
  onReset: onReset
})

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
<script lang="ts">
export default { name: 'ChoosePaymentManageList' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>