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
        <el-form-item label="因子名称" prop="name">
          <el-input
            v-model="queryParams.name"
            class="!w-240px"
            clearable
            placeholder="请输入"
          />
        </el-form-item>
        <!-- <el-form-item label="分类:" prop="sampleTypeId">
          <el-tree-select
            v-model="queryParams.sampleTypeId"
            :data="sampleTypeOptions"
            check-strictly
            clearable
            filterable
            :render-after-expand="false"
            style="width: 240px"
          />
        </el-form-item> -->
        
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
        <span>当前选择的因子：</span>

        <template v-if="multiple">
          <!-- 多选 -->
          <template v-if="multipleSelection.length > 0">
            <template v-for="(selectedItem, index) in multipleSelection" :key="selectedItem.id">
              <el-tag 
                type="success" 
                class="table-head_tagItem"
                closable
                @close="handleClearSelectdFactor(index)"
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
              @close="handleClearSelectdFactor(-1)"
            >{{ selectedFactor?.name }}</el-tag>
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
          ref="multipleTableRef"
          @selection-change="handleSelectionChange"
          row-key="id"
        >
          <el-table-column align="left" type="selection" width="55" />
          <el-table-column align="left" fixed width="150" label="因子名称" prop="name" />
          <!-- <el-table-column align="left" label="分类" prop="sampleTypeFormat" /> -->
          <!-- <el-table-column align="left" label="关联介质" prop="mediumsFormat" />
          <el-table-column align="left" min-width="220" label="关联采样仪类型" prop="instrumentMiddleCategoriesList">
            <template #default="scope">
              <template v-for="(item, index) in scope.row.instrumentMiddleCategoriesList" :key="index">
                <el-tag class="elTag" type="primary">{{ item.label }}</el-tag>
              </template>
              <template v-if="columnDataIsEmpty(scope.row.instrumentMiddleCategoriesList)">
                <span>无</span>
              </template>
            </template>
          </el-table-column> -->
          <el-table-column align="left" width="100" label="是否化合物" prop="compoundFormat" />
          <el-table-column align="left" width="100" label="是否有资质" prop="qualificationFormat" />
          <!-- <el-table-column align="left" width="220" label="关联化合物" prop="compoundDetectionFactors">
            <template #default="scope">
              <template v-for="(item, index) in scope.row.compoundDetectionFactors" :key="index">
                <el-tag class="elTag" type="primary">{{ item.name }}</el-tag>
              </template>
              <template v-if="columnDataIsEmpty(scope.row.compoundDetectionFactors)">
                <span>无</span>
              </template>
            </template>
          </el-table-column> -->
          <!-- <el-table-column align="left" width="120" label="采样时长(分钟)" prop="duration" /> -->
          <el-table-column align="left" min-width="300" label="备注" prop="remark" />
          <el-table-column align="left" width="150" label="创建时间" prop="createTimeFormat" />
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
          <el-table-column align="left" fixed width="150" label="因子名称" prop="name" />
          <!-- <el-table-column align="left" label="分类" prop="sampleTypeFormat" /> -->
          <!-- <el-table-column align="left" label="关联介质" prop="mediumsFormat" />
          <el-table-column align="left" min-width="220" label="关联采样仪类型" prop="instrumentMiddleCategoriesList">
            <template #default="scope">
              <template v-for="(item, index) in scope.row.instrumentMiddleCategoriesList" :key="index">
                <el-tag class="elTag" type="primary">{{ item.label }}</el-tag>
              </template>
              <template v-if="columnDataIsEmpty(scope.row.instrumentMiddleCategoriesList)">
                <span>无</span>
              </template>
            </template>
          </el-table-column> -->
          <el-table-column align="left" width="100" label="是否化合物" prop="compoundFormat" />
          <el-table-column align="left" width="100" label="是否有资质" prop="qualificationFormat" />
          <!-- <el-table-column align="left" width="220" label="关联化合物" prop="compoundDetectionFactors">
            <template #default="scope">
              <template v-for="(item, index) in scope.row.compoundDetectionFactors" :key="index">
                <el-tag class="elTag" type="primary">{{ item.name }}</el-tag>
              </template>
              <template v-if="columnDataIsEmpty(scope.row.compoundDetectionFactors)">
                <span>无</span>
              </template>
            </template>
          </el-table-column>
          <el-table-column align="left" width="120" label="采样时长(分钟)" prop="duration" /> -->
          <el-table-column align="left" min-width="300" label="备注" prop="remark" />
          <el-table-column align="left" width="150" label="创建时间" prop="createTimeFormat" />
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
import * as apis from '@/api/data/detectionFactor/index';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import dayjs from 'dayjs';
import { cloneDeep, omit } from 'lodash-es';
import { ElTable } from 'element-plus';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import { qualificationFormat } from '../../config';
import type { IListItem } from '../../config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  choosedFactor: any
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
  sampleTypeId: '',
  createTime: undefined,
})
const queryFormRef = ref() // 搜索的表单

