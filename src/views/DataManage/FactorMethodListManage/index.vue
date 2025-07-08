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
      <el-form-item label="检测因子" prop="name">
        <el-input
          v-model="queryParams.name"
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
          @click="handleAdd">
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
      stripe
    >
      <!-- <el-table-column align="left" fixed width="150" label="名称" prop="name" /> -->
      <!-- <el-table-column align="left" min-width="100" label="种类" prop="typeFormat" /> -->
      <el-table-column align="left" fixed min-width="150" label="检测因子" show-overflow-tooltip prop="detectionName" />
      <el-table-column align="left" fixed min-width="400" label="检测方法" show-overflow-tooltip prop="detectionMethodName" />
      <el-table-column align="left" fixed min-width="100" label="是否分包" show-overflow-tooltip prop="typeFormat">
        <template #default="scope">
          <template v-if="scope.row.typeFormat">
            <el-tag class="elTag" type="primary">{{ scope.row.typeFormat }}</el-tag>
          </template>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="150" label="价格(元)" prop="price" />
      <el-table-column align="left" min-width="200" label="关联介质" show-overflow-tooltip prop="mediumsFormat" />
      <el-table-column align="left" min-width="200" label="关联采样仪类型" prop="instrumentMiddleCategoriesList">
        <template #default="scope">
          <template v-for="(item, index) in scope.row.instrumentMiddleCategoriesList" :key="index">
            <el-tag class="elTag" type="primary">{{ item.label }}</el-tag>
          </template>
          <template v-if="columnDataIsEmpty(scope.row.instrumentMiddleCategoriesList)">
            <span>无</span>
          </template>
        </template>
      </el-table-column>
      <el-table-column align="left" width="120" label="采样时长(分钟)" prop="duration" />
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

    <template v-if="mallFormProps.show">
      <MallFormDialog 
        :record="mallFormProps.record"
        :title="mallFormProps.title"
        :action="mallFormProps.action"
        :instrumentTypeOptions="instrumentTypeOptions"
        :mediumOptions="mediumOptions"
        @close="handleCancelMallForm"
        @complete="handleCompleteMallForm"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import * as apis from '@/api/quotedPrice/mallList/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import MallFormDialog from './components/MallFormDialog/index.vue';
import { goodsType } from './components/MallFormDialog/config';
import { cloneDeep } from 'lodash-es';
import type { IListItem, IOptions } from './config';
const message = useMessage();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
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
 * @desc format 是否分包
 * @param bool 
 */
const getTypeFormat = (bool: any) => {
  if (bool === true) {
    return '分包'
  } else if (bool === false) {
    return '自营'
  } else {
    return ''
  }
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
    const { detectionFactors, instrumentMiddleCategories, mediums, isSubContractFactor } = item;
    let detectionMethodName = '';
    let detectionName = '';
    if (Array.isArray(detectionFactors) && detectionFactors.length > 0) {
      detectionMethodName = detectionFactors[0]['detectionMethodName'];
      detectionName = detectionFactors[0]['detectionName'];
    }

    const instrumentMiddleCategoriesIdList = (instrumentMiddleCategories || '').split(',');
    const instrumentMiddleCategoriesList = instrumentTypeOptions.value.filter(i => instrumentMiddleCategoriesIdList.includes(i.value));
    const mediumsTarget = mediumOptions.value.find(i => i.value === mediums);
    
    return {
      ...item,
      detectionMethodName,
      detectionName,
      instrumentMiddleCategoriesList,
      mediumsFormat: mediumsTarget ? mediumsTarget.label : mediums,
      typeFormat: getTypeFormat(isSubContractFactor),
    }
  });
  total.value = totalValue;
}

/**
 * @function
 * @desc 添加仪器
 */
const handleAdd = () => {
  mallFormProps.value = {
    show: true,
    record: null,
    title: '新增价格信息',
    action: 'add'
  };
}

/**
 * @function
 * @desc 编辑仪器
 */
 const handleEdit = (record) => {
  mallFormProps.value = {
    show: true,
    record: cloneDeep(record),
    title: '编辑价格信息',
    action: 'edit'
  };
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
  const instrumentPayload = {
    dictType: 'detection_instrument_type',
    pageNo: 1,
    pageSize: 50
  };

  const mediumPayload = {
    dictType: 'medium',
    pageNo: 1,
    pageSize: 50
  };

  const sampleTypePayload = {
    pageNo: 1,
    pageSize: -1
  };

  return new Promise((resolve) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
      DictDataApi.getDictDataPage(mediumPayload),
      SampleTypeApis.getSampleTypeList(sampleTypePayload)
    ]).then(res => {
      const [instrumentRes, mediumRes, sampleTypeRes] = res;
      instrumentTypeOptions.value = instrumentRes.list;
      mediumOptions.value = mediumRes.list;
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
