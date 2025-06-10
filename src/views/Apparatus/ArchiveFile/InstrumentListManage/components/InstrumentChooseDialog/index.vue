<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1200"
    @close="cancel()"
  >
    <ContentWrap>
      <!-- 搜索工作栏 -->
      <el-form
        ref="queryFormRef"
        :inline="true"
        :model="queryParams"
        class="-mb-15px"
        label-width="68px"
      >
        <el-form-item label="型号规格" prop="deviceModel">
          <el-input
            v-model="queryParams.deviceModel"
            class="!w-240px"
            clearable
            placeholder="请输入"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="仪器名称" prop="name">
          <el-input
            v-model="queryParams.name"
            class="!w-240px"
            clearable
            placeholder="请输入"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="仪器编号" prop="code">
          <el-input
            v-model="queryParams.code"
            class="!w-240px"
            clearable
            placeholder="请输入"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="设备状态" prop="status">
          <el-select v-model="queryParams.status" clearable class="!w-240px" placeholder="请选择">
            <el-option
              v-for="dict in statusOptions"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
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

    <ContentWrap>
      <div class="table-head">
        <span>当前选择的仪器设备：</span>

        <template v-if="multiple">
          <!-- 多选 -->
          <template v-if="multipleSelection.length > 0">
            <template v-for="(selectedInstrument, index) in multipleSelection" :key="selectedInstrument.id">
                <el-tag 
                  type="success" 
                  class="table-head_tagItem"
                  closable
                  @close="handleClearInstrument(index)"
                >{{ selectedInstrument?.name }}</el-tag>
            </template>
          </template>
          <template v-else>
            <el-tag type="info">-- 未选择 --</el-tag>
          </template>
        </template>
        <template v-else>
          <!-- 单选 -->
          <template v-if="selectedInstrument">
            <el-tag 
              type="success" 
              closable
              @close="handleClearInstrument(-1)"
            >{{ selectedInstrument?.name }}</el-tag>
          </template>
          <template v-else>
            <el-tag type="info">-- 未选择 --</el-tag>
          </template>
        </template>
      </div>

      <template v-if="multiple">
        <!-- 多选 -->
        <el-table 
          v-loading="loading"
          :data="list"
          :width="1400"
          @selection-change="handleSelectionChange"
          ref="multipleTableRef"
          row-key="id"
        >
          <el-table-column align="left" type="selection" width="55" />
          <el-table-column align="left" fixed width="300" label="型号规格" prop="modelNumber" />
          <el-table-column align="left" fixed width="200" label="仪器名称" prop="name" />
          <el-table-column align="left" min-width="300" label="仪器编号" prop="code" />

          <!-- TODO -->
          <el-table-column align="left" width="200" label="检定有效期" prop="verificationExpirationDateFormat" />
          <!-- TODO -->
          <el-table-column align="left" width="150" label="期间核查时间" prop="checkDate" />
          
          <el-table-column align="left" width="150" label="使用科室" prop="useDepartmentName" />
          <el-table-column align="left" width="120" label="保管人员" prop="custodianUserNames" />
          <el-table-column align="left" min-width="150" label="仪器类型" prop="middleCategoryFormat" />
          <el-table-column align="left" min-width="100" label="设备状态" prop="status">
            <template #default="scope">
              <el-tag>{{ scope.row.statusFormat }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </template>
      <template v-else>
        <!-- 单选 -->
        <el-table 
          v-loading="loading"
          :data="list"
          :width="1400"
          ref="radioTableRef"
          row-key="id"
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
          <el-table-column align="left" fixed width="300" label="型号规格" prop="modelNumber" />
          <el-table-column align="left" fixed width="200" label="仪器名称" prop="name" />
          <el-table-column align="left" min-width="300" label="仪器编号" prop="code" />

          <!-- TODO -->
          <el-table-column align="left" width="200" label="检定有效期" prop="verificationExpirationDateFormat" />
          <!-- TODO -->
          <el-table-column align="left" width="150" label="期间核查时间" prop="checkDate" />
          
          <el-table-column align="left" width="150" label="使用科室" prop="useDepartmentName" />
          <el-table-column align="left" width="120" label="保管人员" prop="custodianUserNames" />
          <el-table-column align="left" min-width="150" label="仪器类型" prop="middleCategoryFormat" />
          <el-table-column align="left" min-width="100" label="设备状态" prop="status">
            <template #default="scope">
              <el-tag>{{ scope.row.statusFormat }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </template>
    </ContentWrap>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="loading" type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as apis from '@/api/apparatus/instrument/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as DeptApis from '@/api/system/dept/index';
import { handleTree } from '@/utils/tree';
import { getStatusOptionsList, getCheckTypeOptionsList } from '@/views/Apparatus/ArchiveFile/InstrumentListManage/config';
import type { IListItem, IOptions } from '@/views/Apparatus/ArchiveFile/InstrumentListManage/config';
import { cloneDeep } from 'lodash-es';
import { ElTable } from 'element-plus';
const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  choosedInstrument: any
  title: string
  multiple?: boolean
  range?: {
    max: number
    min: number
  }
}>();

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 弹窗是否展示 */
const dialogVisible = ref<boolean>(true);

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  /** 型号规格 */
  deviceModel: '',
  /** 仪器名称 */
  name: '',
  /** 仪器编号 */
  code: '',
  /** 使用科室 */
  useDepartment: '',
  /** 设备状态 */
  status: '',
})
const queryFormRef = ref() // 搜索的表单

