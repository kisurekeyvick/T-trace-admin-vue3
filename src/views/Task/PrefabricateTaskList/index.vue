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
      <el-form-item label="任务名称" prop="apparatusName">
        <el-input
          v-model="queryParams.apparatusName"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="采样地点" prop="address">
        <el-input
          v-model="queryParams.address"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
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
          配置任务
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
      <el-table-column align="left" fixed width="150" label="任务名称" prop="taskName" />
      <el-table-column align="left" label="仪器类型" prop="company" />
      <el-table-column align="left" label="样品类型" prop="address" />
      <el-table-column align="left" label="状态" prop="status" />
      <el-table-column 
        label="操作" 
        align="center" 
        prop="type"
        width="250"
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
        :instrumentTypeOptions="instrumentTypeOptions"
        :sampleTypeOptions="sampleTypeOptions"
        @close="handleClosePrefabricateForm"
        @complete="handleCompletePrefabricateForm"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/task/taskList/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import PrefabricateFormDialog from '@/views/Task/PrefabricateTaskList/components/PrefabricateFormDialog/index.vue';
import dayjs from 'dayjs';
import { useRouter } from 'vue-router'
import { cloneDeep, pick, omit } from 'lodash-es';
import { getTaskStatusList } from './config';
import type { IListItem, IOptions } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  apparatusName: '',
  project: '',
  address: '',
  company: '',
  status: '',
  updateTime: undefined
})
const router = useRouter() 
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 状态选项 */
const statusOptions = ref<IOptions>(getTaskStatusList());
const instrumentTypeOptions = ref<IOptions>([]);
const sampleTypeOptions = ref<IOptions>([]);

/** 预制任务弹窗 */
const prefabricateFormProps = ref<{
  record: any;
  show: boolean
  title: string
  actions: 'add' | 'edit'
}>({
  record: null,
  show: false,
  title: '',
  actions: 'add'
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const otherPayload = {};
    const { updateTime } = queryParams;
    if (Array.isArray(updateTime) && updateTime.length > 0) {
      const [start, end] = updateTime;
      Object.assign(otherPayload, {
        startTime: dayjs(start).format('YYYY-MM-DD HH:mm:ss'),
        endTime: dayjs(end).format('YYYY-MM-DD HH:mm:ss'),
      });
    }

    const payload = {
      ...omit(queryParams, ['updateTime']),
      ...otherPayload
    };
    const data: IListItem[] = await apis.getTaskList(payload);
    list.value = data.map(item => ({
      ...item,
      updateTimeFormat: item.updateTime ? dayjs(item.updateTime).format('YYYY-MM-DD HH:mm') : '-'
    }));
    total.value = data.length;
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
    actions: 'add',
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
    actions: 'edit',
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
    await message.confirm(`是否确认删除 "${record.companyName}" ?`, '提示');
    
    apis.deletTask(record.id).then(() => {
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
    dictType: 'sample_type',
    pageNo: 1,
    pageSize: 50
  };

  return new Promise((resolve, reject) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
      DictDataApi.getDictDataPage(samplePayload)
    ]).then(res => {
      const [detectionRes, sampleRes] = res;
      instrumentTypeOptions.value = detectionRes.list;
      sampleTypeOptions.value = sampleRes.list;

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