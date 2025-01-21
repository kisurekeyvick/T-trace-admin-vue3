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
      <el-form-item label="仪器名称" prop="apparatusName">
        <el-input
          v-model="queryParams.apparatusName"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="是否在线" prop="isOnline">
        <el-select v-model="queryParams.isOnline" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in onlineOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="仪器型号" prop="type">
        <el-select v-model="queryParams.source" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in typeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="仪器状态" prop="status">
        <el-select v-model="queryParams.status" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in statusOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="有效日期" prop="updateTime">
        <el-date-picker
          v-model="queryParams.updateTime"
          type="datetimerange"
          class="!w-350px"
          start-placeholder="校准有效开始时间"
          end-placeholder="校准有效结束时间"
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
        <el-button @click="handleAdd">
          <Icon class="mr-5px" icon="ep:plus" />
          新增校准仪
        </el-button>
        <el-button @click="toggleShowImportDialog(true)">
          <Icon class="mr-5px" icon="ep:upload" />
          导入校准仪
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
      <el-table-column align="left" fixed width="150" label="仪器名称" prop="apparatusName" />
      <el-table-column align="left" label="仪器型号" prop="apparatusTypeFormat" />
      <el-table-column align="left" label="型号" prop="apparatusModel" />
      <el-table-column align="left" label="仪器管理号" prop="manageCode" />
      <el-table-column align="left" label="仪器硬件编号" prop="manageCode" />
      <el-table-column align="left" label="状态" prop="apparatusStatusFormat" />
      <el-table-column align="left" width="180" label="校准有效日期" prop="updateTimeFormat" />
      <el-table-column align="left" width="180" label="校准日期" prop="updateTimeFormat" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
            修改
          </el-button>
          <el-button link type="primary" size="danger" @click="handleDelete(scope.row)">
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

    <template v-if="apparatusFormProps.show">
        <ApparatusFormDialog 
          :record="apparatusFormProps.record"
          :title="apparatusFormProps.title"
          :typeOptions="typeOptions"
          :instrumentTypeOptions="instrumentTypeOptions"
          :projectOptions="projectOptions"
          @close="handleCancelApparatusForm"
          @complete="handleCompleteApparatusForm"
        />
    </template>

    <template v-if="importProps.show">
      <ApparatusImportDialog 
        @close="toggleShowImportDialog(false)"
        @complete="handleCompleteImport"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/metric/entity/index';
import * as configApis from '@/api/apparatus/config/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import dayjs from 'dayjs';
import ApparatusFormDialog from '@/views/Apparatus/CalibratorListManage/components/ApparatusFormDialog/index.vue';
import ApparatusImportDialog from '@/views/Apparatus/ConfigListManage/components/ApparatusImportDialog/index.vue';
import { cloneDeep, pick, omit } from 'lodash-es';
import type { IListItem, IOptions } from './config';
import { getApparatusTypeList, getOnlineList, getApparatusStatusList,
  getProjectOptionsList
} from './config';

const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  isOnline: '',
  type: '',
  status: '',
  updateTime: undefined
})
const typeOptions = ref<IOptions>(getApparatusTypeList());
const onlineOptions = ref<IOptions>(getOnlineList());
const statusOptions = ref<IOptions>(getApparatusStatusList());
const projectOptions = ref<IOptions>(getProjectOptionsList());
const instrumentTypeOptions = ref<IOptions>([]);
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 仪器表单弹窗 */
const apparatusFormProps = ref<{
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

/** 仪器文件上传 */
const importProps = ref<{
  show: boolean
}>({ show: false });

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
    const data: IListItem[] = await apis.getEntityList(payload);
    list.value = data.map(item => ({
      ...item,
      isOnlineFormat: item.isOnline ? '是' : '否'
    }));
    total.value = data.length;
  } finally {
    loading.value = false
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

/**
 * @function
 * @desc 添加仪器
 */
const handleAdd = () => {
  apparatusFormProps.value = {
    show: true,
    record: null,
    title: '新增校准仪',
    action: 'add'
  };
}

/**
 * @function
 * @desc 编辑仪器
 */
const handleEdit = (record) => {
  apparatusFormProps.value = {
    show: true,
    record: cloneDeep(record),
    title: '编辑校准仪',
    action: 'edit'
  };
}

/**
 * @function
 * @desc 取消表单编辑
 */
const handleCancelApparatusForm = () => {
  apparatusFormProps.value.show = false;
}

/**
 * @function
 * @desc 完成仪器表单编辑
 */
const handleCompleteApparatusForm = () => {
  handleCancelApparatusForm();
  getList();
}

/**
 * @function
 * @desc 导入仪器
 */
const toggleShowImportDialog = (bool: boolean) => {
  importProps.value.show = bool;
}

/**
 * @function
 * @desc 完成导入
 */
const handleCompleteImport = () => {
  toggleShowImportDialog(false);
  getList();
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

  return new Promise((resolve, reject) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
    ]).then(res => {
      const [detectionRes,] = res;
      instrumentTypeOptions.value = detectionRes.list;

      resolve('');
    });
  });
}

/**
 * @function
 * @desc 删除
 */
 const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.companyName}" ?`, '提示');
    
    configApis.deleteApparatus(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  loadDictData().then(() => {
    getList()
  })
})
</script>