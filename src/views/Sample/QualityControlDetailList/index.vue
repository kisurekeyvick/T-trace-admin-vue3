<template>
  <el-tabs v-model="activeTab" type="card">
    <el-tab-pane label="质控配置" name="baseDetail">
      <!-- 列表 -->
      <ContentWrap>
        <el-divider content-position="left">采样信息</el-divider>

        <el-form
          ref="queryFormSampleRef"
          :inline="true"
          :model="querySampleParams"
          class="queryFormSampleRef"
          label-width="100px"
        >
          <el-form-item label="测点名称" prop="detectionName">
            <el-input
              v-model="querySampleParams.detectionName"
              class="!w-240px"
              clearable
              placeholder="请输入测点名称"
            />
          </el-form-item>
          <el-form-item label="样品种类" prop="sampleTypeId">
            <el-tree-select
              v-model="querySampleParams.sampleTypeId"
              :data="sampleTypeOptions"
              check-strictly
              filterable
              clearable
              :render-after-expand="false"
              style="width: 240px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQuerySample">
              <Icon class="mr-5px" icon="ep:search" />
              搜索
            </el-button>
            <el-button @click="resetQuerySample">
              <Icon class="mr-5px" icon="ep:refresh" />
              重置
            </el-button>
          </el-form-item>
        </el-form>

        <div 
          class="addSampleToQualityOptions"
          :class="[
            multipleSampleSelection.length > 0 ? 'show' : 'hide'
          ]"
        >
          <el-form
            ref="batchAddFormRef"
            :inline="true"
            :model="batchAddFormData"
            :rules="batchAddFormRule"
            class="queryFormSampleRef"
            label-width="100px"
          >
            <el-form-item 
              label="质控类型:" 
              prop="qualityControlSampleTypeId"
            >
              <el-radio-group v-model="batchAddFormData.qualityControlSampleTypeId">
                <template v-for="dict in aualityTypeOptions" :key="dict.value">
                  <el-radio-button :label="dict.label" :value="dict.value" />
                </template>
              </el-radio-group>
            </el-form-item>
            <el-form-item>
              <el-button 
                type="primary"
                plain 
                @click="batchAddQuality"
                :disabled="multipleSampleSelection.length === 0"
              >
                <Icon class="mr-5px" icon="ep:plus" />
                批量添加质控
              </el-button>
            </el-form-item>
          </el-form>
        </div>

        <template v-if="multipleSampleSelection.length === 0">
          <div class="messageAlert">
            <el-alert title="您可以勾选列表项，进行批量添加质控" type="warning" :closable="false" />
          </div>
        </template>

        <el-table 
          v-loading="loading"
          :data="list"
          :width="1400"
          stripe
          @selection-change="handleSampleSelectionChange"
          ref="multipleSampleTableRef"
          max-height="350"
        >
          <el-table-column align="left" type="selection" width="55" />
          <el-table-column align="left" fixed min-width="180" show-overflow-tooltip label="样品编号" prop="detectionSampleCode" />
          <el-table-column align="left" min-width="200" show-overflow-tooltip label="测点名称" prop="detectionName" />
          <el-table-column align="left" min-width="150" label="采样频次" prop="frequencyFormat" />
          <!-- <el-table-column align="left" min-width="150" label="属性" prop="attribute" /> -->
          <el-table-column align="left" min-width="150" label="周期" prop="cycleFormat" />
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
          <el-table-column 
            v-if="actionRef === 'edit'"
            fixed="right" 
            label="操作" 
            align="center" 
            prop="type"
            width="100"
          >
            <template #default="scope">
              <el-button link type="primary" size="small" @click="handleQualityFormAction('add', scope.row)">
                添加质控
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <Pagination
          v-model:limit="querySampleParams.pageSize"
          v-model:page="querySampleParams.pageNo"
          :total="total"
          @pagination="getSampleList"
        />

        <!-- <template v-if="sampleDetailFormProps.show">
          <MeasurePointFormDialog 
            :title="sampleDetailFormProps.title"
            :entrust="sampleDetailFormProps.entrust"
            :record="sampleDetailFormProps.record"
            :action="sampleDetailFormProps.action"
            :sampleTypeOptions="sampleTypeOptions"
            :pointLocationOptions="pointLocationOptions"
            :detectionFactorOptions="detectionFactorOptions"
            @close="handleSampleDetailFormAction('close')"
            @complete="handleCompleteSampleDetailForm"
          />
        </template> -->
      </ContentWrap>

      <ContentWrap>
        <el-divider content-position="left">质控信息</el-divider>

        <el-form
          ref="queryFormQualityRef"
          :inline="true"
          :model="queryQualityParams"
          class="queryFormQualityRef"
          label-width="100px"
        >
          <el-form-item label="测点名称" prop="detectionName">
            <el-input
              v-model="queryQualityParams.detectionName"
              class="!w-240px"
              clearable
              placeholder="请输入测点名称"
            />
          </el-form-item>
          <el-form-item label="质控样类型" prop="qualityControlSampleTypeId">
            <el-select v-model="queryQualityParams.qualityControlSampleTypeId" clearable class="!w-240px" placeholder="请选择">
              <el-option
                v-for="dict in aualityTypeOptions"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQueryQuality">
              <Icon class="mr-5px" icon="ep:search" />
              搜索
            </el-button>
            <el-button @click="resetQueryQuality">
              <Icon class="mr-5px" icon="ep:refresh" />
              重置
            </el-button>
            <el-button 
              type="danger" 
              @click="batchDeleteQuality"
              :disabled="multipleQualitySelection.length === 0"
            >
              <Icon class="mr-5px" icon="ep:delete" />
              批量删除
            </el-button>
          </el-form-item>
        </el-form>

        <div class="messageAlert">
          <el-alert title="您可以勾选列表项，进行批量删除质控" type="warning" :closable="false" />
        </div>

        <el-table 
          v-loading="qualityLoading"
          :data="qualityList"
          :width="1400"
          stripe
          @selection-change="handleQualitySelectionChange"
          ref="multipleQualityTableRef"
        >
          <el-table-column align="left" type="selection" width="55" />
          <el-table-column align="left" fixed min-width="180" label="质控样编号" prop="detectionSampleCode" />
          <el-table-column align="left" fixed min-width="180" label="样品编号" prop="originSampleCode" />
          <el-table-column align="left" min-width="200" label="测点名称" show-overflow-tooltip prop="detectionName" />
          <el-table-column align="left" min-width="150" label="频次" prop="frequencyFormat" />
          <el-table-column align="left" min-width="150" label="周期" prop="cycleFormat" />
          <el-table-column align="left" min-width="150" label="质控样类型" prop="qualityControlSampleTypeId">
            <template #default="scope">
              <dict-tag :type="DICT_TYPE.Auality_Control_Sample_Type" :value="scope.row.qualityControlSampleTypeId" />
            </template>
          </el-table-column>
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
          <el-table-column 
            fixed="right" 
            label="操作" 
            align="center" 
            prop="type"
            width="120"
            v-if="actionRef === 'edit'"
          >
            <template #default="scope">
              <el-button link type="primary" size="small" @click="handleQualityFormAction('edit', scope.row)">
                编辑
              </el-button>
              <el-button link type="danger" size="small" @click="handleDeleteQuality(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <Pagination
          v-model:limit="queryQualityParams.pageSize"
          v-model:page="queryQualityParams.pageNo"
          :total="qualityTotal"
          @pagination="loadQualityList"
        />

        <template v-if="qualityFormProps.show">
          <QualityFormDialog 
            :title="qualityFormProps.title"
            :record="qualityFormProps.record"
            :action="qualityFormProps.action"
            :aualityTypeOptions="aualityTypeOptions"
            @close="handleQualityFormAction('close')"
            @complete="handleCompleteQualityForm"
          />
        </template>
      </ContentWrap>
    </el-tab-pane>
    <el-tab-pane label="委托单详情" name="entrustPreview">
      <EntrustPreview
        action="view"
        :entrustID="entrustID"
      />
    </el-tab-pane>
  </el-tabs>

  <div class="footer">
    <el-button class="big-btn" @click="handleBack">
      返回
    </el-button>
  </div>
