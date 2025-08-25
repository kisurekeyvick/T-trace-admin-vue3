<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="90px"
    >
      <el-form-item label="分包商名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>
      <el-form-item label="法人代表" prop="legalPerson">
        <el-input
          v-model="queryParams.legalPerson"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>
      <el-form-item label="风险等级" prop="riskLevel">
        <el-select 
          v-model="queryParams.riskLevel" 
          clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in riskStatusOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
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
        <el-button 
          type="primary"
          plain
          @click="handleProviderAction('add')">
          <Icon class="mr-5px" icon="ep:plus" />
          新增分包商
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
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
      <el-table-column align="left" fixed width="300" show-overflow-tooltip label="分包商名称" prop="name" />
      <el-table-column align="left" fixed label="风险等级" prop="riskLevel">
        <template #default="scope">
          <el-tag 
            :type="scope.row.riskLevelTag">
            {{ scope.row.riskLevelFormat }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" width="150" label="法人代表" prop="legalPerson" />
      <el-table-column align="left" width="150" label="代理人" prop="agentPerson" />
      <el-table-column align="left" width="120" label="联系电话" prop="phone" />
      <el-table-column align="left" min-width="200" show-overflow-tooltip label="邮箱" prop="email" />
      <el-table-column align="left" min-width="250" show-overflow-tooltip label="地址" prop="location" />
      <el-table-column align="left" width="150" label="创建时间" prop="createTimeFormat" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="180"
      >
        <template #default="scope">
          <el-button link type="info" size="small" @click="handleProviderAction('view', scope.row)">
            查看
          </el-button>
          <el-button link type="primary" size="small" @click="handleProviderAction('edit', scope.row)">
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

    <template v-if="providerFormProps.show">
      <EpibolyProviderFormDialog 
        :record="providerFormProps.record"
        :title="providerFormProps.title"
        :action="providerFormProps.action"
        :riskOptions="riskStatusOptions"
        @close="handleProviderAction('close')"
        @complete="handleCompleteProviderForm"
      />
    </template>

    <template v-if="providerViewProps.show">
      <DetailView 
        :title="providerViewProps.title"
        :record="providerViewProps.record"
        @close="handleProviderAction('close')"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/custom/providerList/index';
import dayjs from 'dayjs';
import { cloneDeep } from 'lodash-es';
import download from '@/utils/download';
import EpibolyProviderFormDialog from '@/views/Epiboly/EpibolyProviderListManage/components/EpibolyProviderFormDialog/index.vue';
import DetailView from '@/views/Epiboly/EpibolyProviderListManage/components/DetailView/index.vue';
import type { IListItem, IOptions } from './config';
import { riskStatusList, getRiskList } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  legalPerson: '',
  riskLevel: '',
  contacts: '',
  phone: '',
})

const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 风险状态 */
const riskStatusOptions = ref<IOptions>(getRiskList());

/** 分包商表单弹窗 */
const providerFormProps = ref<{
  show: boolean
  record: any
  title: string
  action: 'add' | 'edit' | 'view'
}>({
  show: false,
  record: null,
  title: '',
  action: 'add'
});

/** 查看分包商详情 */
const providerViewProps = ref<{
  show: boolean
  record: any
  title: string
}>({
  show: false,
  record: null,
  title: ''
});

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const payload = {
      ...queryParams,
      type: 1
    };
    const { list: dataList, total: totalValue } = await apis.getProviderList(payload);
    list.value = dataList.map(item => {
      const { riskLevel } = item;
      const riskLevelTarget = riskStatusList[riskLevel];
      return {
        ...item,
        riskLevelFormat: riskLevelTarget?.label || '暂无',
        riskLevelTag: riskLevelTarget?.tagType || 'info',
        createTimeFormat: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm') : '-'
      }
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
 * @desc 分包商相关操作
 */
const handleProviderAction = (action: 'add' | 'edit' | 'view' | 'close', record?: any) => {
  if (action === 'add') {
    providerFormProps.value = {
      show: true,
      record: null,
      title: '新增分包商',
      action: 'add'
    };
  } else if (action === 'edit') {
    providerFormProps.value = {
      show: true,
      record: cloneDeep(record),
      title: '编辑分包商',
      action: 'edit'
    };
  } else if (action === 'view') {
    providerViewProps.value = {
      show: true,
      record: cloneDeep(record),
      title: '预览分包商',
    };
  } else if (action === 'close') {
    providerFormProps.value.show = false;
    providerViewProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成客户表单编辑
 */
const handleCompleteProviderForm = () => {
  handleProviderAction('close');
  getList();
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除当前分包商?`, '提示');
    
    apis.deleteProvider(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await apis.exportProvider({
      ...queryParams, pageSize: -1,
      type: 1
    })
    download.excel(data, '分包商.xlsx');
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>