<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="80px"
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

      <el-form-item 
        label="样品种类:"
        prop="queryParams.sampleTypeId"
      >
        <el-tree-select
          class="!w-240px"
          clearable
          v-model="queryParams.sampleTypeId"
          :data="sampleTypeOptions"
          check-strictly
          :render-after-expand="false"
          filterable
        />
      </el-form-item>

      <el-form-item label="受测主体:" prop="subject">
        <el-select 
          v-model="queryParams.subject" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in testMainBodyOptions"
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

  <!-- 列表 -->
  <ContentWrap>
    <el-table 
      v-loading="loading"
      :data="list"
      :width="1400"
    >
      <el-table-column align="left" min-width="150" label="项目名称" prop="projectName" />
      <el-table-column align="left" min-width="150" label="受测主体" prop="subjectName" />
      <el-table-column align="left" min-width="150" label="委托单位" prop="entrustOrganization" />
      <el-table-column align="left" min-width="150" label="委托时间" prop="entrustDateFormat" />
      <el-table-column align="left" min-width="150" label="项目性质" prop="typeFormat" />
      <!-- <el-table-column align="left" min-width="150" label="样品类别" prop="sampleTypeFormat">
          <template #default="scope">
            <el-tag>{{ scope.row.sampleTypeFormat }}</el-tag>
          </template>
        </el-table-column> -->
      <el-table-column align="left" min-width="150" label="质控要求" prop="qualityControlRequirementsFormat" />
      <el-table-column align="left" min-width="350" label="备注" prop="remark" />
      <el-table-column align="left" min-width="350" label="释放备注" prop="releaseRemark" />
      <el-table-column 
        fixed="right"
        label="操作" 
        align="center" 
        prop="type"
        width="180"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleBuild(scope.row)">
            生成采样单
          </el-button>
          <el-button link type="success" size="small" @click="handleView(scope.row)">
            委托单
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
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/sample/plan/index';
import dayjs from 'dayjs';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import { omit } from 'lodash-es';
import { getTestMainBody } from '@/views/Entrust/EntrustFormPage/config';
import { getQualityDemandOptions } from '@/views/Entrust/EntrustFormPage/components/EntrustInfoForm/config';
import type { IListItem, IOptions } from './config';
import router from '@/router';

const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  projectName: '',
  entrustOrganization: '',
  type: '',
  entrustDate: '',
  sampleTypeId: '',
  subject: '',
});
const queryFormRef = ref() // 搜索的表单

/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);
const flatSampleTypeOptions = ref<IOptions>([]);
/** 项目性质 */
const projectCharacterOptions = ref<IOptions>([]);
/** 受测主体 */
const testMainBodyOptions = ref<IOptions>(getTestMainBody())
/** 质控要求 */
const qualityDemandOptions = ref<IOptions>(getQualityDemandOptions());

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
    const { entrustDate } = queryParams;
    const payload = {
      ...omit(queryParams, ['entrustDate']),
      entrustDate: getTimeQueryStr(entrustDate),
    };
    const { list: dataList, total: totalValue } = await apis.getSamplePlanList(payload);
    list.value = dataList.map(item => {
      const { sampleTypeId, entrustContract, instruments } = item;
      const { 
        /** 质控要求 */
        qualityControlRequirements,
        /** 项目名称 */
        projectName,
        /** 受测主体 */
        subject,
        /** 委托单位 */
        entrustOrganization,
        /** 委托时间 */
        entrustDate,
        /** 项目性质 */
        type,
      } = entrustContract;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);
      const subjectTarget = testMainBodyOptions.value.find(i => i.value === subject);
      const typeTarget = projectCharacterOptions.value.find(i => Number(i.value) === Number(type));
      const qualityControlTarget = qualityDemandOptions.value.find(i => Number(i.value) === Number(qualityControlRequirements))

      return {
        ...item,
        typeFormat: typeTarget ? typeTarget.label : type,
        qualityControlRequirementsFormat: qualityControlTarget ? qualityControlTarget.label : qualityControlRequirements,
        projectName,
        entrustOrganization,
        entrustDateFormat: entrustDate ? dayjs(entrustDate).format('YYYY-MM-DD') : '',
        sampleTypeFormat: target?.label || sampleTypeId,
        subjectName: subjectTarget?.label || subject,
      };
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
 * @desc 生成委托单
 * @param record 
 */
const handleBuild = (record: any) => {
  router.push(`/sample/plan/sampleManage/detail?entrustId=${record.entrustContractId}&action=edit&samplePlanId=${record.id}`);
}

/**
 * @function
 * @desc 查看委托单
 */
const handleView = (record: any) => {
  router.push(`/entrust/entrustForm?id=${record.entrustContractId}&action=view&activeTab=entrustInfo`)
}

/**
 * @function
 * @desc 删除
 */
// const handleDelete = async (record) => {
//   try {
//     // 删除的二次确认
//     await message.confirm(`是否确认删除 "${record.companyName}" ?`, '提示');
    
//     apis.deleteSamplePlan(record.id).then(() => {
//       message.success('删除成功');
//       getList();
//     });
//   } catch {}
// }

/**
 * @function
 * @desc 加载基础词典相关信息数据
 */
const loadDictData = () => {
  const samplePayload = {
    pageNo: 1,
    pageSize: -1
  };

  const projectCharacterType = {
    dictType: 'project_character',
    pageNo: 1,
    pageSize: 50
  }

  return new Promise((resolve) => {
    Promise.all([
      SampleTypeApis.getSampleTypeList(samplePayload),
      DictDataApi.getDictDataPage(projectCharacterType),
    ]).then(res => {
      const [sampleTypeRes, projectCharacterRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      flatSampleTypeOptions.value = flatSampleTypeTree(sampleTypeRes.list);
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