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
      <el-form-item label="企业名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>
      <el-form-item label="联系人" prop="contacts">
        <el-input
          v-model="queryParams.contacts"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>
      <el-form-item label="联系电话" prop="phone">
        <el-input
          v-model="queryParams.phone"
          class="!w-240px"
          clearable
          placeholder="请输入"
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
      </el-form-item>
      <el-form-item>
        <el-button 
          type="primary"
          plain
          @click="handleCustomerAction('add')">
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
      stripe
    >
      <el-table-column align="left" fixed width="300" show-overflow-tooltip label="企业名称" prop="name" />
      <el-table-column align="left" width="150" label="联系人" prop="contacts" />
      <el-table-column align="left" width="120" label="联系电话" prop="phone" />
      <el-table-column align="left" width="200" label="邮箱" prop="email" />
      <el-table-column align="left" min-width="250" label="地址" prop="address" />
      <!-- 类型 todo -->
      <!-- <el-table-column align="left" label="类型" prop="typeFormat" /> -->
      <el-table-column align="left" width="150" label="创建时间" prop="createTimeFormat" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="250"
      >
        <template #default="scope">
          <el-button link type="info" size="small" @click="handleCustomerAction('view', scope.row)">
            查看
          </el-button>
          <template v-if="scope.row.pointLocation">
            <el-button link type="success" size="small" @click="togglePointLocation(true, scope.row)">
              查看采样点位
            </el-button>
          </template>
          <el-button link type="primary" size="small" @click="handleCustomerAction('edit', scope.row)">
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

    <template v-if="customFormProps.show">
      <CustomFormDialog 
        :record="customFormProps.record"
        :title="customFormProps.title"
        :typeOptions="typeOptions"
        :action="customFormProps.action"
        :samplePointOptions="samplePointOptions"
        @close="handleCustomerAction('close')"
        @complete="handleCompleteCustomForm('complete')"
      />
    </template>

    <template v-if="importProps.show">
      <CustomImportDialog 
        @close="toggleShowImportDialog(false)"
        @complete="handleCompleteImport"
      />
    </template>

    <template v-if="pointLocationProps.show">
      <PointLocationDialog 
        :title="pointLocationProps.title"
        :pointLocation="pointLocationProps.pointLocation"
        @close="togglePointLocation(false)"
      />
    </template>

    <template v-if="customerViewProps.show">
      <DetailView 
        :title="customerViewProps.title"
        :record="customerViewProps.record"
        @close="handleCloseDetailView"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/custom/customList/index';
import dayjs from 'dayjs';
import CustomFormDialog from '@/views/Custom/CustomListManage/components/CustomFormDialog/index.vue';
import CustomImportDialog from '@/views/Custom/CustomListManage/components/CustomImportDialog/index.vue';
import PointLocationDialog from '@/views/Custom/CustomListManage/components/PointLocationDialog/index.vue';
import DetailView from '@/views/Custom/CustomListManage/components/DetailView/index.vue';
import { cloneDeep } from 'lodash-es';
import { getTypeList, getSamplePointList } from './config';
import type { IListItem, IOptions } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  contacts: '',
  phone: ''
})
const queryFormRef = ref() // 搜索的表单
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

/** 查看客户详情 */
const customerViewProps = ref<{
  show: boolean
  record: any
  title: string
}>({
  show: false,
  record: null,
  title: ''
})

/** 坐标弹窗 */
const pointLocationProps = ref<{
  show: boolean
  title: string
  pointLocation: string
}>({
  show: false, title: '',
  pointLocation: '',
})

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
    const { list: dataList, total: totalValue } = await apis.getCustomerList(payload);
    list.value = dataList.map(item => ({
      ...item,
      createTimeFormat: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm') : '-'
    }));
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
 * @desc 关闭客户详情抽屉
 */
const handleCloseDetailView = () => {
  customerViewProps.value.show = false;
}

/**
 * @function
 * @desc 客户操作
 */
const handleCustomerAction = (
  action: 'add' | 'close' | 'complete' | 'edit' | 'view', 
  record?: any
) => {
  if (action === 'close') {
    /** 关闭弹窗 */
    customFormProps.value.show = false;
  } else if (action === 'add') {
    /** 新增 */
    customFormProps.value = {
      show: true,
      record: null,
      title: '新增客户',
      action: 'add'
    };
  } else if (action === 'complete') {
    /** 完成客户表单调整 */
    customFormProps.value.show = false;
    getList();
  } else if (action === 'edit') {
    /** 编辑客户 */
    customFormProps.value = {
      show: true,
      record: cloneDeep(record),
      title: '编辑客户',
      action: 'edit'
    };
  } else if (action === 'view') {
    /** 【抽屉】查看客户详情 */
    customerViewProps.value = {
      show: true,
      record: cloneDeep(record),
      title: `查看 "${record.name}" 详情`
    };
  }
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
 * @desc 显示/关闭 坐标弹窗
 */
const togglePointLocation = (bool: boolean,  record: any) => {
  if (bool) {
    const { pointLocation } = record;
    pointLocationProps.value = {
      show: true,
      title: `查看 "${record.name}" 采样点位参数信息`,
      pointLocation
    };
  } else {
    pointLocationProps.value.show = false;
  }
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除当前客户?`, '提示');
    
    apis.deleteCustomer(record.id).then(() => {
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