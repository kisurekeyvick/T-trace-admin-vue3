<template>
  <div class="ChooseFactorMethodList">
    <ContentWrap>
      <!-- 搜索工作栏 -->
      <el-form
        ref="queryFormRef"
        :inline="true"
        :model="queryParams"
        class="-mb-15px"
        label-width="100px"
        @submit.prevent
      >
        <el-form-item label="因子" prop="detectionName">
          <el-input
            v-model="queryParams.detectionName"
            class="!w-240px"
            clearable
            placeholder="请输入"
          />
        </el-form-item>
        <el-form-item label="是否分包" prop="isSubContractFactor">
          <el-select 
            v-model="queryParams.isSubContractFactor" 
            clearable 
            class="!w-240px" 
            placeholder="请选择"
          >
            <el-option label="分包" :value="true" />
            <el-option label="自营" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类:" prop="sampleTypeId">
          <el-tree-select
            v-model="queryParams.sampleTypeId"
            :data="sampleTypeOptions"
            check-strictly
            clearable
            filterable
            :render-after-expand="false"
            style="width: 240px"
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
                  v-if="selectedItem?.detectionName"
                >{{ selectedItem?.detectionName }}</el-tag>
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
              v-if="selectedFactor?.detectionName"
            >{{ selectedFactor?.detectionName }}</el-tag>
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
          <el-table-column align="left" fixed min-width="350" show-overflow-tooltip label="方法因子" prop="name" />
          <el-table-column align="left" min-width="200" label="关联检测因子" show-overflow-tooltip prop="detectionName">
            <template #default="scope">
              <el-tag class="elTag" type="primary" v-if="scope.row.detectionName">{{ scope.row.detectionName }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column align="left" min-width="200" label="关联采样模版" show-overflow-tooltip prop="templateMetaName">
            <template #default="scope">
              <el-tag class="elTag" type="primary" v-if="scope.row.templateMetaName">{{ scope.row.templateMetaName }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column align="left" min-width="400" label="检测方法" show-overflow-tooltip prop="detectionMethodName" />
          <el-table-column align="left" min-width="150" label="分类" show-overflow-tooltip prop="sampleTypeName" />
          <el-table-column align="left" min-width="100" label="是否分包" show-overflow-tooltip prop="isSubContractFactorFormat">
            <template #default="scope">
              <template v-if="scope.row.isSubContractFactorFormat">
                <el-tag class="elTag" type="primary">{{ scope.row.isSubContractFactorFormat }}</el-tag>
              </template>
            </template>
          </el-table-column>
          <el-table-column align="left" min-width="150" label="价格(元)" prop="price" />
          <el-table-column align="left" min-width="300" label="备注" show-overflow-tooltip prop="description" />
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
          <el-table-column align="left" fixed min-width="350" show-overflow-tooltip label="方法因子" prop="name" />
          <el-table-column align="left" min-width="200" label="关联检测因子" show-overflow-tooltip prop="detectionName">
            <template #default="scope">
              <el-tag class="elTag" type="primary" v-if="scope.row.detectionName">{{ scope.row.detectionName }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column align="left" min-width="200" label="关联采样模版" show-overflow-tooltip prop="templateMetaName">
            <template #default="scope">
              <el-tag class="elTag" type="primary" v-if="scope.row.templateMetaName">{{ scope.row.templateMetaName }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column align="left" min-width="400" label="检测方法" show-overflow-tooltip prop="detectionMethodName" />
          <el-table-column align="left" min-width="100" label="是否分包" show-overflow-tooltip prop="isSubContractFactorFormat">
            <template #default="scope">
              <template v-if="scope.row.isSubContractFactorFormat">
                <el-tag class="elTag" type="primary">{{ scope.row.isSubContractFactorFormat }}</el-tag>
              </template>
            </template>
          </el-table-column>
          <el-table-column align="left" min-width="150" label="价格(元)" prop="price" />
          <el-table-column align="left" min-width="300" label="备注" show-overflow-tooltip prop="description" />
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
import * as apis from '@/api/quotedPrice/mallList/index';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import { goodsType } from '../MallFormDialog/config';
import { cloneDeep } from 'lodash-es';
import { ElTable } from 'element-plus';
import { getSubContractFactorFormat } from '../../config';
import type { IListItem, IOptions } from '../../config';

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
  searchParams?: any
}>();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  sampleTypeId: undefined,
  isSubContractFactor: undefined,
});

/** 套餐种类 */
const instrumentTypeOptions = ref<IOptions>(goodsType());
/** 关联介质 */
const mediumOptions = ref<any[]>([])
/** 分类 */
const sampleTypeOptions = ref<any>([])
const flatSampleTypeOptions = ref<any[]>([]);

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
const recordPageSelection = ref<Array<{
  pageNo: number
  selection: any[]
}>>([]);
const lastPageNo = ref<number>(1);
const multipleSelection = ref<any[]>([]);
const multipleTableRef = ref<InstanceType<typeof ElTable>>();
const handleSelectionChange = (val: any[]) => {
  const target = recordPageSelection.value.find(i => i.pageNo === queryParams.pageNo);
  if (target) {
    /** 存在 */
    if (lastPageNo.value === queryParams.pageNo) {
      /** 前后2次改动，都是同一个分页操作 */
      target.selection = val;
    } else {
      /** 切换到了其他分页上 */
      lastPageNo.value = queryParams.pageNo;
    }
  } else {
    /** 不存在 */
    recordPageSelection.value.push({
      pageNo: queryParams.pageNo,
      selection: val
    });

    lastPageNo.value = queryParams.pageNo;
  }
  
  multipleSelection.value = recordPageSelection.value.reduce((pre, cur: any) => {
    pre.push(...(cur?.selection || []));
    return pre;
  }, []);

  
  nextTick(() => {
    const choosedIdList = multipleSelection.value.map(item => item.id);
    list.value.forEach((item: any) => {
      if (choosedIdList.includes(item.id)) {
        multipleTableRef.value?.toggleRowSelection(item, true);
      }
    });
  });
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

  const payload = {
    ...queryParams,
  }

  const { list: dataList, total: totalValue } = await apis.getMallList(payload).finally(() => {
    loading.value = false
  });

  list.value = dataList.map((item, index) => {
    const { isSubContractFactor } = item;
    if (selectedFactor.value && selectedFactor.value.id === item.id) {
      radio.value = index;
    }

    return {
      ...item,
      isSubContractFactorFormat: getSubContractFactorFormat(isSubContractFactor)
    }
  });

  total.value = totalValue;

  if (props.multiple) {
    nextTick(() => {
      const choosedIdList = (props?.choosedFactor || []).map(i => i.id);
      list.value.forEach((item: any) => {
        if (choosedIdList.includes(item.id)) {
          multipleTableRef.value?.toggleRowSelection(item, true);
        }
      });
    });
  }
}

/**
 * @function
 * @desc 加载词典数据
 */
 const loadDictData = () => {
  const sampleTypePayload = {
    pageNo: 1,
    pageSize: -1
  };

  instrumentTypeOptions.value = getStrDictOptions(DICT_TYPE.Detection_Instrument_Type);
  mediumOptions.value = getStrDictOptions(DICT_TYPE.Medium);

  return new Promise((resolve) => {
    Promise.all([
      SampleTypeApis.getSampleTypeList(sampleTypePayload)
    ]).then(res => {
      const [sampleTypeRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      flatSampleTypeOptions.value = flatSampleTypeTree(sampleTypeRes.list);

      resolve('');
    });
  });
}

/** 搜索按钮操作 */
const handleQuery = () => {
  radio.value = '';
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  radio.value = '';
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

/**
 * @function
 * @desc 初始化查询参数
 */
const initSearchParams = () => {
  if (props.searchParams) {
    Object.assign(queryParams, {
      ...props.searchParams
    })
  }
}

/** 初始化 **/
onMounted(() => {
  initSearchParams();
  loadDictData().then(() => {
    getList();
  });
})
</script>
<script lang="ts">
export default { name: 'ChooseFactorMethodList' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>