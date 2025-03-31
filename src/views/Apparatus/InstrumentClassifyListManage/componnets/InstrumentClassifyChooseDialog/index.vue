<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1200"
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
        <el-form-item label="仪器分类" prop="classification">
          <el-select 
            v-model="queryParams.classification" 
            class="!w-240px" clearable placeholder="请选择">
            <el-option
              v-for="dict in classifyOptions"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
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
        <el-form-item label="仪器标签" prop="labels">
          <el-select 
            v-model="queryParams.labels" 
            multiple
            :collapse-tags="true"
            :max-collapse-tags="2"
            class="!w-300px" clearable placeholder="请选择">
            <el-option
              v-for="dict in tagsOptions"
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
        <span>当前选择的仪器类型：</span>
        <template v-if="selectedInstrumentClassify">
          <el-tag 
            type="success" 
            closable
            @close="handleCloseInstrumentClassify"
          >{{ selectedInstrumentClassify?.name }}</el-tag>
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
        <el-table-column align="left" fixed label="仪器分类" prop="classificationFormat" />
        <el-table-column align="left" fixed min-width="150" label="仪器名称" prop="name" />
        <el-table-column align="left" min-width="250" label="仪器标签" prop="labelsList">
          <template #default="scope">
            <template v-for="(labelItem, index) in scope.row.labelsList" :key="index">
              <template v-if="index > 0">
                <el-divider direction="vertical" />
              </template>
              <el-tag class="elTag">{{ labelItem }}</el-tag>
            </template>
          </template>
        </el-table-column>
      </el-table>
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
import * as apis from '@/api/apparatus/classify/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import { cloneDeep, omit, pick } from 'lodash-es';
import type { IListItem } from '@/views/Apparatus/InstrumentClassifyListManage/config';
import { getStatusOptions } from '@/views/Apparatus/InstrumentClassifyListManage/config';
import dayjs from 'dayjs';
import { ElTable } from 'element-plus';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  choosedInstruClassifyList: any
  title: string
}>();

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 弹窗是否展示 */
const dialogVisible = ref(true);

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  /** 分类 */
  classification: '',
  /** 名称 */
  name: '',
  /** 标签 */
  labels: []
});
const queryFormRef = ref();

/** 分类 */
const classifyOptions = ref<any[]>([])
/** 标签 */
const tagsOptions = ref<any[]>([])

/**
 * @function
 * @desc 单选
 */
const radio = ref('');
const selectedInstrumentClassify = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedInstrumentClassify.value = cloneDeep(row);
}

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const payload = {
      ...omit(queryParams, ['labels']),
      ...Array.isArray(queryParams.labels) && {
        labels: queryParams.labels.join(',')
      }
    };
    const { list: dataList, total: totalValue } = await apis.getClassifyList(payload);
    list.value = dataList.map((item, index) => {
      const { classification, createTime, labels } = item;
      if (selectedInstrumentClassify.value && selectedInstrumentClassify.value.id === item.id) {
        radio.value = index;
      }


      const classificationTarget = classifyOptions.value.find(i => i.value === classification);
      const labelsArr = labels.split(',');
      let labelsList: string[] = [];

      if (Array.isArray(labelsArr) && labelsArr.length > 0) {
        labelsList = labelsArr.map(label => {
          const target = tagsOptions.value.find(i => Number(i.value) === Number(label));
          return target ? target.label : null
        }).filter(i => i);
      }

      console.log('labelsList', labelsList)
      return {
        ...item,
        classificationFormat: classificationTarget ? classificationTarget.label : classification,
        createTimeFormat: createTime ? dayjs(createTime).format('YYYY-MM-DD HH:mm') : createTime,
        labelsList
      }
    });
    total.value = totalValue;
  } finally {
    loading.value = false
  }
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

const handleCloseInstrumentClassify = () => {
  selectedInstrumentClassify.value = null;
  radio.value = '';
}

watch(() => props.choosedInstruClassifyList, (choosedInstruClassifyList) => {
  if (choosedInstruClassifyList) {
    selectedInstrumentClassify.value = choosedInstruClassifyList;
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
 * @desc 仪器选择提交
 */
 const submit = () => {
  if (!selectedInstrumentClassify.value) {
    message.warning(`请选择一个仪器类型`);
    return;
  }

  emit('complete', selectedInstrumentClassify.value);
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

  const calibratorPayload = {
    dictType: 'instrument_tag',
    pageNo: 1,
    pageSize: 50
  };

  return new Promise((resolve, reject) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
      DictDataApi.getDictDataPage(calibratorPayload),
    ]).then(res => {
      const [classifyRes, tagsRes] = res;
      classifyOptions.value = classifyRes.list;
      tagsOptions.value = tagsRes.list;

      resolve('');
    });
  });
}

/** 初始化 **/
onMounted(() => {
  loadDictData().then(() => {
    getList()
  })
})
</script>
<script lang="ts">
export default { name: 'InstrumentClassifyChooseDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>