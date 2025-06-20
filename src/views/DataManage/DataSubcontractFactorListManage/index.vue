<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="检测因子" prop="factor">
        <el-input
          v-model="queryParams.factor"
          placeholder="请输入检测因子"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <!-- <el-form-item label="检测方法" prop="method">
        <el-input
          v-model="queryParams.method"
          placeholder="请输入检测方法"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item> -->
      <!-- <el-form-item label="价格" prop="price">
        <el-input
          v-model="queryParams.price"
          placeholder="请输入价格"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="售价" prop="payPrice">
        <el-input
          v-model="queryParams.payPrice"
          placeholder="请输入售价"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="税" prop="vat">
        <el-input
          v-model="queryParams.vat"
          placeholder="请输入税"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item> -->
      <!-- <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item> -->
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery" type="primary"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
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
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="检测因子" align="left" fixed min-width="200" show-overflow-tooltip  prop="factor" />
      <el-table-column label="检测方法" align="left" fixed min-width="200" show-overflow-tooltip  prop="method" />
      <el-table-column label="价格(元)" align="left" min-width="150" prop="price" />
      <!-- <el-table-column label="售价(元)"  prop="payPrice" />
      <el-table-column label="税"  prop="vat" /> -->
      <el-table-column label="备注" align="left" min-width="300" prop="remark" />
      <el-table-column
        label="创建时间"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="状态" prop="statusFormat">
        <template #default="scope">
          <el-tag 
            :type="scope.row.statusTag">
            {{ scope.row.statusFormat }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="left" 
        prop="type"
        width="120px"
      >
        <template #default="scope">
          <el-button
            link
            type="primary"
            size="small"
            @click="openForm('update', scope.row.id)"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            size="small"
            @click="handleDelete(scope.row.id)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <SubcontractFactorForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import * as apis from '@/api/data/dataSubcontractFactor/index';
import SubcontractFactorForm from './components/SubcontractFactorForm/index.vue';
import { statusList, getStatusOptions } from './config'

/** 分包因子 列表 */
defineOptions({ name: 'SubcontractFactor' })

const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const list = ref<any[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  factor: undefined,
  method: undefined,
  price: undefined,
  payPrice: undefined,
  vat: undefined,
  remark: undefined,
  createTime: [],
  status: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

const statusOptions = ref<any[]>(getStatusOptions());

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await apis.getSubcontractFactorList(queryParams)
    list.value = data.list.map(i => {
      const { status } = i;
      return {
        ...i,
        statusFormat: statusList[status]['label'] || '',
        statusTag: statusList[status]['tagType'] || 'info',
      }
    })
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await apis.deleteSubcontractFactor(id)
    message.success('删除成功')
    // 刷新列表
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await apis.exportSubcontractFactor(queryParams)
    download.excel(data, '分包因子.xls')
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