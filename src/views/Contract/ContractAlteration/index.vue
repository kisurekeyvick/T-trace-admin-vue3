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
      <el-form-item label="合同编号" prop="no">
        <el-input
          v-model="queryParams.no"
          class="!w-240px"
          clearable
          placeholder="请输入合同编号"
        />
      </el-form-item>
      <el-form-item label="项目名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入项目名称"
        />
      </el-form-item>
      <el-form-item label="状态" prop="versionStatus">
        <el-select 
          v-model="queryParams.versionStatus" clearable class="!w-240px" placeholder="请选择状态">
          <el-option
            v-for="dict in versionStatusOptions"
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
        <el-button 
          type="success"
          plain
          @click="handleRecordAction('export')">
          <Icon icon="ep:download" class="mr-5px" />
          导出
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
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="合同编号" prop="no" />
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="项目名称" prop="name" />
      <el-table-column align="left" min-width="150" label="版本号" prop="version" />
      <el-table-column align="left" min-width="150" label="业务员" prop="ownerUserName" />
      <el-table-column align="left" min-width="150" label="签约日期" prop="orderDateTime" />
      <el-table-column align="left" min-width="150" label="履约截止日期" prop="endTimeFormat" />
      <el-table-column align="left" width="120" label="状态" prop="versionStatusFormat">
        <template #default="scope">
          <el-tag 
            :type="scope.row.versionStatusTag">
            {{ scope.row.versionStatusFormat }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" width="150" label="项目类别" prop="projectCategoryFormat" />
      <el-table-column align="left" min-width="150" label="创建时间" prop="createTimeFormat" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="120"
      >
        <template #default="scope">
          <el-button link type="info" @click="handleRecordAction('view', scope.row)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { Link } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { ArrowDown } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import * as apis from '@/api/contract/contractAlteration/index';
import dayjs from 'dayjs';
import download from '@/utils/download';
import { projectTypeList, versionStatusList, getVersionStatusOptions } from './config';
import type { IListItem } from './config';

const message = useMessage();
const router = useRouter();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  no: '',
  name: '',
  versionStatus: undefined
});

const exportLoading = ref(false) // 导出的加载中

const queryFormRef = ref() // 搜索的表单

/** 审核状态 */
const versionStatusOptions = ref<any[]>(getVersionStatusOptions());

const operationWidthRef = ref<number>(130); 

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
 * @desc 跳转到合同详情
 */
const navigatePriceOrderDetail = (record: any) => {
  const path = router.resolve({ name: 'ContractFormPage', query: {
    action: 'alterationView',
    historyId: record.id
  }}).href;
  
  const finalPath = path.replace('/t-trace-admin', '');
  router.push(finalPath)
}

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  const payload = {
    ...queryParams
  };

  const { list: dataList, total: totalValue } = await apis.getContractHostoryList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map(item => {
    const { versionStatus, orderDate, projectCategory, createTime, endTime } = item;
    return {
      ...item,
      versionStatusFormat: versionStatusList[versionStatus]?.label || versionStatus,
      versionStatusTag: versionStatusList[versionStatus]?.tagType || 'info',
      orderDateTime: orderDate ? dayjs(orderDate).format('YYYY-MM-DD') : '无',
      projectCategoryFormat: projectTypeList[projectCategory] || projectCategory,
      createTimeFormat: createTime ? dayjs(createTime).format('YYYY-MM-DD') : createTime,
      endTimeFormat: endTime ? dayjs(endTime).format('YYYY-MM-DD') : '无',
    }
  });

  total.value = totalValue;
}

/** 
 * @function
 * @desc 导出列表页为excel
 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm();
    // 发起导出
    exportLoading.value = true;
    const data = await apis.exportContractHostoryList(queryParams);
    download.excel(data, '合同变更管理.xlsx');
  } catch {
  } finally {
    exportLoading.value = false;
  }
}

/**
 * @function
 * @desc 列表项操作
 */
const handleRecordAction = (action: 'export' | 'view', record?: any) => {
  if (action === 'export') {
    /** 导出 */
    handleExport();
  } else if (action === 'view') {
    navigatePriceOrderDetail(record);
  }
}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