/** 选项 */
const instrumentTypeOptions = ref<any[]>([])
const mediumOptions = ref<any[]>([])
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

/**
 * @function
 * @desc column数据是否为空
 * @param data 
 */
const columnDataIsEmpty = (data: any) => {
  if (!data || Array.isArray(data) && data.length === 0) {
    return true
  } else {
    return false;
  }
}

/** 查询列表 */
const getList = () => {
  loading.value = true;

  return new Promise(async (resolve) => {
    try {
      const otherPayload = {};
      const { createTime } = queryParams;
      if (Array.isArray(createTime) && createTime.length > 0) {
        const [start, end] = createTime;
        Object.assign(otherPayload, {
          startTime: dayjs(start).format('YYYY-MM-DD HH:mm:ss'),
          endTime: dayjs(end).format('YYYY-MM-DD HH:mm:ss'),
        });
      }
      const payload = {
        ...omit(queryParams, ['createTime']),
        ...otherPayload
      };
      const { list: dataList, total: totalValue } = await apis.getDetectionFactorList(payload);
      list.value = dataList.map((item, index) => {
        if (!props.multiple && selectedFactor.value && selectedFactor.value.id === item.id) {
          radio.value = index;
        }

        const { 
        // instrumentMiddleCategories, mediums, sampleTypeId
          compound, qualification
        } = item;
        // const instrumentMiddleCategoriesIdList = instrumentMiddleCategories.split(',');
        // const instrumentMiddleCategoriesList = instrumentTypeOptions.value.filter(i => instrumentMiddleCategoriesIdList.includes(i.value));
        // const mediumsTarget = mediumOptions.value.find(i => i.value === mediums);
        // const sampleTypeTarget = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);

        return {
          ...item,
          // sampleTypeFormat: sampleTypeTarget?.label || sampleTypeId,
          compoundFormat: Number(compound) === 1 ? '是' : '否',
          qualificationFormat: qualificationFormat(Number(qualification)),
          // instrumentMiddleCategoriesList,
          createTimeFormat: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm') : '-',
          // mediumsFormat: mediumsTarget ? mediumsTarget.label : mediums
        }
      });

      total.value = totalValue;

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

      resolve('');
    } finally {
      loading.value = false
    }
  })
  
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
 * @desc 删除选择的因子
 */
const handleClearSelectdFactor = (index: number) => {
  if (props.multiple) {
    /** 多选 */
    multipleSelection.value.splice(index, 1);
  } else {
    /** 单选 */
    selectedFactor.value = null;
    radio.value = '';
  }
}

watch(() => props.choosedFactor, (choosedFactor) => {
  if (choosedFactor && !props.multiple) {
    /** 单选 */
    selectedFactor.value = choosedFactor;
  } else if (Array.isArray(choosedFactor) && props.multiple) {
    /** 多选 */
    multipleSelection.value = choosedFactor;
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
  if (!selectedFactor.value) {
    message.warning(`请选择一个检测因子`);
    return;
  }

  emit('complete', cloneDeep(selectedFactor.value));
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

/** 初始化 **/
onMounted(() => {
  loadDictData().then(() => {
    getList();
  });
})
</script>
<script lang="ts">
export default { name: 'DetectionFactorChoose' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>