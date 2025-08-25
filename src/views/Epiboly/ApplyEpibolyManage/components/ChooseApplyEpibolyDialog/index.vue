<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1350"
    @close="cancel()"
  >
    <ContentWrap>
      <!-- 搜索工作栏 -->
      <el-form
        ref="queryFormRef"
        :inline="true"
        :model="queryParams"
        class="-mb-15px"
        label-width="100px"
      >
      <el-form-item label="项目名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入项目名称"
        />
      </el-form-item>
      <el-form-item label="关联合同号" prop="contractNo">
        <el-input
          v-model="queryParams.contractNo"
          class="!w-240px"
          clearable
          placeholder="请输入关联合同号"
        />
      </el-form-item>
        <el-form-item label="委托单位" prop="customerName">
          <el-input
            v-model="queryParams.customerName"
            class="!w-240px"
            clearable
            placeholder="请输入委托单位"
          />
        </el-form-item>
        <el-form-item label="申请人" prop="applyUserName">
          <el-input
            v-model="queryParams.applyUserName"
            class="!w-240px"
            clearable
            placeholder="请输入申请人"
          />
        </el-form-item>
        <el-form-item label="申请时间" prop="createTime">
          <el-date-picker
            class="!w-240px"
            v-model="queryParams.createTime"
            type="daterange"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD"
            date-format="YYYY/MM/DD ddd"
            time-format="A hh:mm:ss"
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
            <template v-for="(selectedApplyItem, index) in multipleSelection" :key="selectedApplyItem.id">
                <el-tag 
                  type="success" 
                  class="table-head_tagItem"
                  closable
                  @close="handleClearCustomer(index)"
                >{{ selectedApplyItem?.name }}</el-tag>
            </template>
          </template>
          <template v-else>
            <el-tag type="info">-- 未选择 --</el-tag>
          </template>
        </template>
        <template v-else>
          <!-- 单选 -->
          <template v-if="selectedApply">
            <el-tag 
              type="success" 
              class="table-head_tagItem"
              closable
              @close="handleClearCustomer(-1)"
            >{{ selectedApply?.name }}</el-tag>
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
          @selection-change="handleSelectionChange"
          ref="multipleTableRef"
          row-key="id"
          stripe
        >
          <el-table-column align="left" type="selection" width="55" />
          <el-table-column align="left" fixed width="200" show-overflow-tooltip label="项目名称" prop="name" />
          <el-table-column align="left" fixed width="220" show-overflow-tooltip label="关联合同号" prop="contractNo">
            <template #default="scope">
              <template v-if="scope.row.contractNo">
                <el-tag 
                  class="relate-order"
                  @click="navigateContractDetail(scope.row)">
                  <el-icon><Link /></el-icon>
                  {{ scope.row.contractNo }}
                </el-tag>
              </template>
              <template v-else>
                无
              </template>
            </template>
          </el-table-column>
          <el-table-column align="left" fixed width="250" show-overflow-tooltip label="委托单位" prop="customerName" />
          <el-table-column align="left" fixed width="150" show-overflow-tooltip label="申请人" prop="applyUserName" />
          <el-table-column align="left" min-width="300" label="分包理由" prop="ownerUserName" />
          <el-table-column align="left" width="120" label="状态" prop="statusFormat">
            <template #default="scope">
              <el-tag 
                :type="scope.row.statusTag">
                {{ scope.row.statusFormat }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column align="left" width="150" label="申请时间" prop="createTimeFormat" />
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
          <el-table-column align="left" fixed width="200" show-overflow-tooltip label="项目名称" prop="name" />
          <el-table-column align="left" fixed width="220" show-overflow-tooltip label="关联合同号" prop="contractNo">
            <template #default="scope">
              <template v-if="scope.row.contractNo">
                <el-tag 
                  class="relate-order"
                  @click="navigateContractDetail(scope.row)">
                  <el-icon><Link /></el-icon>
                  {{ scope.row.contractNo }}
                </el-tag>
              </template>
              <template v-else>
                无
              </template>
            </template>
          </el-table-column>
          <el-table-column align="left" fixed width="250" show-overflow-tooltip label="委托单位" prop="customerName" />
          <el-table-column align="left" fixed width="150" show-overflow-tooltip label="申请人" prop="applyUserName" />
          <el-table-column align="left" min-width="300" label="分包理由" prop="ownerUserName" />
          <el-table-column align="left" width="120" label="状态" prop="statusFormat">
            <template #default="scope">
              <el-tag 
                :type="scope.row.statusTag">
                {{ scope.row.statusFormat }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column align="left" width="150" label="申请时间" prop="createTimeFormat" />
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

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="loading" type="primary" @click="submit()">完成选择</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { Link } from '@element-plus/icons-vue';
import * as apis from '@/api/epiboly/applyEpiboly/index';
import download from '@/utils/download';
import { getTimeList } from '@/utils/common';
import { omit } from 'lodash-es';
import dayjs from 'dayjs';
import { cloneDeep } from 'lodash-es';
import { ElTable } from 'element-plus';
import { statusList } from '../../config';

const message = useMessage();
/** 弹窗是否展示 */
const dialogVisible = ref<boolean>(true);

const router = useRouter();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据
const queryFormRef = ref() // 搜索的表单
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  contractNo: '',
  customerName: '',
  applyUserName: '',
  createTime: []
});