/** 使用科室 */
const deptOptions = ref<any[]>([])
/** 采样仪器类型 */
const instrumentTypeOptions = ref<any[]>([]);
/** 仪器状态 */
const statusOptions = ref<IOptions>(getStatusOptionsList());
/** 检定选项 */
const checkTypeOptions = ref<IOptions>(getCheckTypeOptionsList());

/**
 * @function
 * @desc 单选
 */
const radio = ref('');
const selectedInstrument = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedInstrument.value = cloneDeep(row);
};

/**
 * @desc table多选
 */
const multipleSelection = ref<any[]>([]);
const multipleTableRef = ref<InstanceType<typeof ElTable>>();
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
};

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const payload = {
      ...queryParams
    };
    const { list: dataList, total: totalValue } = await apis.getInstrumentList(payload);
    list.value = dataList.map((item, index) => {
      if (selectedInstrument.value && selectedInstrument.value.id === item.id) {
        radio.value = index;
      }

      const { status, middleCategory, checkType } = item;
      const statusTarget = statusOptions.value.find(i => i.value === status);
      const middleCategoryTarget = instrumentTypeOptions.value.find(i => i.value === middleCategory);
      const checkTypeTarget = checkTypeOptions.value.find(i => i.value === checkType);

      return {
        ...item,
        checkTypeFormat: checkTypeTarget ? checkTypeTarget.label : '',
        middleCategoryFormat: middleCategoryTarget?.label || '',
        statusFormat: statusTarget ? statusTarget.label : '',
      }
    });

    if (props.multiple) {
      nextTick(() => {
        const choosedIdList = (props.choosedInstrument || []).map(i => i.id);

        list.value.forEach((item: any) => {
          if (choosedIdList.includes(item.id)) {
            multipleTableRef.value?.toggleRowSelection(item, true);
          }
        });
      });
    }

    total.value = totalValue;
  } finally {
    loading.value = false
  }
}

/**
 * @function
 * @desc 加载词典数据
 */
const loadDictData = () => {
  const instrumentPayload = {
    dictType: 'instrument_classification',
    pageNo: 1,
    pageSize: 50
  };

  return new Promise((resolve, reject) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
      DeptApis.getDeptPage({
        pageNo: 1,
        pageSize: 100,
      })
    ]).then(res => {
      const [instrumentRes, deptRes] = res;
      instrumentTypeOptions.value = instrumentRes.list;
      deptOptions.value = handleTree(deptRes);

      resolve('');
    });
  });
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
 * @desc 删除选择的设备
 */
const handleClearInstrument = (index: number) => {
  if (props.multiple) {
    /** 多选 */
    multipleSelection.value.splice(index, 1);
  } else {
    /** 单选 */
    selectedInstrument.value = null;
    radio.value = '';
  }
}

watch(() => props.choosedInstrument, (choosedInstrument) => {
  if (choosedInstrument && !props.multiple) {
    /** 单选 */
    selectedInstrument.value = choosedInstrument;
  }  else if (Array.isArray(choosedInstrument) && props.multiple) {
    /** 多选 */
    multipleSelection.value = choosedInstrument;
  }
}, { immediate: true })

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
  if (!selectedInstrument.value) {
    message.warning(`请选择一个仪器`);
    return;
  }

  emit('complete', selectedInstrument.value);
}


/**
 * @function
 * @desc 仪器选择提交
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
  loadDictData().then(() => {
    getList();
  });
})
</script>
<script lang="ts">
export default { name: 'InstrumentChooseDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>