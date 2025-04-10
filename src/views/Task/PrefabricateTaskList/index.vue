<template>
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
          placeholder="请选择样品种类"
          style="width: 240px"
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
      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          type="datetimerange"
          class="!w-350px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD HH:mm:ss"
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
        <el-button @click="addPrefabricateForm">
          <Icon class="mr-5px" icon="ep:plus" />
          新增委托
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table 
      v-loading="loading"
      :data="list"
      :width="1400"
    >
      <el-table-column align="left" fixed width="200" label="任务名称" prop="name" />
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
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="editPrefabricateForm(scope.row)">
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
      @pagination="getList"
    />

    <template v-if="prefabricateFormProps.show">
      <PrefabricateFormDialog 
        :record="prefabricateFormProps.record"
        :title="prefabricateFormProps.title"
        :action="prefabricateFormProps.action"
        :projectCharacterOptions="projectCharacterOptions"
        :testMainBodyOptions="testMainBodyOptions"
        
        :instrumentTypeOptions="instrumentTypeOptions"
        :sampleTypeOptions="sampleTypeOptions"
        :detectionFactorptions="detectionFactorptions"
        @close="handleClosePrefabricateForm"
        @complete="handleCompletePrefabricateForm"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/task/prefabricateTask/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as DetectionFactorApis from '@/api/data/detectionFactor/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import PrefabricateFormDialog from '@/views/Task/PrefabricateTaskList/components/PrefabricateFormDialog/index.vue';
import dayjs from 'dayjs';
import { useRouter } from 'vue-router'
import { cloneDeep, pick, omit } from 'lodash-es';
import { getTaskStatusList, getTestMainBody } from './config';
import type { IListItem, IOptions } from './config';
const message = useMessage();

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
const router = useRouter();
const queryFormRef = ref(); // 搜索的表单

/** 状态选项 */
const statusOptions = ref<IOptions>(getTaskStatusList());
const instrumentTypeOptions = ref<IOptions>([]);
const sampleTypeOptions = ref<IOptions>([]);
const detectionFactorptions = ref<IOptions>([]);
/** 项目性质 */
const projectCharacterOptions = ref<IOptions>([]);
/** 受测主体 */
const testMainBodyOptions = ref<IOptions>(getTestMainBody())

/** 预制任务弹窗 */
const prefabricateFormProps = ref<{
  record: any;
  show: boolean
  title: string
  action: 'add' | 'edit'
}>({
  record: null,
  show: false,
  title: '',
  action: 'add'
})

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
    list.value = dataList.map(item => {
      const { detectionFactorIds, sampleTypes, instrumentMiddleCategories } = item;
      const instrumentMiddleTarget = instrumentTypeOptions.value.find(i => i.value === instrumentMiddleCategories);
      const detectionFactorIdsTarget = detectionFactorptions.value.find(i => i.value === detectionFactorIds)
      const sampleTypesIdList = (sampleTypes || '').split(',');
      const sampleTypesFormat = sampleTypeOptions.value.filter(i => sampleTypesIdList.includes(i.value)).map(i => i.label);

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
 * @desc 配置任务
 */
const addPrefabricateForm = () => {
  prefabricateFormProps.value = {
    show: true,
    record: null,
    action: 'add',
    title: '新增任务'
  };
}

/**
 * @function
 * @desc 编辑任务
 */
const editPrefabricateForm = (record) => {
  prefabricateFormProps.value = {
    show: true,
    record: cloneDeep(record),
    action: 'edit',
    title: '编辑任务'
  };
}

/**
 * @function
 * @desc 关闭预制任务表单
 */
const handleClosePrefabricateForm = () => {
  prefabricateFormProps.value.show = false;
}

/**
 * @function
 * @desc 完成预制任务表单
 */
const handleCompletePrefabricateForm = () => {
  handleClosePrefabricateForm();
  getList();
}

/**
 * @function
 * @desc 删除
 */
 const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.name}" ?`, '提示');
    
    apis.deletTaskTemplate(record.id).then(() => {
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
  const instrumentPayload = {
    dictType: 'detection_instrument_type',
    pageNo: 1,
    pageSize: 50
  };

  const samplePayload = {
    pageNo: 1,
    pageSize: -1
  };

  const projectCharacterType = {
    dictType: 'project_character',
    pageNo: 1,
    pageSize: 50
  }

  return new Promise((resolve, reject) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
      SampleTypeApis.getSampleTypeList(samplePayload),
      DetectionFactorApis.getDetectionFactorList({ pageNo: 1, pageSize: -1 }),
      DictDataApi.getDictDataPage(projectCharacterType),
    ]).then(res => {
      const [detectionRes, sampleTypeRes, detectionFactorRes, projectCharacterRes] = res;
      instrumentTypeOptions.value = detectionRes.list;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      detectionFactorptions.value = detectionFactorRes.list.map(item => ({
        label: item.name,
        value: String(item.id)
      }));
      projectCharacterOptions.value = projectCharacterRes.list;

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
<style lang="scss" scoped>
</style>