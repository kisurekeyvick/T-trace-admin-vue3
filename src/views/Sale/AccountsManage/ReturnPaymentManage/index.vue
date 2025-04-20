<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item label="项目名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>

      <el-form-item label="单位" prop="company">
        <el-input
          v-model="queryParams.company"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>

      <el-form-item label="开票时间" prop="time">
        <el-date-picker
          v-model="queryParams.time"
          type="datetimerange"
          start-placeholder="请选择开始时间"
          end-placeholder="请选择结束时间"
          format="YYYY-MM-DD HH:mm:ss"
          date-format="YYYY/MM/DD ddd"
          time-format="A hh:mm:ss"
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
          回款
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
      <el-table-column align="left" fixed min-width="150" label="项目名称" prop="name" />
      <el-table-column align="left" label="项目编号" prop="name" />
      <el-table-column align="left" label="开票时间" prop="time" />
      <el-table-column align="left" label="金额" prop="price" />
      <el-table-column align="left" min-width="300" label="备注" prop="remark" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="200"
      >
        <template #default="scope">
          <el-button link type="success" size="small" @click="handleView(scope.row)">
            查看
          </el-button>
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
            编辑
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <template v-if="formProps.show">
      <ReturnPaymentFormDialog 
        :record="formProps.record"
        :title="formProps.title"
        :action="formProps.action"
        @close="handleCloseFormDialog"
        @complete="handleCompleteFormDialog"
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
import * as apis from '@/api/analysis/analysisMethod/index';
import { cloneDeep } from 'lodash-es';
import ReturnPaymentFormDialog from './components/ReturnPaymentFormDialog/index.vue';
import type { IListItem } from './config';

const message = useMessage();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  time: [],
  creator: '',
  customerName: '',
  status: undefined
});
const queryFormRef = ref() // 搜索的表单

/** 回款表单弹窗 */
const formProps = ref<{
  show: boolean
  record: any
  action: 'add' | 'edit' | 'view'
  title: string
}>({
  show: false,
  record: null,
  action: 'add',
  title: '',
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const payload = {
      ...queryParams
    };
    const { list: dataList, total: totalValue } = await apis.getDetectionMethodList(payload);
    list.value = dataList.map(item => {
      return {
        ...item,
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
 * @desc 新增
 */
const handleAdd = () => {
  formProps.value = {
    show: true,
    record: null,
    action: 'add',
    title: '新增回款'
  };
}

/**
 * @function
 * @desc 查看
 */
const handleView = (record) => {
  formProps.value = {
    show: true,
    record: cloneDeep(record),
    action: 'view',
    title: '修改回款'
  };
}

/**
 * @function
 * @desc 查看详情
 */
const handleEdit = (record) => {
  formProps.value = {
    show: true,
    record: cloneDeep(record),
    action: 'edit',
    title: '修改回款'
  };
}

/**
 * @function
 * @desc 关闭表单弹窗
 */
const handleCloseFormDialog = () => {
  formProps.value.show = false;
}

/**
 * @function
 * @desc 完成表单填写
 */
const handleCompleteFormDialog = () => {
  handleCloseFormDialog();
  getList();
}

/**
 * @function
 * @desc 删除
 */
//  const handleDelete = async (record) => {
//   try {
//     // 删除的二次确认
//     await message.confirm(`是否确认删除当前记录?`, '提示');
    
//     apis.deleteDetectionMethod(record.id).then(() => {
//       message.success('删除成功');
//       getList();
//     });
//   } catch {}
// }

/** 初始化 **/
onMounted(() => {
  // getList()
})
</script>