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
      <el-form-item label="项目编号" prop="projectNo">
        <el-input
          v-model="queryParams.projectNo"
          class="!w-240px"
          clearable
          placeholder="请输入"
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

      <el-form-item label="项目名称" prop="projectName">
        <el-input
          v-model="queryParams.projectName"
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

      <el-form-item label="采样地点" prop="entrustOrganization">
        <el-input
          v-model="queryParams.entrustOrganization"
          class="!w-240px"
          clearable
          placeholder="请输入"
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
      :span-method="dynamicSpanMethod"
    >
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="项目编号" prop="projectNo" />
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="项目名称" prop="projectName" />
      <el-table-column align="left" min-width="150" show-overflow-tooltip label="受测主体" prop="subject">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.Entrust_Test_Main_Body" :value="scope.row.type" />
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="200" show-overflow-tooltip label="被测单位/采样地点" prop="entrustOrganization" />
      <el-table-column align="left" min-width="180" label="委托时间" prop="entrustDate" :formatter="dateFormatter2" />
      <el-table-column align="left" min-width="150" label="项目性质" prop="type">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.Project_Character" :value="scope.row.type" />
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="150" label="样品种类" prop="sampleTypeName" />
      <el-table-column align="left" min-width="200" label="质控要求" prop="qualityControlRequirements">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.Quality_Demand" :value="scope.row.qualityControlRequirements" />
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="300" label="采样备注" prop="remark" />
      <el-table-column align="left" min-width="300" label="释放备注" prop="releaseRemark" />
      <el-table-column 
        fixed="right"
        label="操作" 
        align="center" 
        prop="type"
        width="180"
      >
        <template #default="scope">
          <el-button link type="info" size="small" @click="handleSampleAction('viewEntrust', scope.row)">
            委托单
          </el-button>
          <el-button link type="success" size="small" @click="handleSampleAction('buildSampleOrder', scope.row)">
            生成采样单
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
import * as apis from '@/api/entrust/entrustList/index';
import dayjs from 'dayjs';
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import { omit } from 'lodash-es';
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
const testMainBodyOptions = ref<IOptions>(getStrDictOptions(DICT_TYPE.Entrust_Test_Main_Body))
/** 质控要求 */
const qualityDemandOptions = ref<IOptions>(getStrDictOptions(DICT_TYPE.Quality_Demand));

/**
 * @function
 * @desc 动态计算合并信息
 */
const spanConfig = computed(() => {
  const config = {};
  let prevRowID = '';
  let count = 0;
  let startIndex = 0;
  
  list.value.forEach((item, index) => {
    if (item.id === prevRowID) {
      count++;
    } else {
      // 记录上一组的合并信息
      if (prevRowID) {
        config[startIndex] = count;
      }
      // 开始新的一组
      prevRowID = item.id;
      count = 1;
      startIndex = index;
    }
  });
  
  // 记录最后一组
  if (prevRowID) {
    config[startIndex] = count;
  }
  
  return config;
});

const dynamicSpanMethod = ({ row, column, rowIndex, columnIndex }) => {
  if (
    !([0, 1, 2, 3, 4, 5].includes(columnIndex))
  ) {
    /** 可能需要合并的列号 */
    if (spanConfig.value[rowIndex]) {
      return {
        rowspan: spanConfig.value[rowIndex],
        colspan: 1
      };
    } else {
      return {
        rowspan: 0,
        colspan: 0
      };
    }
  }
};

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
      status: 2
    };
    const { list: dataList, total: totalValue } = await apis.getEntrustList(payload);
    list.value = dataList.map(item => {
      const { sampleTypeId } = item;
      // const {
      //   /** 项目名称 */
      //   projectName,
      //   /** 受测主体 */
      //   subject,
      //   /** 委托单位 */
      //   entrustOrganization,
      //   /** 委托时间 */
      //   entrustDate,
      // } = entrustContract;
      const target = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);
      // const subjectTarget = testMainBodyOptions.value.find(i => i.value === subject);

      /**
       * TODO：基于样品种类进行拆分
       */

      return {
        ...item,
        // projectName,
        // entrustOrganization,
        entrustDateFormat: entrustDate ? dayjs(entrustDate).format('YYYY-MM-DD') : '',
        sampleTypeName: target?.label || sampleTypeId,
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
 * @desc 采样管理操作
 */
const handleSampleAction = (action: 'viewEntrust' | 'buildSampleOrder', record?: any) => {
  if (action === 'viewEntrust') {
    /** 查看委托单 */
    router.push(`/sample/plan/entrustPDFDetailPage?id=${record.id}&action=view`)
  } else if (action === 'buildSampleOrder') {
    /** 前往生成采样单 */
    router.push(`/sample/plan/sampleManageOrderDetail?entrustId=${record.id}&action=edit&samplePlanId=${record.id}`);
  }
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
  projectCharacterOptions.value = getStrDictOptions(DICT_TYPE.Project_Character)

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

/** 初始化 **/
onMounted(() => {
  loadDictData().then(() => {
    getList();
  });
})
</script>