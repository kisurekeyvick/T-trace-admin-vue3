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
      <el-form-item label="委托单号" prop="code">
        <el-input
          v-model="queryParams.code"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>

      <el-form-item label="项目名称" prop="projectName">
        <el-input
          v-model="queryParams.projectName"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>

      <el-form-item label="委托单位" prop="entrustOrganization">
        <el-input
          v-model="queryParams.entrustOrganization"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>

      <el-form-item label="项目性质" prop="type">
        <el-select 
          v-model="queryParams.type" 
          filterable
          clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in projectCharacterOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <template v-if="pageType !== 'QualityControl'">
        <el-form-item label="状态" prop="status">
          <el-select
            v-model="queryParams.status"
            placeholder="请选择状态"
            clearable
            class="!w-240px"
          >
            <el-option
              v-for="dict in getStrDictOptions(DICT_TYPE.Custom_Bpmn_Audit_Status)"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
      </template>
      
      <el-form-item label="委托时间" prop="entrustDate">
        <el-date-picker
          v-model="queryParams.entrustDate"
          type="daterange"
          class="!w-240px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD"
        />
      </el-form-item>

      <el-form-item label="计划完成时间" prop="planCompleteDate">
        <el-date-picker
          v-model="queryParams.planCompleteDate"
          type="daterange"
          class="!w-240px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD"
        />
      </el-form-item>
      
      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          type="daterange"
          class="!w-240px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD"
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
        <template v-if="pageType !== 'QualityControl'">
          <el-button 
            type="primary"
            plain
            @click="handleEntrustAction('add')"
          >
            <Icon class="mr-5px" icon="ep:plus" />
            新增委托
          </el-button>
        </template>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table 
      v-loading="loading"
      :data="list"
      :width="1400"
      stripe
    >
      <el-table-column align="left" fixed min-width="200" show-overflow-tooltip label="委托单号" prop="code" />
      <el-table-column align="left" fixed min-width="200" show-overflow-tooltip label="项目名称" prop="projectName" />
      <el-table-column align="left" min-width="150" label="委托单位" prop="entrustOrganization" />
      <el-table-column align="left" min-width="180" label="委托时间" prop="entrustDate" :formatter="dateFormatter" />
      <el-table-column align="left" min-width="180" label="计划完成时间" prop="planCompleteDate" :formatter="dateFormatter" />
      <el-table-column align="left" min-width="150" label="项目性质" prop="type">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.Project_Character" :value="scope.row.type" />
        </template>
      </el-table-column>
      <template v-if="pageType !== 'QualityControl'">
        <el-table-column align="left" min-width="100" label="状态" prop="status">
          <template #default="scope">
            <dict-tag :type="DICT_TYPE.Custom_Bpmn_Audit_Status" :value="scope.row.status" />
          </template>
        </el-table-column>
      </template>
      <el-table-column align="left" width="150" label="受理人" prop="businessUserName" />
      <el-table-column align="left" min-width="350" label="备注" prop="remark" />
      <el-table-column align="left" min-width="180" label="创建时间" prop="createTime" :formatter="dateFormatter" /> 
      <el-table-column align="left" width="150" label="审核员" prop="auditUserName" />
      <template v-if="pageType === 'QualityControl'">
        <!-- 质控操作 -->
        <el-table-column 
          fixed="right" 
          label="操作" 
          align="center" 
          prop="type"
          width="100"
        >
          <template #default="scope">
            <template v-if="true">
              <!-- 审核通过才能配置【质控】  v-if="[3].includes(scope.row.status)" -->
              <el-button link type="primary" size="small" @click="handleQualityControl(scope.row)">
                办理质控
              </el-button>
            </template>
          </template>
        </el-table-column>
      </template>
      <template v-else>
        <!-- 检测委托 操作 -->
        <el-table-column 
          fixed="right" 
          label="操作" 
          align="center" 
          prop="type"
          :width="operationWidthRef"
        >
          <template #default="scope">
            <el-button link type="info" size="small" @click="handleEntrustAction('view', scope.row)">
              查看
            </el-button>
            <template v-if="canCancel(scope.row)">
              <el-button link type="info" size="small" @click="handleEntrustAction('cancel', scope.row)">
                取消
              </el-button>
            </template>
            <template v-if="canEdit(scope.row)">
              <el-button link type="primary" size="small" @click="handleEntrustAction('edit', scope.row)">
                编辑
              </el-button>
            </template>
            <el-button 
              link 
              type="danger" 
              size="small" 
              @click="handleDelete(scope.row)"
              v-hasRole="['super_admin']"
            >
              删除
            </el-button>
            <template v-if="canLaunchAudit(scope.row)">
              <el-button link type="primary" size="small" @click="handleEntrustAction('audit', scope.row)">
                发起审核
              </el-button>
            </template>
            <template v-if="canReLaunchAudit(scope.row)">
              <el-button link type="primary" size="small" @click="handleEntrustAction('audit', scope.row)">
                重新发起审核
              </el-button>
            </template>
            <template v-if="canEditPlan(scope.row)">
              <el-button link type="success" size="small" @click="launchPlanAction('show', scope.row)">
                采样方案
              </el-button>
            </template>
          </template>
        </el-table-column>
      </template>
    </el-table>

    <template v-if="samplePlanProps.show">
      <EntrustSamplePlanDialog 
        :title="samplePlanProps.title"
        :record="samplePlanProps.record"
        :action="samplePlanProps.action"
        @close="launchPlanAction('close')"
        @complete="handleCompletelaunchPlan"
      />
    </template>

    <!-- 分页 -->
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/entrust/entrustList/index';
import * as ProcessInstanceApi from '@/api/bpm/processInstance';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import * as DetectionFactorApis from '@/api/data/detectionFactor/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import dayjs from 'dayjs';
import { ElMessageBox } from 'element-plus';
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime';
import { useRouter } from 'vue-router'
import { cloneDeep, omit } from 'lodash-es';
import EntrustSamplePlanDialog from '@/views/Entrust/EntrustListManage/components/EntrustSamplePlanDialog/index.vue';
import { canLaunchAudit, canEdit, canEditPlan, getFixdOperationWidth, canCancel, canReLaunchAudit } from './config';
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
const instrumentTypeOptions = ref<IOptions>([]);
const sampleTypeOptions = ref<IOptions>([]);
const detectionFactorptions = ref<IOptions>([]);
/** 项目性质 */
const projectCharacterOptions = ref<IOptions>([]);