</template>
<script lang="ts" setup>
import * as apis from '@/api/entrust/entrustSample/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import * as QualityListApis from '@/api/qualityControl/qualityControlList/index';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
// import MeasurePointFormDialog from '@/views/Entrust/EntrustFormPage/components/MeasurePointFormDialog/index.vue';
import QualityFormDialog from '@/views/Sample/QualityControlDetailList/components/QualityFormDialog/index.vue';
import EntrustPreview from '@/views/Entrust/EntrustFormPage/components/EntrustPreview/index.vue';
import { useRouter } from 'vue-router';
import { ElTable } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import { loadEntrustDetailV2 } from '@/views/Entrust/EntrustFormPage/config';
import { getPointLocation, getDetectionFactor } from './config';
import type { IOptions, IListItem } from './config';
import { pick } from 'min-dash';

const message = useMessage();
const router = useRouter();

const actionRef = ref<'view' | 'edit'>('view');

/** 当前的Tab */
const activeTab = ref('baseDetail');

/** 采样信息 */
const queryFormSampleRef = ref<FormInstance>();
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const querySampleParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  entrustContractId: '',
  detectionName: '',
  sampleTypeId: '',
});

/** 质控 */
const queryFormQualityRef = ref<FormInstance>();
const qualityLoading = ref(true) // 列表的加载中
const qualityTotal = ref(0) // 列表的总页数
const qualityList = ref<IListItem[]>([]) // 列表的数据
const queryQualityParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  entrustContractId: '',
  detectionName: '',
  qualityControlSampleTypeId: '',
});