/**
 * @function
 * @desc 单选
 */
const radio = ref('');
const selectedApply = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedApply.value = cloneDeep(row);
}

/**
 * @desc table多选
 */
const multipleSelection = ref<any[]>([])
const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
}

/** 传递的参数 */
const props = defineProps<{
  choosedApply: any
  title: string
  multiple?: boolean
  query?: any
  range?: {
    max: number
    min: number
  }
  canAdd?: boolean
}>();

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

watch(() => props.choosedApply, (choosedApply) => {
  if (choosedApply && !props.multiple) {
    selectedApply.value = choosedApply;
  } else if (Array.isArray(choosedApply) && props.multiple) {
    /** 多选 */
    multipleSelection.value = choosedApply;
  }
}, { immediate: true })

/**
 * @function
 * @desc 删除选择的客户
 */
const handleClearCustomer = (index: number) => {
  if (props.multiple) {
    /** 多选 */
    multipleSelection.value.splice(index, 1);
  } else {
    /** 单选 */
    selectedApply.value = null;
    radio.value = '';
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
 * @desc 跳转到关联合同详情
 */
const navigateContractDetail = (record: any) => {
  const path = router.resolve({ name: 'ContractFormPage', query: {
    action: 'view',
    formId: record.contractId
  } }).href;

  window.open(path, '_blank');

  // router.push(`/quotedPrice/priceCalculator?action=view&formId=${record.businessId}`);
}


/** 查询列表 */
const getList = async () => {
  loading.value = true;

  const { createTime } = queryParams;
  const payload = {
    ...omit(queryParams, ['createTime']),
    ...getTimeList(createTime, ['createStartTime', 'createEndTime']),
    ...props.query && {
      ...props.query
    }
  };
  
  const { list: dataList, total: totalValue } = await apis.getEpibolyList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map((item, index) => {
    if (!props.multiple && selectedApply.value && selectedApply.value.id === item.id) {
        radio.value = index;
    }

    const { createTime, status } = item;
    return {
      ...item,
      statusFormat: statusList[status]?.label || status,
      statusTag: statusList[status]?.tagType || 'info',
      createTimeFormat: createTime ? dayjs(createTime).format('YYYY-MM-DD HH:mm') : createTime
    }
  });

  if (props.multiple) {
      nextTick(() => {
        const choosedIdList = (props.choosedApply || []).map(i => i.id);

        list.value.forEach((item: any) => {
          if (choosedIdList.includes(item.id)) {
            multipleTableRef.value?.toggleRowSelection(item, true);
          }
        });
      });
    }

  total.value = totalValue;
}

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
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

  emit('complete', cloneDeep(multipleSelection.value));
}

/**
 * @function
 * @desc 单选
 */
const submitBySingle = () => {
  if (!selectedApply.value) {
    message.warning(`请选择一个`);
    return;
  }

  emit('complete', selectedApply.value);
}

/**
 * @function
 * @desc 人员选择提交
 */
const submit = () => {
  if (props.multiple) {
    submitByMultiple();
  } else {
    submitBySingle();
  }
}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>
<script lang="ts">
export default { name: 'ChooseApplyEpibolyDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>