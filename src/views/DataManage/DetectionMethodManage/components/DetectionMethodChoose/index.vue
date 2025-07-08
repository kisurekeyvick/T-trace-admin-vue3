<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1300"
    @close="cancel()"
  >
    <ContentWrap>
      <el-form
        ref="queryFormRef"
        :inline="true"
        :model="queryParams"
        class="-mb-15px"
        label-width="68px"
      > 
        <el-form-item label="分析方法" prop="name">
          <el-input
            v-model="queryParams.name"
            class="!w-240px"
            clearable
            placeholder="请输入"
          />
        </el-form-item>
        <el-form-item label="是否在用" prop="enable">
          <el-select 
            v-model="queryParams.enable" clearable class="!w-240px" placeholder="请选择">
            <el-option
              v-for="dict in isUseOptions"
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

    <!-- 列表 -->
    <ContentWrap>
      <div class="table-head">
        <span>当前选择的方法：</span>

        <template v-if="multiple">
          <!-- 多选 -->
          <template v-if="multipleSelection.length > 0">
            <template v-for="(selectedItem, index) in multipleSelection" :key="selectedItem.id">
              <el-tag 
                type="success" 
                class="table-head_tagItem"
                closable
                @close="handleClearSelectdMethod(index)"
              >{{ selectedItem?.name }}</el-tag>
            </template>
          </template>
        </template>
        <template v-else>
          <!-- 单选 -->
          <template v-if="selectedMethod">
            <el-tag 
              type="success" 
              class="table-head_tagItem"
              closable
              @close="handleClearSelectdMethod(-1)"
            >{{ selectedMethod?.name }}</el-tag>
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
          ref="multipleTableRef"
          @selection-change="handleSelectionChange"
          row-key="id"
        >
          <el-table-column align="left" type="selection" width="55" />
          <el-table-column align="left" fixed min-width="500" show-overflow-tooltip label="分析方法名称" prop="name" />
          <el-table-column align="left" label="在用" prop="enableFormat" />
          <el-table-column align="left" label="计量认证" prop="cmaFormat" />
          <el-table-column align="left" label="实验室认可" prop="laboratoryAccreditationFormat" />
          <el-table-column align="left" label="是否默认" prop="defaultFlagFormat" />
        </el-table>
      </template>
      <template v-else>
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
          <el-table-column align="left" fixed min-width="300" show-overflow-tooltip label="分析方法名称" prop="name" />
          <el-table-column align="left" label="在用" prop="enableFormat" />
          <el-table-column align="left" label="计量认证" prop="cmaFormat" />
          <el-table-column align="left" label="实验室认可" prop="laboratoryAccreditationFormat" />
          <el-table-column align="left" label="是否默认" prop="defaultFlagFormat" />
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
        <el-button type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as apis from '@/api/data/detectionMethod/index';
import { getIsUseOptions, boolList } from '@/views/DataManage/DetectionMethodManage/config';
import type { IListItem, IOptions } from '@/views/DataManage/DetectionMethodManage/config';
import { ElTable } from 'element-plus';
import { cloneDeep } from 'lodash-es';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  choosedMethod: any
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
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  enable: '',
})
const queryFormRef = ref() // 搜索的表单

const isUseOptions = ref<IOptions>(getIsUseOptions())

/**
 * @function
 * @desc 单选
 */
const radio = ref('');
const selectedMethod = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedMethod.value = cloneDeep(row);
}

/**
 * @desc table多选
 */
const multipleSelection = ref<any[]>([])
const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const payload = {
      ...queryParams
    };
    const { list: dataList, total: totalValue } = await apis.getDetectionMethodList(payload);
    list.value = dataList.map((item, index) => {
      if (!props.multiple && selectedMethod.value && selectedMethod.value.id === item.id) {
        radio.value = index;
      }

      const { enable, cma, laboratoryAccreditation, defaultFlag } = item;
      return {
        ...item,
        enableFormat: boolList[enable] || '',
        cmaFormat: boolList[cma] || '',
        laboratoryAccreditationFormat: boolList[laboratoryAccreditation] || '',
        defaultFlagFormat: boolList[defaultFlag] || '',
      };
    });
    total.value = totalValue;

    if (props.multiple) {
        nextTick(() => {
          const choosedIdList = props.choosedMethod.map(i => i.id);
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
 * @desc 删除选择的方法
 */
const handleClearSelectdMethod = (index: number) => {
  if (props.multiple) {
    /** 多选 */
    multipleSelection.value.splice(index, 1);
  } else {
    /** 单选 */
    selectedMethod.value = null;
    radio.value = '';
  }
}

watch(() => props.choosedMethod, (choosedMethod) => {
  if (choosedMethod && !props.multiple) {
    /** 单选 */
    selectedMethod.value = choosedMethod;
  } else if (Array.isArray(choosedMethod) && props.multiple) {
    /** 多选 */
    multipleSelection.value = choosedMethod;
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
  if (!selectedMethod.value) {
    message.warning(`请选择一个检测方法`);
    return;
  }

  emit('complete', cloneDeep(selectedMethod.value));
}

/**
 * @function
 * @desc 提交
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
  getList()
})
</script>
<script lang="ts">
export default { name: 'DetectionMethodChoose' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>