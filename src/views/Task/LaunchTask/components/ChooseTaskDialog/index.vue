<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1250"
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
        <el-form-item label="任务名称" prop="name">
          <el-input
            v-model="queryParams.name"
            class="!w-240px"
            clearable
            placeholder="请输入"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="样品种类" prop="sampleTypes">
          <el-tree-select
            v-model="queryParams.category"
            :data="sampleTypeOptions"
            :render-after-expand="false"
            filterable
            placeholder="请选择样品种类"
            class="!w-240px"
          />
          <!-- <el-select v-model="queryParams.sampleTypes" clearable class="!w-240px" placeholder="请选择">
            <el-option
              v-for="dict in sampleTypeOptions"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select> -->
        </el-form-item>
        <!-- <el-form-item label="创建时间" prop="createTime">
          <el-date-picker
            v-model="queryParams.createTime"
            type="datetimerange"
            class="!w-350px"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm:ss"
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
        <span>当前选择任务：</span>
        <template v-if="selectedTask">
          <el-tag 
            type="success" 
            class="table-head_tagItem"
            closable
            @close="handleCloseTask"
          >{{ selectedTask?.name }}</el-tag>
        </template>
        <template v-else-if="multiple && multipleSelection.length > 0">
          <template 
            v-for="(item, index) in multipleSelection" 
            :key="item.id">
            <el-tag 
              type="success" 
              class="table-head_tagItem"
              closable
              @close="handleCloseMultipleTask(index)"
            >{{ item?.name }}</el-tag>
          </template>
        </template>
        <template v-else>
          <el-tag type="info">-- 未选择 --</el-tag>
        </template>
      </div>

      <el-table 
        v-loading="loading"
        :data="list"
        :width="1400"
        ref="radioTableRef"
        row-key="id"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" fixed width="40">
          <template #default="scope">
            <el-radio 
              v-if="!multiple"
              class="radioTableControl"
              v-model="radio" 
              :label="scope.$index" 
              @change="handleRadioChange(scope.$index, scope.row)" 
            />
          </template>
        </el-table-column>
        <el-table-column align="left" fixed width="150" label="任务名称" prop="name" />
        <el-table-column align="left" label="检测因子" prop="detectionFactorIdsFormat" />
        <el-table-column align="left" min-width="150" label="关联仪器类型" prop="instrumentMiddleCategoriesFormat" />
        <el-table-column align="left" min-width="250" label="样品种类" prop="sampleTypesFormat">
          <template #default="scope">
            <div class="table-tag">
              <template v-for="(item, index) in scope.row.sampleTypesFormat" :key="index">
                <template v-if="index > 0">
                  <el-divider direction="vertical" />
                </template>
                
                <el-tag class="table-tag_item">{{ item }}</el-tag>
              </template>
            </div>
          </template>
        </el-table-column>
        <el-table-column align="left" min-width="300" label="备注" prop="remark" />
        <el-table-column align="left" min-width="150" label="创建时间" prop="createTimeFormat" /> 
      </el-table>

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
import * as apis from '@/api/task/prefabricateTask/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as DetectionFactorApis from '@/api/data/detectionFactor/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import dayjs from 'dayjs';
import { useRouter } from 'vue-router';
import { ElTable } from 'element-plus';
import { cloneDeep, pick, omit } from 'lodash-es';
import { getTaskStatusList } from './config';
import type { IListItem, IOptions } from './config';

/** 表单数据 */
const dialogVisible = ref<boolean>(true);

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  sampleTypes: '',
  createTime: undefined
});
const queryFormRef = ref();

/** 传递的参数 */
const props = defineProps<{
  choosedTask: any
  title: string
  multiple: boolean
}>();

/** emit事件 */
const emit = defineEmits(['close', 'complete']);
const message = useMessage();

/** 状态选项 */
const statusOptions = ref<IOptions>(getTaskStatusList());
const instrumentTypeOptions = ref<IOptions>([]);
const sampleTypeOptions = ref<IOptions>([]);
const detectionFactorptions = ref<IOptions>([]);

const radio = ref('');
const selectedTask = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
/**
 * @function
 * @desc 单选
 */
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedTask.value = cloneDeep(row);
}

/**
 * @desc table多选
 */
const multipleSelection = ref<any[]>([])
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
  console.log('val', val)
}

/**
 * @function
 * @desc 关闭任务
 */
const handleCloseTask = () => {
  radio.value = '';
  selectedTask.value = null;
}

/**
 * @function
 * @desc 关闭任务
 */
const handleCloseMultipleTask = (index: number) => {
  multipleSelection.value.splice(index, 1);
}

watch(() => props.choosedTask, (choosedTask) => {
  if (choosedTask) {
    selectedTask.value = choosedTask;
  }
}, { immediate: true })

/** 查询列表 */
const getList = async () => {
  loading.value = true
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
    const { list: dataList, total: totalValue } = await apis.getTaskTemplateList(payload);
    list.value = dataList.map((item, index) => {
      const { detectionFactorIds, sampleTypes, instrumentMiddleCategories } = item;
      const instrumentMiddleTarget = instrumentTypeOptions.value.find(i => i.value === instrumentMiddleCategories);
      const detectionFactorIdsTarget = detectionFactorptions.value.find(i => i.value === detectionFactorIds)
      const sampleTypesIdList = (sampleTypes || '').split(',');
      const sampleTypesFormat = sampleTypeOptions.value.filter(i => sampleTypesIdList.includes(i.value)).map(i => i.label);

      if (props.choosedTask && props.choosedTask.id === item.id) {
        radio.value = index;
      }

      return {
        ...item,
        detectionFactorIdsFormat: detectionFactorIdsTarget?.label || '',
        instrumentMiddleCategoriesFormat: instrumentMiddleTarget ? instrumentMiddleTarget.label : '',
        sampleTypesFormat: sampleTypesFormat || [],
        createTimeFormat: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm') : '-',
      }
    });
    total.value = totalValue;
  } finally {
    loading.value = false;
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  getList();
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields();
  handleQuery();
}

/**
 * @function
 * @desc 加载词典数据
 */
 const loadDictData = () => {
  const instrumentPayload = {
    dictType: 'detection_instrument_type',
    pageNo: 1,
    pageSize: 50
  };

  const samplePayload = {
    pageNo: 1,
    pageSize: -1
  };

  return new Promise((resolve, reject) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
      SampleTypeApis.getSampleTypeList(samplePayload),
      DetectionFactorApis.getDetectionFactorList({ pageNo: 1, pageSize: -1 })
    ]).then(res => {
      const [detectionRes, sampleTypeRes, detectionFactorRes] = res;
      instrumentTypeOptions.value = detectionRes.list;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      detectionFactorptions.value = detectionFactorRes.list.map(item => ({
        label: item.name,
        value: String(item.id)
      }));

      resolve('');
    });
  });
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
 * @desc 人员选择提交
 */
const submit = () => {
  if (!selectedTask.value && !props.multiple) {
    message.warning(`请选择一个任务`);
    return;
  } else if (props.multiple && multipleSelection.value.length === 0) {
    message.warning(`请选择至少一个任务`);
    return;
  }

  if (props.multiple) {
    emit('complete', multipleSelection.value);
  } else {
    emit('complete', selectedTask.value);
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
export default { name: 'ChooseTaskDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>