/** 【表单】批量添加质控 */
const batchAddFormRef = ref<FormInstance>();
const batchAddFormData = reactive({
  qualityControlSampleTypeId: '',
});
const batchAddFormRule= reactive<FormRules<any>>({
  qualityControlSampleTypeId: [{  required: true, message: '请选择质控类型', trigger: 'blur' }],
});

/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);
const flatSampleTypeOptions = ref<IOptions>([]);
/** 采样点位 */
const pointLocationOptions = ref<any[]>([]);
/** 检测因子选项 */
const detectionFactorOptions = ref<IOptions>([]);
/** 质控类型 */
const aualityTypeOptions = ref<IOptions>([]);

/** 委托单信息 */
const entrustID = ref<string>('');
// const entrustDetail = ref<any>(null);
// /** 客户信息 */
// const customerDetail = ref<any>(null);
// /** 合同信息 */
// const contractDetail = ref<any>(null);
// /** 报价单信息 */
// const quotePriceDetail = ref<any>(null);

/**
 * @function
 * @desc 样品table多选选择
 */
const multipleSampleSelection = ref<any[]>([]);
const multipleSampleTableRef = ref<InstanceType<typeof ElTable>>();
const handleSampleSelectionChange = (val: any[]) => {
  multipleSampleSelection.value = val;
}

/**
 * @function
 * @desc 质控table多选选择
 */
const multipleQualitySelection = ref<any[]>([]);
const multipleQualityTableRef = ref<InstanceType<typeof ElTable>>();
const handleQualitySelectionChange = (val: any[]) => {
  multipleQualitySelection.value = val;
}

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

/** 质控信息详情弹窗 */
const qualityFormProps = ref<{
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
 * @desc 获取委托详情信息
 */
const getEntrustDetail = async () => {
  const { 
    // entrustDetail: entrustDetailValue, 
    customerDetail: customerDetailValue,
    // contractDetail: contractDetailValue,
    quotePriceDetail: quotePriceDetailValue
  } = await loadEntrustDetailV2(querySampleParams.entrustContractId);

  // entrustDetail.value = entrustDetailValue;
  // customerDetail.value = customerDetailValue;
  // contractDetail.value = contractDetailValue;
  // quotePriceDetail.value = quotePriceDetailValue;
  detectionFactorOptions.value = getDetectionFactor(quotePriceDetailValue);
  pointLocationOptions.value = getPointLocation(customerDetailValue);
}

/**
 * @function
 * @desc 更新查询参数
 */
const updateQueryParams = () => {
  const { query } = router.currentRoute.value;
  const { id, action } = query;
  querySampleParams.entrustContractId = id;
  queryQualityParams.entrustContractId = id;
  actionRef.value = action as any;
  entrustID.value = id as string;
}

/**
 * @function
 * @desc 加载质控
 */
const loadQualityList = async () => {
  qualityLoading.value = true;

  try {
    const payload = {
      ...queryQualityParams
    };

    const { list: dataList, total: totalValue } = await QualityListApis.getQualityControlList(payload);
    qualityList.value = dataList.map(item => {
      const { frequency, cycle, sampleTypeId, products } = item;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);
      const detectionFactorList = (products || []).map(i => i.detectionFactors[0]['detectionName']);

      return {
        ...item,
        sampleTypeFormat: target?.label || sampleTypeId,
        cycleFormat: `第${cycle}周期`,
        frequencyFormat: `第${frequency}频次`,
        detectionFactorList
      };
    });

    qualityTotal.value = totalValue;
  } finally {
    qualityLoading.value = false;
  }
}

/** 搜索按钮操作 */
const handleQueryQuality = () => {
  loadQualityList();
}

