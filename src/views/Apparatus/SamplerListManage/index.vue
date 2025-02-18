<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="100px"
    >
      <el-form-item label="仪器名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="采样仪类型" prop="type">
        <el-select v-model="queryParams.type" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in instrumentTypeOptions"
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
      <el-form-item label="仪器使用状态" prop="operateStatus">
        <el-select v-model="queryParams.operateStatus" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in operateStatusOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="校准日期" prop="updateTime">
        <el-date-picker
          v-model="queryParams.updateTime"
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
        <el-button @click="handleAdd">
          <Icon class="mr-5px" icon="ep:plus" />
          新增采样仪
        </el-button>
        <el-button @click="toggleShowImportDialog(true)">
          <Icon class="mr-5px" icon="ep:upload" />
          导入采样仪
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
      <el-table-column align="left" fixed width="150" label="仪器名称" prop="name" />
      <el-table-column align="left" min-width="300" label="仪器型号" prop="modelNumber" />
      <el-table-column align="left" min-width="150" label="仪器类型" prop="middleCategoryFormat" />
      <el-table-column align="left" min-width="150" label="仪器管理号" prop="manageCode" />
      <el-table-column align="left" width="150" label="关联校准仪类型" prop="calibrationInstrumentIdsFormat" />
      <el-table-column align="left" width="150" label="仪器硬件编号" prop="deviceCode" />
      <el-table-column align="left" width="120" label="校准时间" prop="calibrationTimeFormat" />
      <el-table-column align="left" width="180" label="校准效期截止时间" prop="calibrationExpirationTimeFormat" />
      <el-table-column align="left" min-width="150" label="仪器状态" prop="status">
        <template #default="scope">
          <el-tag>{{ scope.row.statusFormat }}</el-tag>
          <el-divider direction="vertical" />
          <el-tag>{{ scope.row.operateStatusFormat }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="200" label="项目性质" prop="projectNature" />
      <el-table-column align="left" min-width="300" label="备注" prop="remark" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="200"
      >
        <template #default="scope">
          <el-button link type="success" size="small" @click="handlePrint(scope.row)">
            打印仪器编码
          </el-button>
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
            修改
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

    <template v-if="apparatusFormProps.show">
        <SamplerFormDialog 
          :record="apparatusFormProps.record"
          :title="apparatusFormProps.title"
          :statusOptions="statusOptions"
          :instrumentTypeOptions="instrumentTypeOptions"
          :calibratorTypeOptions="calibratorTypeOptions"
          :action="apparatusFormProps.action"
          @close="handleCancelApparatusForm"
          @complete="handleCompleteApparatusForm"
        />
    </template>

    <template v-if="importProps.show">
      <SamplerImportDialog 
        @close="toggleShowImportDialog(false)"
        @complete="handleCompleteImport"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/apparatus/sampler/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import dayjs from 'dayjs';
import SamplerFormDialog from '@/views/Apparatus/SamplerListManage/components/SamplerFormDialog/index.vue';
import SamplerImportDialog from '@/views/Apparatus/SamplerListManage/components/SamplerImportDialog/index.vue';
import { cloneDeep, pick, omit } from 'lodash-es';
import type { IListItem, IOptions } from './config';
import { getOperateStatusOptionsList, getStatusOptionsList } from './config';

const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  type: '',
  status: '',
  operateStatus: ''
});

/** 采样仪器类型 */
const instrumentTypeOptions = ref<any[]>([]);
/** 校准仪器类型 */
const calibratorTypeOptions = ref<IOptions>([]);
/** 仪器使用状态 */
const operateStatusOptions = ref<IOptions>(getOperateStatusOptionsList());
/** 仪器状态 */
const statusOptions = ref<IOptions>(getStatusOptionsList());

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
      ...otherPayload,
      largeCategory: 1
    };
    const { list: dataList, total: totalValue } = await apis.getSamplerList(payload);
    list.value = dataList.map(item => {
      const { status, operateStatus, middleCategory, calibrationInstrumentIds } = item;
      const operateStatusTarget = operateStatusOptions.value.find(i => i.value === operateStatus);
      const statusTarget = statusOptions.value.find(i => i.value === status);
      const middleCategoryTarget = instrumentTypeOptions.value.find(i => i.value === middleCategory);
      const calibrationTarget = calibratorTypeOptions.value.find(i => i.value === calibrationInstrumentIds);
      
      return {
        ...item,
        calibrationInstrumentIdsFormat: calibrationTarget ? calibrationTarget.label : '',
        middleCategoryFormat: middleCategoryTarget?.label || '',
        calibrationTimeFormat: item.calibrationTime ? dayjs(item.calibrationTime).format('YYYY-MM-DD HH:mm') : '-',
        calibrationExpirationTimeFormat: item.calibrationExpirationTime ? dayjs(item.calibrationExpirationTime).format('YYYY-MM-DD HH:mm') : '-',
        statusFormat: statusTarget ? statusTarget.label : '',
        operateStatusFormat: operateStatusTarget ? operateStatusTarget.label : '',
      }
    });
    total.value = totalValue;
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
    title: '新增采样仪',
    action: 'add'
  };
}

/**
 * @function
 * @desc 打印仪器编码
 * TODO
 */
const handlePrint = (record) => {
  debugger
}

/**
 * @function
 * @desc 编辑仪器
 */
const handleEdit = (record) => {
  apparatusFormProps.value = {
    show: true,
    record: cloneDeep(record),
    title: '编辑采样仪',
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
 * @desc 删除
 */
 const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.name}" ?`, '提示');
    
    apis.deleteSampler(record.id).then(() => {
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

  const calibratorPayload = {
    dictType: 'calibrator_instrument_type',
    pageNo: 1,
    pageSize: 50
  };

  return new Promise((resolve, reject) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
      DictDataApi.getDictDataPage(calibratorPayload),
    ]).then(res => {
      const [instrumentRes, calibratorRes] = res;
      instrumentTypeOptions.value = instrumentRes.list;
      calibratorTypeOptions.value = calibratorRes.list;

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