<template>
  <div class="EntrustFactorMethod">
    <ContentWrap>
      <div class="operation-list">
        <el-button @click="resetQuery()">
          <Icon class="mr-5px" icon="ep:refresh" />
          刷新
        </el-button>
        <template v-if="action === 'edit'">
          <el-button type="primary" @click="handleFormAction('add')">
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
        <el-table-column align="left" fixed width="150" show-overflow-tooltip label="检测因子" prop="detectionFactorName" />
        <el-table-column align="left" fixed min-width="150" label="样品类别" prop="sampleTypeName">
          <template #default="scope">
            <el-tag>{{ scope.row.sampleTypeName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="left" min-width="300" show-overflow-tooltip label="检测方法与依据" prop="monitoringMethodBasisName" />
        <el-table-column align="left" width="90" label="是否分析" prop="analysisFormat" />
        <el-table-column align="left" width="90" label="分包状态" prop="subcontractingStatus" />
        <el-table-column align="left" width="130" label="分包类型" prop="subcontractingType">
          <template #default="scope">
            <template v-if="scope.row.subcontractingStatus === '是'">
              <span>{{ scope.row.subcontractingType }}</span>
            </template>
            <template v-else>
              <span></span>
            </template>
          </template>
        </el-table-column>
        <el-table-column align="left" min-width="100" label="化合物" prop="chemicalCompound" />
        <el-table-column 
          v-if="action === 'edit'"
          fixed="right" 
          label="操作" 
          align="center" 
          prop="type"
          width="150"
        >
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleFormAction('edit', scope.row)">
              编辑
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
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

      <template v-if="factorMethodFormProps.show">
        <EntrustFactorFormDialog 
          :title="factorMethodFormProps.title"
          :record="factorMethodFormProps.record"
          :action="factorMethodFormProps.action"
          :entrustContractId="entrustRecord.id"
          :sampleTypeOptions="sampleTypeOptions"
          :factorMethodList="factorMethodList"
          :choosedFactorIdList="choosedFactorIdList"
          @close="handleFormAction('close')"
          @complete="handleCompleteForm"
        />
      </template>
    </ContentWrap>
  </div>
</template>
<script lang="ts" setup>
import * as apis from '@/api/entrust/entrustFactor/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import EntrustFactorFormDialog from '../EntrustFactorFormDialog/index.vue';
import { getSubcontractingTypeList } from '../EntrustFactorFormDialog/config';
import type { IListItem, IOptions } from './config';
import { store } from '@/store';
import { cloneDeep } from 'lodash-es';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  entrustRecord: any
  action: 'add' | 'edit' | 'view'
  factorMethodList: any[]
}>();

/** emit事件 */
const emit = defineEmits(['onLoad']);

// http://47.101.199.218:9298/masapi/admin-api/trace/business/get?id=32143
// http://47.101.199.218:9298/masapi/admin-api/trace/business/get?id=32143

/** 方法因子 */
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

/** 当前已经配置的样品种类 */
const configSampleTypeList = ref<IOptions>([]);

/** 选择过的方法因子id集合 */
const choosedFactorIdList = ref<Array<number>>([]);

/** 方法因子弹窗 */
const factorMethodFormProps = ref<{
  record: any;
  show: boolean
  title: string
  action: 'add' | 'edit'
}>({
  record: null,
  show: false,
  title: '',
  action: 'add'
});

/**
 * @function
 * @desc 针对方法因子做操作
 * @param action 
 * @param record 
 */
const handleFormAction = (action: 'add' | 'edit' | 'close', record?: any) => {
  if (action === 'add') {
    factorMethodFormProps.value = {
      record: null,
      show: true,
      title: '新增方法因子',
      action: 'add'
    };
  } else if (action === 'edit') {
    factorMethodFormProps.value = {
      record,
      show: true,
      title: '修改方法因子',
      action: 'edit'
    };
  } else if (action === 'close') {
    factorMethodFormProps.value.show = false;
  }
}

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  try {
    const payload = {
      pageNo: 1,
      pageSize: -1,
      entrustContractId: props.entrustRecord.id
    };
    
    const { list: dataList, total: totalValue } = await apis.getEntrustFactorList(payload);
    storeList.value = dataList.map(item => {
      const { sampleTypeId, analysis } = item;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);
      
      return {
        ...item,
        sampleTypeName: target?.label || sampleTypeId,
        analysisFormat: Number(analysis) === 1 ? '是' : '否',
      }
    });

    const configSampleTypeListValue: Array<{ label: string; value: string }> = [];
    storeList.value.forEach(item => {
      const { sampleTypeId, sampleTypeName } = item;
      const obj = {
        label: sampleTypeName,
        value: sampleTypeId
      };

      if (configSampleTypeListValue.findIndex(i => i.value === sampleTypeId) === -1) {
        configSampleTypeListValue.push(obj);
      }
    });

    /** 选择过的方法因子 */
    choosedFactorIdList.value = storeList.value.map(i => i.detectionFactorId);

    /** 展示当前页面 */
    list.value = storeList.value.slice(0, queryParams.pageSize);

    configSampleTypeList.value = configSampleTypeListValue;

    total.value = totalValue;

    /** 获取完成，向外部推送数据 */
    emit('onLoad', {
      sampleTypeList: configSampleTypeList.value,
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
 * @desc 完成表单填写
 */
const handleCompleteForm = () => {
  handleFormAction('close');
  resetQuery();
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除?`, '提示');
    
    apis.deleteEntrustFactor(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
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
export default { name: 'EntrustFactorMethod' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>