/** 重置按钮操作 */
const resetQueryQuality = () => {
  queryFormQualityRef?.value?.resetFields();
  updateQueryParams();
  handleQueryQuality();
}

/**
 * @function
 * @desc 批量添加质控
 */
const batchAddQuality = () => {
  batchAddFormRef?.value?.validateField().then( async (res) => {
    if (res) {
      const sampleTypeIdList = multipleSampleSelection.value.map(i => i.sampleTypeId) 
      const uniqueList = [...new Set(sampleTypeIdList)];
      if (uniqueList.length > 1) {
        message.warning('只能批量添加同一种样品类别！');
        return;
      }

      await message.confirm(`是否确认批量添加?`, '提示');

      const data =  multipleSampleSelection.value.map(item => {
        return {
          ...pick(item, [
            'cycle', 'frequency', 'detectionName', 'detectionSampleCode',
            'sampleTypeId', 'detectionFactorIds',
          ]),
          ...batchAddFormData,
          entrustContractId: item.entrustContractId,
          attribute: '',
        }
      });

      QualityListApis.batchCreateQualityControl(data).then((res) => {
        if (res) {
          multipleSampleSelection.value = [];
          multipleSampleTableRef.value?.clearSelection();
          message.success('批量添加成功');
          batchAddFormRef.value?.resetFields();

          /** 加载质控 */
          loadQualityList();
        }
      });
    }
  });
}

/** 
 * @function
 * @desc 采样查询列表
 */
const getSampleList = async () => {
  loading.value = true;

  try {
    const payload = {
      ...querySampleParams,
      qualityControl: false
    };

    const { list: dataList, total: totalValue } = await apis.getEntrustSampleDetailList(payload);
    list.value = dataList.map(item => {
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

    total.value = totalValue;
  } finally {
    loading.value = false;
  }
}

/**
 * @function
 * @desc 采样搜索按钮操作
 */
const handleQuerySample = () => {
  getSampleList();
}

/**
 * @function
 * @desc 采样重置按钮操作
 */
const resetQuerySample = () => {
  queryFormSampleRef?.value?.resetFields();
  handleQuerySample();
}

/**
 * @function
 * @desc 返回上一页
 */
const handleBack = () => {
  router.push(`/sample/plan/qualityControl`);
}

/**
 * @function
 * @desc 针对质控信息做操作
 */
const handleQualityFormAction = (action: 'add' | 'edit' | 'close', record?: any) => {
  if (action === 'add') {
    /** 清空选择的客户 */
    qualityFormProps.value = {
      record,
      show: true,
      title: '新增质控信息',
      action: 'add'
    };
  } else if (action === 'edit') {
    qualityFormProps.value = {
      record: {
        ...record,
        qualityId: record.id
      },
      show: true,
      title: '编辑质控信息',
      action: 'edit'
    };
  } else if (action === 'close') {
    /** 关闭弹窗 */
    qualityFormProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成质控弹窗
 */
const handleCompleteQualityForm = () => {
  handleQualityFormAction('close');
  loadQualityList();
}

/**
 * @function
 * @desc 删除质控
 */
const handleDeleteQuality = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除当前质控?`, '提示');
    
    QualityListApis.deletQualityControl(record.id).then(() => {
      message.success('删除成功');
      loadQualityList();
    });
  } catch {}
}

/**
 * @function
 * @desc 批量删除
 */
const batchDeleteQuality = async () => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认批量删除质控？`, '提示');
    const idList = multipleQualitySelection.value.map(i => i.id);
    QualityListApis.batchDeleteQualityControl(idList).then(() => {
      message.success('删除成功');
      handleQueryQuality();
    });
  } catch {}
}

/**
 * @function
 * @desc 加载词典数据
 */
const loadDictData = () => {
  aualityTypeOptions.value = getStrDictOptions(DICT_TYPE.Auality_Control_Sample_Type).map(i => ({
    ...i,
    value: Number(i.value)
  }));

  return new Promise((resolve) => {
    Promise.all([
      SampleTypeApis.getSampleTypeList({ pageNo: 1, pageSize: -1 }),
    ]).then(res => {
      const [sampleTypeRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      flatSampleTypeOptions.value = flatSampleTypeTree(sampleTypeRes.list);

      resolve('');
    });
  });
}

onMounted(() => {
  updateQueryParams();
  getEntrustDetail();
  loadDictData().then(() => {
    getSampleList();
    loadQualityList();
  });
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>