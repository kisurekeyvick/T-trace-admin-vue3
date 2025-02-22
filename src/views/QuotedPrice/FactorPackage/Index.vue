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
      <el-form-item label="套餐名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="套餐种类" prop="type">
        <el-select v-model="queryParams.type" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in typeOptions"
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
        <el-button @click="handleAdd">
          <Icon class="mr-5px" icon="ep:plus" />
          新增采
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
      <el-table-column align="left" fixed width="150" label="套餐名称" prop="name" />
      <el-table-column align="left" min-width="300" label="套餐种类" prop="typeFormat" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="200"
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

    <template v-if="packageFormProps.show">
      <FactorPackageFormDialog 
        :record="packageFormProps.record"
        :title="packageFormProps.title"
        :action="packageFormProps.action"
        :typeOptions="typeOptions"
        @close="handleCancelFactorForm"
        @complete="handleCompleteFactorForm"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/quotedPrice/factorPackage/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import FactorPackageFormDialog from '@/views/QuotedPrice/FactorPackage/components/FactorPackageFormDialog/index.vue';
import { cloneDeep } from 'lodash-es';
import type { IListItem, IOptions } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  type: '',
});

/** 套餐种类 */
const typeOptions = ref<IOptions>([]);

const queryFormRef = ref() // 搜索的表单

/** 套餐 弹窗 */
const packageFormProps = ref<{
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

/** 查询列表 */
const getList = async () => {
  loading.value = true

  const payload = {
    ...queryParams,
  }
  const { list: dataList, total: totalValue } = await apis.getFactorList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList;
  total.value = totalValue;
}

/**
 * @function
 * @desc 添加仪器
 */
const handleAdd = () => {
  packageFormProps.value = {
    show: true,
    record: null,
    title: '新增因子套餐',
    action: 'add'
  };
}

/**
 * @function
 * @desc 编辑仪器
 */
 const handleEdit = (record) => {
  packageFormProps.value = {
    show: true,
    record: cloneDeep(record),
    title: '编辑因子套餐',
    action: 'edit'
  };
}

/**
 * @function
 * @desc 取消表单编辑
 */
const handleCancelFactorForm = () => {
  packageFormProps.value.show = false;
}

/**
 * @function
 * @desc 完成仪器表单编辑
 */
const handleCompleteFactorForm = () => {
  handleCancelFactorForm();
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
    
    apis.deleteFactor(record.id).then(() => {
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

  return new Promise((resolve) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
    ]).then(res => {
      const [instrumentRes] = res;
      typeOptions.value = instrumentRes.list;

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
