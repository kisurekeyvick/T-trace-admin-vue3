<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
     <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="100px"
    >
      <el-form-item label="分包因子" prop="factor">
        <el-input
          v-model="queryParams.factor"
          placeholder="请输入分包因子"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery" type="primary"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <div class="table-head">
      <span>当前选择方法因子：</span>

      <template v-if="multiple">
        <!-- 多选 -->
        <template v-if="multipleSelection.length > 0">
          <template v-for="(selectedItem, index) in multipleSelection" :key="selectedItem.id">
              <el-tag 
                type="success" 
                class="table-head_tagItem"
                closable
                @close="handleClearFactor(index)"
              >{{ selectedItem?.factor }}</el-tag>
          </template>
        </template>
        <template v-else>
          <el-tag type="info">-- 未选择 --</el-tag>
        </template>
      </template>
      <template v-else>
        <!-- 单选 -->
        <template v-if="selectedFactor">
          <el-tag 
            type="success" 
            class="table-head_tagItem"
            closable
            @close="handleClearFactor(-1)"
          >{{ selectedFactor?.factor }}</el-tag>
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
        <el-table-column align="left" type="selection" :selectable="selecMultipleTable" width="55" />
        <el-table-column label="分包因子" align="left" fixed min-width="200" show-overflow-tooltip  prop="factor" />
        <el-table-column label="检测方法" align="left" fixed min-width="200" show-overflow-tooltip  prop="method" />
        <el-table-column label="价格(元)" align="left" min-width="150" prop="price" />
        <el-table-column label="备注" align="left" min-width="300" prop="remark" />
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
        <el-table-column label="分包因子" align="left" fixed min-width="200" show-overflow-tooltip  prop="factor" />
        <el-table-column label="检测方法" align="left" fixed min-width="200" show-overflow-tooltip  prop="method" />
        <el-table-column label="价格(元)" align="left" min-width="150" prop="price" />
        <el-table-column label="备注" align="left" min-width="300" prop="remark" />
      </el-table>
    </template>

    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/data/dataSubcontractFactor/index';
import { cloneDeep } from 'lodash-es';
import { ElTable } from 'element-plus';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  choosedFactor: any
  multiple?: boolean
  range?: {
    max: number
    min: number
  },
  disableIdList?: string[]
}>();

const loading = ref(true) // 列表的加载中
const list = ref<any[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  factor: undefined,
})
const queryFormRef = ref() // 搜索的表单

/**
 * @function
 * @desc 单选
 */
const radio = ref('');
const selectedFactor = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedFactor.value = cloneDeep(row);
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

watch(() => props.choosedFactor, (choosedFactor) => {
  if (choosedFactor && !props.multiple) {
    selectedFactor.value = choosedFactor;
  } else if (Array.isArray(choosedFactor) && props.multiple) {
    /** 多选 */
    multipleSelection.value = choosedFactor;
  }
}, { immediate: true })

/**
 * @function
 * @desc 删除选择的因子
 */
const handleClearFactor = (index: number) => {
  if (props.multiple) {
    /** 多选 */
    multipleSelection.value.splice(index, 1);
  } else {
    /** 单选 */
    selectedFactor.value = null;
    radio.value = '';
  }
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await apis.getSubcontractFactorList(queryParams)
    list.value = data.list.map((item, index) => {
      if (selectedFactor.value && selectedFactor.value.id === item.id) {
        radio.value = index;
      }

      return {
        ...item,
      }
    })
    total.value = data.total

    if (props.multiple) {
      nextTick(() => {
        const choosedIdList = props.choosedFactor.map(i => i.id);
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
  queryParams.pageNo = 1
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
  if (!selectedFactor.value) {
    message.warning(`请选择一个`);
    return;
  }

  // emit('complete', selectedFactor.value);
  return selectedFactor.value;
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
    selectedFactor.value = null;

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
export default { name: 'ChooseSubcontractFactorList' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>