const operationWidthRef = ref<number>(180);

/** 采样方案生成 */
const samplePlanProps = ref<{
  record: any;
  show: boolean
  action: 'add' | 'edit'
  title: string
}>({
  record: null,
  show: false,
  action: 'add',
  title: ''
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
      ...props.pageType === 'QualityControl' && {
        status: 2
      }
    };
    const { list: dataList, total: totalValue } = await apis.getEntrustList(payload);
    list.value = dataList.map(item => {
      return {
        ...item,
      }
    });

    operationWidthRef.value = getFixdOperationWidth(list.value);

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
 * @desc 委托操作
 * @param action 
 * @param record 
 */
const handleEntrustAction = async (action: 'view' | 'add' | 'edit' | 'delete' | 'audit' | 'cancel', record?: any) => {
  if (action === 'view') {
    /** 预览 */
    router.push(`/entrust/placeOrder/entrustForm?id=${record.id}&action=view&activeTab=entrustInfo`);
  } else if (action === 'add') {
    /** 新增 */
    router.push(`/entrust/placeOrder/entrustForm?action=add&activeTab=entrustInfo`);
  } else if (action === 'edit') {
    /** 编辑 */
    router.push(`/entrust/placeOrder/entrustForm?id=${record.id}&action=edit&activeTab=entrustInfo`);
  } else if (action === 'delete') {
    handleDelete(record);
  } else if (action === 'audit') {
    /** 发起审核 */
    apis.submitEntrust({ id: record.id }).then(() => {
      message.success('发起审核成功');
      handleQuery();
    })
  } else if (action === 'cancel') {
    /** 取消审核 */
    // 二次确认
    const { value } = await ElMessageBox.prompt('请输入取消原因', '取消流程', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /^[\s\S]*.*\S[\s\S]*$/, // 判断非空，且非空格
      inputErrorMessage: '取消原因不能为空'
    })
    // 发起取消
    const { processInstanceId } = record;
    await ProcessInstanceApi.cancelProcessInstanceByStartUser(processInstanceId, value);
    message.success('取消成功');
    // 刷新列表
    await getList()
  }
}

/**
 * @function
 * @desc 发起采样方案
 */
const launchPlanAction = (action: 'show' | 'close', record?: any) => {
  if (action === 'show') {
    const title = record?.samplingPlanId ? '修改采样方案' : '新增采样方案';
    const action = record?.samplingPlanId ? 'edit' : 'add';
    samplePlanProps.value = {
      show: true,
      record: cloneDeep(record),
      title,
      action
    };
  } else if (action === 'close') {
    samplePlanProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成采样方案配置
 */
const handleCompletelaunchPlan = () => {
  launchPlanAction('close');
  resetQuery();
}

/**
 * @function
 * @desc 采样配置
 */
const handleQualityControl = (record: any) => {
  const { status } = record;
  let action = 'edit';
  // if ([2, 4].includes(status)) {
  //   action = 'view';
  // }
  router.push(`/sample/plan/qualityControl/detailList?id=${record.id}&action=${action}`);
}


/**
 * @function
 * @desc 加载词典数据
 */
const loadDictData = () => {
  instrumentTypeOptions.value = getStrDictOptions(DICT_TYPE.Detection_Instrument_Type)
  projectCharacterOptions.value = getStrDictOptions(DICT_TYPE.Project_Character)

  return new Promise((resolve, reject) => {
    Promise.all([
      SampleTypeApis.getSampleTypeList({ pageNo: 1, pageSize: -1 }),
      DetectionFactorApis.getDetectionFactorList({ pageNo: 1, pageSize: -1 }),
    ]).then(res => {
      const [sampleTypeRes, detectionFactorRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      detectionFactorptions.value = detectionFactorRes.list.map(item => ({
        label: item.name,
        value: String(item.id)
      }));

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