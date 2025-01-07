<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <!-- 

        唯一识别码、企业名称、地址、联系人、联系电话、
        采样点位【组织属性（有组织/无组织）、类型属性（废水/噪声/土壤）、位置】
       -->
       <el-form-item label="企业名称" prop="companyName">
        <el-input
          v-model="queryParams.companyName"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="联系人" prop="contact">
        <el-input
          v-model="queryParams.contact"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="联系电话" prop="phone">
        <el-input
          v-model="queryParams.phone"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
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
          新增客户
        </el-button>
        <el-button @click="toggleShowImportDialog(true)">
          <Icon class="mr-5px" icon="ep:upload" />
          导入客户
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
      <el-table-column align="left" fixed width="200" label="企业名称" prop="companyName_todo" />
      <el-table-column align="left" width="300" label="地址" prop="address" />
      <el-table-column align="left" label="联系人" prop="contact" />
      <el-table-column align="left" label="联系电话" prop="phone" />
      <el-table-column align="left" label="采样点位" prop="samplePointFormat" />
      <el-table-column align="left" label="类型" prop="typeFormat" />
      <el-table-column align="left" label="位置" prop="location" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="150"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
            修改
          </el-button>
          <el-button link type="primary" size="danger" @click="handleDelete(scope.row)">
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

    <template v-if="customFormProps.show">
        <CustomFormDialog 
          :record="customFormProps.record"
          :title="customFormProps.title"
          :typeOptions="typeOptions"
          :samplePointOptions="samplePointOptions"
          @close="handleCancelCustomForm"
          @complete="handleCompletecustomForm"
        />
    </template>

    <template v-if="importProps.show">
      <CustomImportDialog 
        @close="toggleShowImportDialog(false)"
        @complete="handleCompleteImport"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/metric/entity/index';
import * as customApis from '@/api/custom/customList/index';
import dayjs from 'dayjs';
import CustomFormDialog from '@/views/Custom/CustomListManage/components/CustomFormDialog/index.vue';
import CustomImportDialog from '@/views/Custom/CustomListManage/components/CustomImportDialog/index.vue';
import { cloneDeep, pick } from 'lodash-es';
import { getTypeList, getSamplePointList } from './config';
import type { IListItem, IOptions } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  companyName: '',
  contact: '',
  phone: ''
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
/** 选项 */
const typeOptions = ref<IOptions>(getTypeList());
const samplePointOptions = ref<IOptions>(getSamplePointList());

/** 客户表单弹窗 */
const customFormProps = ref<{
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

/** 客户文件上传 */
const importProps = ref<{
  show: boolean
}>({ show: false });

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const payload = {
      ...queryParams
    };
    const data: IListItem[] = await apis.getEntityList(payload);
    list.value = data.map(item => ({
      ...item,
      updateTimeFormat: item.updateTime ? dayjs(item.updateTime).format('YYYY-MM-DD HH:mm') : '-'
    }));
    total.value = data.length;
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
 * @desc 添加客户
 */
 const handleAdd = () => {
  customFormProps.value = {
    show: true,
    record: null,
    title: '新增客户',
    action: 'add'
  };
}

/**
 * @function
 * @desc 编辑客户
 */
const handleEdit = (record) => {
  customFormProps.value = {
    show: true,
    record: cloneDeep(record),
    title: '编辑客户',
    action: 'edit'
  };
}

/**
 * @function
 * @desc 取消表单编辑
 */
const handleCancelCustomForm = () => {
  customFormProps.value.show = false;
}

/**
 * @function
 * @desc 完成客户表单编辑
 */
const handleCompleteCustomForm = () => {
  handleCancelCustomForm();
  getList();
}

/**
 * @function
 * @desc 导入客户
 */
const toggleShowImportDialog = (bool: boolean) => {
  importProps.value.show = bool;
}

/**
 * @function
 * @desc 完成导入
 */
const handleCompleteImport = () => {
  toggleShowImportDialog(false);
  getList();
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除当前客户?`, '提示');
    
    customApis.deleteCustom(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>