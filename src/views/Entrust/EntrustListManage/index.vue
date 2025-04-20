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
      <el-form-item label="项目名称" prop="projectName">
        <el-input
          v-model="queryParams.projectName"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>

      <el-form-item label="委托单位" prop="entrustOrganization">
        <el-input
          v-model="queryParams.entrustOrganization"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>

      <el-form-item label="项目性质" prop="type">
        <el-select v-model="queryParams.type" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in projectCharacterOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in statusOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="委托时间" prop="entrustDate">
        <el-date-picker
          v-model="queryParams.entrustDate"
          type="datetimerange"
          class="!w-350px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>

      <el-form-item label="计划完成时间" prop="planCompleteDate">
        <el-date-picker
          v-model="queryParams.planCompleteDate"
          type="datetimerange"
          class="!w-350px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD HH:mm:ss"
        />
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
      <el-table-column align="left" min-width="150" label="项目名称" prop="projectName" />
      <el-table-column align="left" min-width="150" label="委托单位" prop="entrustOrganization" />
      <el-table-column align="left" min-width="150" label="委托时间" prop="entrustDateFormat" />
      <el-table-column align="left" min-width="150" label="计划完成时间" prop="planCompleteDateFormat" />
      <el-table-column align="left" min-width="150" label="项目性质" prop="typeFormat" />
      <el-table-column align="left" width="100" label="状态" prop="statusFormat">
        <template #default="scope">
          <el-tag :type="scope.row.statusTag">
            {{ scope.row.statusFormat }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" width="150" label="业务员" prop="acceptedUserId" />
      <el-table-column align="left" min-width="350" label="备注" prop="remark" />
      <el-table-column align="left" min-width="150" label="创建时间" prop="createTimeFormat" /> 
      <el-table-column align="left" width="150" label="审核员" prop="sendUserId" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
      >
        <template #default="scope">
          <template v-if="[1, 3].includes(scope.row.status)">
            <el-button link type="primary" size="small" @click="editPrefabricateForm(scope.row)">
              编辑
            </el-button>
          </template>
          <template v-if="[1].includes(scope.row.status)">
            <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
              删除
            </el-button>
          </template>
          <el-dropdown>
            <span class="el-dropdown-link">
              更多
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="launchAudit(scope.row)">
                  发起审核
                </el-dropdown-item>
                <el-dropdown-item @click="launchSamplePlan(scope.row)">
                  采样方案
                </el-dropdown-item>
                <el-dropdown-item @click="handlFactorConfig(scope.row)">
                  方法因子
                </el-dropdown-item>
                <el-dropdown-item @click="handleSampleConfig(scope.row)">
                  采样信息
                </el-dropdown-item>
                <el-dropdown-item @click="handleView(scope.row)">
                  预览
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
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
      <EntrustFormDialog 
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
import * as apis from '@/api/entrust/entrustList/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as DetectionFactorApis from '@/api/data/detectionFactor/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import EntrustFormDialog from '@/views/Entrust/EntrustListManage/components/EntrustFormDialog/index.vue';
import dayjs from 'dayjs';
import { useRouter } from 'vue-router'
import { cloneDeep, omit } from 'lodash-es';
import { getTestMainBody, recordStatusMapList, getRecordStatusList } from './config';
import type { IListItem, IOptions } from './config';
const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  pageType: 'QualityControl' | ''
}>();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  status: '',
  sampleTypes: '',
  createTime: undefined
});
const router = useRouter();
const queryFormRef = ref(); // 搜索的表单

/** 状态选项 */
const statusOptions = ref<IOptions>(getRecordStatusList());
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

/**
 * @function
 * @desc format请求的查询参数
 */
const getTimeQueryStr = (source) => {
  if (Array.isArray(source) && source.length > 0) {
    const [start, end] = source;
    return `${dayjs(start).format('YYYY-MM-DD 00:00:00')},${dayjs(end).format('YYYY-MM-DD 23:59:59')}`
  } else {
    return '';
  }
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { createTime, entrustDate, planCompleteDate } = queryParams;
    const payload = {
      ...omit(queryParams, ['createTime', 'entrustDate', 'planCompleteDate']),
      createTime: getTimeQueryStr(createTime),
      entrustDate: getTimeQueryStr(entrustDate),
      planCompleteDate: getTimeQueryStr(planCompleteDate),
    };
    const { list: dataList, total: totalValue } = await apis.getEntrustList(payload);
    list.value = dataList.map(item => {
      const { entrustDate, planCompleteDate, status, createTime, type } = item;
      const statusTarget = recordStatusMapList[status];
      const typeTarget = projectCharacterOptions.value.find(i => Number(i.value) === Number(type));

      return {
        ...item,
        entrustDateFormat: entrustDate ? dayjs(entrustDate).format('YYYY-MM-DD') : '-',
        planCompleteDateFormat: planCompleteDate ? dayjs(planCompleteDate).format('YYYY-MM-DD') : '-',
        statusFormat: statusTarget ? statusTarget.label : status,
        typeFormat: typeTarget ? typeTarget.label : type,
        statusTag: statusTarget ? statusTarget.tagType : 'info',
        createTimeFormat: createTime ? dayjs(createTime).format('YYYY-MM-DD') : '-',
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
    title: '新增委托单'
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
    title: '编辑委托单'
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
 * @desc 委托单预览
 */
const handleView = (record: any) => {
  // TODO
}

/**
 * @function
 * @desc 发起审核
 */
const launchAudit = (record: any) => {

}

/**
 * @function
 * @desc 发起采样方案
 */
const launchSamplePlan = (record: any) => {

}

/**
 * @function
 * @desc 方法因子
 */
const handlFactorConfig = (record: any) => {
  
}

/**
 * @function
 * @desc 采样配置
 */
const handleSampleConfig = (record: any) => {
  const { status } = record;
  let action = 'edit';
  if ([2, 4].includes(status)) {
    action = 'view';
  }
  router.push(`/entrust/entrustSampleDetailList?id=${record.id}&action=${action}`);
}

/**
 * @function
 * @desc 删除
 */
 const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除委托单?`, '提示');
    
    apis.deletEntrust(record.id).then(() => {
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
<script lang="ts">
export default { name: 'EntrustListManage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>