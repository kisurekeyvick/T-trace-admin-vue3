<template>
    <div class="ChooseDataSampleTemplateList">
        <ContentWrap>
            <!-- 搜索工作栏 -->
            <el-form
                ref="queryFormRef"
                :inline="true"
                :model="queryParams"
                class="-mb-15px"
                label-width="80px"
            >
                <el-form-item label="模版名称" prop="name">
                    <el-input
                        v-model="queryParams.name"
                        class="!w-240px"
                        clearable
                        placeholder="请输入"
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
                <span>当前选择采样模版：</span>

                <template v-if="multiple">
                    <!-- 多选 -->
                    <template v-if="multipleSelection.length > 0">
                        <template v-for="(selectedItem, index) in multipleSelection" :key="selectedItem.id">
                            <el-tag 
                            type="success" 
                            class="table-head_tagItem"
                            closable
                            @close="handleClearFactor(index)"
                            >{{ selectedItem?.name }}</el-tag>
                        </template>
                    </template>
                    <template v-else>
                        <el-tag type="info">-- 未选择 --</el-tag>
                    </template>
                </template>
                <template v-else>
                    <!-- 单选 -->
                    <template v-if="selectedSampleTemp">
                        <el-tag 
                        type="success" 
                        class="table-head_tagItem"
                        closable
                        @close="handleClearFactor(-1)"
                        >{{ selectedSampleTemp?.name }}</el-tag>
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
                    <el-table-column align="left" fixed min-width="150" show-overflow-tooltip label="模版名称" prop="name" />
                    <el-table-column align="left" min-width="150" show-overflow-tooltip label="模版类型" prop="sampleTypeName" />
                    <el-table-column align="left" min-width="300" show-overflow-tooltip label="备注" prop="remark" />
                    <el-table-column align="left" min-width="100" show-overflow-tooltip label="是否全局" prop="globalName">
                        <template #default="scope">
                            <el-tag :type="scope.row.globalTag">{{ scope.row.globalName }}</el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column
                        label="创建时间"
                        align="center"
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
                    stripe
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
                    <el-table-column align="left" fixed min-width="150" show-overflow-tooltip label="模版名称" prop="name" />
                    <el-table-column align="left" min-width="150" show-overflow-tooltip label="模版类型" prop="sampleTypeName" />
                    <el-table-column align="left" min-width="300" show-overflow-tooltip label="备注" prop="remark" />
                    <el-table-column align="left" min-width="100" show-overflow-tooltip label="是否全局" prop="globalName">
                        <template #default="scope">
                            <el-tag :type="scope.row.globalTag">{{ scope.row.globalName }}</el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column
                        label="创建时间"
                        align="center"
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
import * as apis from '@/api/data/dataSampleTemplate/index';
import { dateFormatter } from '@/utils/formatTime';
import { cloneDeep } from 'lodash-es';
import { ElTable } from 'element-plus';
import { getGlobalMap } from '@/views/DataManage/DataSampleTemplateListManage/config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
    choosedSampleTemp: any
    multiple?: boolean
    range?: {
        max: number
        min: number
    },
    disableIdList?: string[]
}>();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  global:false,//能够关联方法因子的模板只能是非全局模板
  name: '',
});
const queryFormRef = ref();

/**
 * @function
 * @desc 单选
 */
const radio = ref('');
const selectedSampleTemp = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedSampleTemp.value = cloneDeep(row);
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

watch(() => props.choosedSampleTemp, (choosedSampleTemp) => {
  if (choosedSampleTemp && !props.multiple) {
    selectedSampleTemp.value = choosedSampleTemp;
  } else if (Array.isArray(choosedSampleTemp) && props.multiple) {
    /** 多选 */
    multipleSelection.value = choosedSampleTemp;
  }
}, { immediate: true })

/**
 * @function
 * @desc 删除选择的采样模版
 */
const handleClearFactor = (index: number) => {
  if (props.multiple) {
    /** 多选 */
    multipleSelection.value.splice(index, 1);
  } else {
    /** 单选 */
    selectedSampleTemp.value = null;
    radio.value = '';
  }
}

/** 查询列表 */
const getList = async () => {
    try {
        const payload = {
            ...queryParams
        };

        const { list: dataList, total: totalValue } = await apis.getSampleTemplateList(payload);

        list.value = dataList.map((item, index) => {
          if (selectedSampleTemp.value && selectedSampleTemp.value.id === item.id) {
            radio.value = index;
          }

          const { global } = item;
          const gbInfo = getGlobalMap(global);

          return {
            ...item,
            globalName: gbInfo.label,
            globalTag: gbInfo.tagType
          }
        });

        total.value = totalValue;

        if (props.multiple) {
            nextTick(() => {
                const choosedIdList = (props?.choosedSampleTemp || []).map(i => i.id);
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
  if (!selectedSampleTemp.value) {
    message.warning(`请选择一个`);
    return;
  }

  return selectedSampleTemp.value;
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
    selectedSampleTemp.value = null;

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
    getList();
})
</script>
<script lang="ts">
export default { name: 'ChooseDataSampleTemplateList' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>