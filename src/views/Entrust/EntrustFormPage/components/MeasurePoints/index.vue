<template>
  <div class="MeasurePoints">
    <!-- 列表 -->
    <ContentWrap>
      <template v-if="canShowAlert">
        <div class="MeasurePoints-alert">
          <el-alert 
            title="提示：" 
            type="warning" 
            :closable="false"
          >
            <div class="alertContent">
              <span>请优先完善</span>
              <span class="alert-weight">方法因子</span>
              <span>(</span>
              <span class="alert-weight">请确保每一项都有检测因子、样品类别</span>
              <span>)，再进行</span>
              <span class="alert-weight">测点配置</span>
              <span>。</span>
            </div>
          </el-alert>
        </div>
      </template>

      <div class="operation-list">
        <el-button @click="resetQuery()">
          <Icon class="mr-5px" icon="ep:refresh" />
          刷新
        </el-button>
        <template v-if="canEdit">
          <el-button type="primary" @click="handleSampleDetailFormAction('add')">
            <Icon class="mr-5px" icon="ep:plus" />
            新增
          </el-button>
        </template>
      </div>

      <el-table 
        v-loading="loading"
        :data="list"
        :width="1400"
      >
        <el-table-column align="left" fixed min-width="180" label="样品编号" prop="detectionSampleCode" />
        <el-table-column align="left" width="200" show-overflow-tooltip label="测点名称" prop="detectionName" />
        <el-table-column align="left" min-width="120" label="频次" prop="frequencyFormat" />
        <el-table-column align="left" min-width="150" label="属性" prop="attribute" />
        <el-table-column align="left" min-width="120" label="周期" prop="cycleFormat" />
        <el-table-column align="left" min-width="150" label="样品类别" prop="sampleTypeFormat">
          <template #default="scope">
            <el-tag>{{ scope.row.sampleTypeFormat }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="left" min-width="350" label="检测因子" prop="detectionFactorList">
          <template #default="scope">
            <template v-for="(detectionFactor, index) in scope.row.detectionFactorList" :key="index">
              <el-tag class="elTag">{{ detectionFactor }}</el-tag>
            </template>
          </template>
        </el-table-column>
        <el-table-column align="left" min-width="180" label="创建时间" prop="createTime" :formatter="dateFormatter" />
        <el-table-column 
          v-if="action === 'edit'"
          fixed="right" 
          label="操作" 
          align="center" 
          prop="type"
          width="120"
        >
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleSampleDetailFormAction('edit', scope.row)">
              编辑
            </el-button>
            <el-button link type="danger" size="small" @click="handleSampleDetailFormAction('delete', scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <Pagination
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNo"
        :total="total"
        @pagination="localPageChange"
      />

      <template v-if="sampleDetailFormProps.show">
        <MeasurePointFormDialog 
          :title="sampleDetailFormProps.title"
          :entrust="sampleDetailFormProps.entrust"
          :record="sampleDetailFormProps.record"
          :action="sampleDetailFormProps.action"
          :sampleTypeOptions="factorMethodInfo.sampleTypeList"
          :pointLocationOptions="pointLocationOptions"
          :detectionFactorOptions="detectionFactorOptions"
          @close="handleSampleDetailFormAction('close')"
          @complete="handleCompleteSampleDetailForm"
        />
      </template>
    </ContentWrap>
  </div>
</template>
<script lang="ts" setup>
import * as apis from '@/api/entrust/entrustSample/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import { dateFormatter } from '@/utils/formatTime';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import MeasurePointFormDialog from '@/views/Entrust/EntrustFormPage/components/MeasurePointFormDialog/index.vue';
import { useRouter } from 'vue-router';
import { cloneDeep } from 'lodash-es';
import { getPointLocation, getDetectionFactorByfactorMethod } from './config';
import type { IOptions, IListItem } from './config';


const message = useMessage();
const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
  entrustRecord: any
  customerRecord: any
  action: 'add' | 'edit' | 'view'
  factorMethodInfo: {
    sampleTypeList: IOptions
    list: any[]
  }
}>();

/** emit事件 */
const emit = defineEmits(['onLoad']);

const canEdit = computed(() => {
  const { sampleTypeList, list: factorMethodList } = props.factorMethodInfo;
  return props.action === 'edit' && sampleTypeList.length > 0 && factorMethodList.length > 0;
});

