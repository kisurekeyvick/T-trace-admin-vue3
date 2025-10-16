<template>
    <div class="ChooseFactorMethodPackageList">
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
                <el-form-item label="套餐名称" prop="name">
                    <el-input
                        v-model="queryParams.name"
                        class="!w-240px"
                        clearable
                        placeholder="请输入"
                    />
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
                <span>当前选择方法因子套餐：</span>

                <template v-if="multiple">
                    <!-- 多选 -->
                    <template v-if="multipleSelection.length > 0">
                        <template v-for="(selectedItem, index) in multipleSelection" :key="selectedItem.id">
                            <el-tag 
                            type="success" 
                            class="table-head_tagItem"
                            closable
                            @close="handleClearFactor(index)"
                            v-if="selectedItem?.name"
                            >{{ selectedItem?.name }}</el-tag>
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
                        v-if="selectedFactor?.name"
                        >{{ selectedFactor?.name }}</el-tag>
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
                    <el-table-column align="left" fixed min-width="180" show-overflow-tooltip label="套餐名称" prop="name" />
                    <el-table-column align="left" fixed min-width="120" label="分类" prop="sampleTypeName">
                      <template #default="scope">
                        <el-tag class="elTag" type="primary" v-if="scope.row.sampleTypeName">{{ scope.row.sampleTypeName }}</el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column align="left" min-width="300" label="关联方法因子" show-overflow-tooltip prop="productsNameListStr" />
                    <el-table-column align="left" min-width="150" label="价格(元)" prop="finalPrice" />
                    <el-table-column align="left" min-width="300" label="备注" prop="remark" />
                    <el-table-column
                        label="创建时间"
                        prop="createTime"
                        :formatter="dateFormatter"
                        width="180px"
                    />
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
                    <el-table-column align="left" fixed min-width="180" show-overflow-tooltip label="套餐名称" prop="name" />
                    <el-table-column align="left" fixed min-width="120" label="分类" prop="sampleTypeName">
                      <template #default="scope">
                        <el-tag class="elTag" type="primary" v-if="scope.row.sampleTypeName">{{ scope.row.sampleTypeName }}</el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column align="left" min-width="300" label="关联方法因子" show-overflow-tooltip prop="productsNameListStr" />
                    <el-table-column align="left" min-width="150" label="价格(元)" prop="finalPrice" />
                    <el-table-column align="left" min-width="300" label="备注" prop="remark" />
                    <el-table-column
                        label="创建时间"
                        prop="createTime"
                        :formatter="dateFormatter"
                        width="180px"
                    />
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
import * as apis from '@/api/data/dataFactorMethodPackage/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import { cloneDeep } from 'lodash-es';
import type { IListItem } from '@/views/DataManage/DataFactorMethodPackageManage/config';
import { ElTable } from 'element-plus';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  choosedFactorPackage: any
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
const queryFormRef = ref();
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  sampleTypeId: undefined,
});

/** 套餐 弹窗 */
const factorMethodPackageFormProps = ref<{
  show: boolean
  record: any
  title: string
  action: 'add' | 'edit'
}>({
  show: false,
  record: null,
  title: '',
  action: 'add'
});

/** 分类 */
const sampleTypeOptions = ref<any>([])
const flatSampleTypeOptions = ref<any[]>([]);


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

watch(() => props.choosedFactorPackage, (choosedFactorPackage) => {
  if (choosedFactorPackage && !props.multiple) {
    selectedFactor.value = choosedFactorPackage;
  } else if (Array.isArray(choosedFactorPackage) && props.multiple) {
    /** 多选 */
    multipleSelection.value = choosedFactorPackage;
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

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 查询列表 */
const getList = async () => {
  loading.value = true

  const payload = {
    ...queryParams,
  }
  const { list: dataList, total: totalValue } = await apis.getProductPackageList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map((item, index) => {
    if (selectedFactor.value && selectedFactor.value.id === item.id) {
      radio.value = index;
    }

    const { products } = item;
    const finalPrice = (products || []).reduce((pre, cur: any) => {
      pre += (cur?.productRespVO?.price || 0);
      return pre;
    }, 0);
    const productsNameList = (products || []).map(i => {
      return i?.productRespVO?.name || ''
    }).filter(i => i);
    let productsNameListStr = '';
    if (productsNameList.length > 0) {
      productsNameListStr = `共${productsNameList.length}项：${productsNameList.join(';')}`;
    }

    return {
      ...item,
      finalPrice,
      productsNameListStr
    }
  });

  total.value = totalValue;

  if (props.multiple) {
    nextTick(() => {
      const choosedIdList = (props?.choosedFactorPackage || []).map(i => i.id);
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
 * @desc 加载词典数据
 */
const loadDictData = () => {
  const sampleTypePayload = {
    pageNo: 1,
    pageSize: -1
  };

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
export default { name: 'ChooseFactorMethodPackageList' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>