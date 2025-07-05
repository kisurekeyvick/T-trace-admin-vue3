<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    > 
      <el-form-item label="因子名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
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
      <!-- <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          type="datetimerange"
          class="!w-350px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD HH:mm:ss"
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
      <el-table-column align="left" fixed min-width="150" show-overflow-tooltip label="因子名称" prop="name" />
      <el-table-column align="left" min-width="150" label="分类" show-overflow-tooltip prop="sampleTypeFormat" />
      <!-- <el-table-column align="left" min-width="150" label="关联介质" show-overflow-tooltip prop="mediumsFormat" /> -->
      <!-- <el-table-column align="left" min-width="220" label="关联采样仪类型" prop="instrumentMiddleCategoriesList">
        <template #default="scope">
          <template v-for="(item, index) in scope.row.instrumentMiddleCategoriesList" :key="index">
            <el-tag class="elTag" type="primary">{{ item.label }}</el-tag>
          </template>
          <template v-if="columnDataIsEmpty(scope.row.instrumentMiddleCategoriesList)">
            <span>无</span>
          </template>
        </template>
      </el-table-column> -->
      <el-table-column align="left" width="100" label="是否化合物" prop="compoundFormat" />
      <el-table-column align="left" width="220" label="关联化合物" prop="compoundDetectionFactors">
        <template #default="scope">
          <template v-for="(item, index) in scope.row.compoundDetectionFactors" :key="index">
            <el-tag class="elTag" type="primary">{{ item.name }}</el-tag>
          </template>
          <template v-if="columnDataIsEmpty(scope.row.compoundDetectionFactors)">
            <span>无</span>
          </template>
        </template>
      </el-table-column>
      <!-- <el-table-column align="left" width="120" label="采样时长(分钟)" prop="duration" /> -->
      <el-table-column align="left" min-width="300" show-overflow-tooltip label="备注" prop="remark" />
      <el-table-column align="left" width="150" label="创建时间" prop="createTimeFormat" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="100"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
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

    <template v-if="factorFormDialogProps.show">
      <DetectionFactorFormDialog 
        :record="factorFormDialogProps.record"
        :action="factorFormDialogProps.action"
        :title="factorFormDialogProps.title"
        :mediumOptions="mediumOptions"
        :instrumentTypeOptions="instrumentTypeOptions"
        :categoryOptions="sampleTypeOptions"
        @close="handleCloseFactorFormDialog "
        @complete="handleCompleteFactorFormDialog"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/data/detectionFactor/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import DetectionFactorFormDialog from '@/views/DataManage/DetectionFactorListManage/components/DetectionFactorFormDialog/index.vue';
import dayjs from 'dayjs';
import { cloneDeep, omit, pick } from 'lodash-es';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import type { IListItem } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  sampleTypeId: '',
  createTime: undefined,
})
const queryFormRef = ref() // 搜索的表单

/** 选项 */
const instrumentTypeOptions = ref<any[]>([])
const mediumOptions = ref<any[]>([])
/** 分类 */
const sampleTypeOptions = ref<any>([])
const flatSampleTypeOptions = ref<any[]>([]);

const factorFormDialogProps = ref<{
  show: boolean
  record: any
  action: 'add' | 'edit'
  title: string
}>({
  show: false,
  record: null,
  action: 'add',
  title: '',
})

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

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const otherPayload = {};
    const { createTime } = queryParams;
    if (Array.isArray(createTime) && createTime.length > 0) {
      const [start, end] = createTime;
      Object.assign(otherPayload, {
        startTime: dayjs(start).format('YYYY-MM-DD HH:mm:ss'),
        endTime: dayjs(end).format('YYYY-MM-DD HH:mm:ss'),
      });
    }
    const payload = {
      ...omit(queryParams, ['createTime']),
      ...otherPayload
    };
    const { list: dataList, total: totalValue } = await apis.getDetectionFactorList(payload);
    list.value = dataList.map(item => {
      const { 
        // instrumentMiddleCategories, mediums, 
        compound, sampleTypeId } = item;
      // const instrumentMiddleCategoriesIdList = instrumentMiddleCategories.split(',');
      // const instrumentMiddleCategoriesList = instrumentTypeOptions.value.filter(i => instrumentMiddleCategoriesIdList.includes(i.value));
      // const mediumsTarget = mediumOptions.value.find(i => i.value === mediums);
      const sampleTypeTarget = flatSampleTypeOptions.value.find(samp => samp.value === sampleTypeId);

      return {
        ...item,
        sampleTypeFormat: sampleTypeTarget?.label || sampleTypeId,
        compoundFormat: Number(compound) === 1 ? '是' : '否',
        // instrumentMiddleCategoriesList,
        createTimeFormat: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm') : '-',
        // mediumsFormat: mediumsTarget ? mediumsTarget.label : mediums
      }
    });
    total.value = totalValue;
  } finally {
    loading.value = false
  }
}

/**
 * @function
 * @desc 新增表单
 */
const handleAdd = () => {
  factorFormDialogProps.value = {
    record: null,
    action: 'add',
    show: true,
    title: '新增检测因子'
  };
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
 * @desc 查看详情
 */
const handleEdit = (record) => {
  factorFormDialogProps.value = {
    record: cloneDeep(record),
    action: 'edit',
    show: true,
    title: '编辑检测因子'
  };
}

/**
 * @function
 * @desc 关闭因子表单弹窗
 */
const handleCloseFactorFormDialog = () => {
  factorFormDialogProps.value.show = false;
}

/**
 * @function
 * @desc 完成因子表单弹窗
 */
const handleCompleteFactorFormDialog = () => {
  handleCloseFactorFormDialog();
  getList();
}

/**
 * @function
 * @desc 删除
 */
 const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除当前检测因子?`, '提示');
    
    apis.deleteDetectionFactor(record.id).then(() => {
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
<style lang="scss" scoped>
@import url('./index.scss');
</style>