const canShowAlert = computed(() => {
  const { sampleTypeList, list: factorMethodList } = props.factorMethodInfo;
  return props.action === 'edit' && (sampleTypeList.length === 0 || factorMethodList.length === 0);
});

/** 采样信息 */
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
/** 全量数据 */
const storeList = ref<IListItem[]>([])
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
});

/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);
const flatSampleTypeOptions = ref<IOptions>([]);
/** 采样点位 */
const pointLocationOptions = ref<any[]>([]);
/** 检测因子选项 */
const detectionFactorOptions = ref<IOptions>([]);

/** 采样信息详情弹窗 */
const sampleDetailFormProps = ref<{
  record: any;
  entrust: any
  show: boolean
  title: string
  action: 'add' | 'edit'
}>({
  record: null,
  entrust: null,
  show: false,
  title: '',
  action: 'add'
});

/**
 * @function
 * @desc 更新表单所需要的信息
 */
const updateFormInfoByEntrustRecord = () => {
  const { factorMethodInfo: { list: factorMethodList }, customerRecord } = props;
  detectionFactorOptions.value = getDetectionFactorByfactorMethod(factorMethodList);
  pointLocationOptions.value = getPointLocation(cloneDeep(customerRecord));
}

watch(() => props.factorMethodInfo, () => {
  updateFormInfoByEntrustRecord();
});

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  try {
    const payload = {
      pageNo: 1,
      pageSize: -1,
      entrustContractId: props.entrustRecord.id,
      qualityControl: false
    };
    
    const { list: dataList, total: totalValue } = await apis.getEntrustSampleDetailList(payload);

    storeList.value = dataList.map(item => {
      const { frequency, cycle, sampleTypeId, products } = item;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);
      const detectionFactorList = (products || []).map(i => i.detectionFactors[0]['detectionName']);

      return {
        ...item,
        sampleTypeFormat: target?.label || sampleTypeId,
        cycleFormat: `第${cycle}周期`,
        frequencyFormat: `第${frequency}频次`,
        detectionFactorList
      }
    });

    /** 展示当前页面 */
    list.value = storeList.value.slice(0, queryParams.pageSize);

    total.value = totalValue;

    /** 获取完成，向外部推送数据 */
    emit('onLoad', {
      list: cloneDeep(storeList.value)
    });
  } finally {
    loading.value = false;
  }
}

/**
 * @function
 * @desc 本地分页
 */
const localPageChange = (pageInfo: { page: number; limit: number }) => {
  const { page, limit } = pageInfo;
  list.value = storeList.value.slice((page - 1) * limit, page * limit);
}

/** 重置按钮操作 */
const resetQuery = () => {
  // Object.assign(queryParams, {
  //   pageNo: 1,
  //   pageSize: 10,
  // });
  getList();
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除?`, '提示');
    
    apis.deleteEntrustSampleDetail(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/**
 * @function
 * @desc 针对采样信息做操作
 */
const handleSampleDetailFormAction = (action: 'add' | 'edit' | 'close' | 'delete', record?: any) => {
  if (action === 'add') {
    /** 新增 */
    sampleDetailFormProps.value = {
      entrust: cloneDeep(props.entrustRecord),
      record: null,
      show: true,
      title: '新增采样信息',
      action: 'add'
    };
  } else if (action === 'edit') {
    /** 编辑 */
    sampleDetailFormProps.value = {
      entrust: cloneDeep(props.entrustRecord),
      record,
      show: true,
      title: '编辑采样信息',
      action: 'edit'
    };
  } else if (action === 'close') {
    /** 关闭弹窗 */
    sampleDetailFormProps.value.show = false;
  } else if (action === 'delete') {
    /** 删除 */
    handleDelete(record);
  }
}

/**
 * @function
 * @desc 完成配置采样信息
 */
const handleCompleteSampleDetailForm = () => {
  handleSampleDetailFormAction('close');
  getList();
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
      SampleTypeApis.getSampleTypeList(sampleTypePayload),
    ]).then(res => {
      const [sampleTypeRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      flatSampleTypeOptions.value = flatSampleTypeTree(sampleTypeRes.list);

      resolve('');
    });
  });
}

const onLoadList = () => {
  loadDictData().then(() => {
    getList();
  });
}

onMounted(() => {
  onLoadList();
})
</script>
<script lang="ts">
export default { name: 'MeasurePoints' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>