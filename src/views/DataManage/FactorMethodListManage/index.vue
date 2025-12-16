<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="100px"
      @submit.prevent
    >
      <el-form-item label="因子" prop="detectionName">
        <el-input
          v-model="queryParams.detectionName"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>
      <el-form-item label="是否分包" prop="isSubContractFactor">
        <el-select 
          v-model="queryParams.isSubContractFactor" 
          clearable 
          class="!w-240px" 
          placeholder="请选择"
        >
          <el-option label="分包" :value="true" />
          <el-option label="自营" :value="false" />
        </el-select>
      </el-form-item>
      <!-- <el-form-item label="关联检测因子:" prop="detectionName">
        <el-input
          v-model="queryParams.detectionName"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item> -->
      <el-form-item label="分类:" prop="sampleTypeId">
        <el-tree-select
          v-model="queryParams.sampleTypeId"
          :data="sampleTypeOptions"
          check-strictly
          clearable
          filterable
          :render-after-expand="false"
          style="width: 240px"
        />
      </el-form-item>
      <!-- <el-form-item label="关联检测方法:" prop="detectionMethodName">
        <el-input
          v-model="queryParams.detectionMethodName"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item> -->
      <el-form-item>
        <el-button type="primary" @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />
          搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon class="mr-5px" icon="ep:refresh" />
          重置
        </el-button>
        <el-button 
          type="primary"
          plain
          @click="handleFactorMethodAction('add')">
          <Icon class="mr-5px" icon="ep:plus" />
          新增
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
      <el-table-column align="left" fixed min-width="350" show-overflow-tooltip label="方法因子" prop="name" />
      <el-table-column align="left" fixed min-width="200" label="关联检测因子" show-overflow-tooltip prop="detectionName">
        <template #default="scope">
          <el-tag class="elTag" type="primary" v-if="scope.row.detectionName">{{ scope.row.detectionName }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="200" label="关联采样模版" show-overflow-tooltip prop="templateMetaName">
        <template #default="scope">
          <el-tag class="elTag" type="primary" v-if="scope.row.templateMetaName">{{ scope.row.templateMetaName }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="400" label="关联检测方法" show-overflow-tooltip prop="detectionMethodName" />
      <el-table-column align="left" min-width="150" label="分类" show-overflow-tooltip prop="sampleTypeName" />
      <el-table-column align="left" min-width="100" label="是否分包" show-overflow-tooltip prop="isSubContractFactorFormat">
        <template #default="scope">
          <template v-if="scope.row.isSubContractFactorFormat">
            <el-tag class="elTag" type="primary">{{ scope.row.isSubContractFactorFormat }}</el-tag>
          </template>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="150" label="价格(元)" prop="price" />
      <el-table-column align="left" min-width="300" label="备注" prop="description" />
      <el-table-column
        label="创建时间"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="left" 
        prop="type"
        width="120px"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleFactorMethodAction('edit', scope.row)">
            修改
          </el-button>
          <el-button link type="danger" size="small" @click="handleFactorMethodAction('delete', scope.row)">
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

    <template v-if="mallFormProps.show">
      <MallFormDialog 
        :record="mallFormProps.record"
        :title="mallFormProps.title"
        :action="mallFormProps.action"
        :instrumentTypeOptions="instrumentTypeOptions"
        :mediumOptions="mediumOptions"
        :categoryOptions="sampleTypeOptions"
        @close="handleCancelMallForm"
        @complete="handleCompleteMallForm"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import * as apis from '@/api/quotedPrice/mallList/index';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import MallFormDialog from './components/MallFormDialog/index.vue';
import { goodsType } from './components/MallFormDialog/config';
import { cloneDeep } from 'lodash-es';
import { getSubContractFactorFormat } from './config';
import type { IListItem, IOptions } from './config';
const message = useMessage();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  sampleTypeId: undefined,
  // detectionName: '',
  // detectionMethodName: '',
  isSubContractFactor: undefined,
});

/** 套餐种类 */
const instrumentTypeOptions = ref<IOptions>(goodsType());
/** 关联介质 */
const mediumOptions = ref<any[]>([])
/** 分类 */
const sampleTypeOptions = ref<any>([])
const flatSampleTypeOptions = ref<any[]>([]);

const queryFormRef = ref() // 搜索的表单

/** 套餐 弹窗 */
const mallFormProps = ref<{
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
    !([1, 2].includes(columnIndex))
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

/** 查询列表 */
const getList = async () => {
  loading.value = true

  const payload = {
    ...queryParams,
  }
  const { list: dataList, total: totalValue } = await apis.getMallList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map(item => {
    const { isSubContractFactor } = item;

    return {
      ...item,
      isSubContractFactorFormat: getSubContractFactorFormat(isSubContractFactor)
    }
  });
  total.value = totalValue;
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.name}" ?`, '提示');
    
    apis.deleteMall(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/**
 * @function
 * @desc 方法因子操作
 */
const handleFactorMethodAction = (action: 'add' | 'edit' | 'delete', record?: any) => {
  if (action === 'add') {
    mallFormProps.value = {
      show: true,
      record: null,
      title: '新增价格信息',
      action: 'add'
    };
  } else if (action === 'edit') {
    mallFormProps.value = {
      show: true,
      record: cloneDeep(record),
      title: '编辑价格信息',
      action: 'edit'
    };
  } else if (action === 'delete') {
    handleDelete(record);
  }
}

/**
 * @function
 * @desc 取消表单编辑
 */
const handleCancelMallForm = () => {
  mallFormProps.value.show = false;
}

/**
 * @function
 * @desc 完成仪器表单编辑
 */
const handleCompleteMallForm = () => {
  handleCancelMallForm();
  getList();
}

/**
 * @function
 * @desc column数据是否为空
 * @param data 
 */
const columnDataIsEmpty = (data: any) => {
  if (!data || Array.isArray(data) && data.length === 0) {
    return true
  } else {
    return false;
  }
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

  instrumentTypeOptions.value = getStrDictOptions(DICT_TYPE.Detection_Instrument_Type)
  mediumOptions.value = getStrDictOptions(DICT_TYPE.Medium)

  return new Promise((resolve) => {
    Promise.all([
      SampleTypeApis.getSampleTypeList(sampleTypePayload)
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
