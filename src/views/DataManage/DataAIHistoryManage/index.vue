<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="80px"
    >
      <el-form-item label="会话ID" prop="id">
        <el-input
          v-model="queryParams.id"
          class="!w-240px"
          clearable
          placeholder="请输入会话ID"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="发起人" prop="nickname">
        <el-input
          v-model="queryParams.nickname"
          class="!w-240px"
          clearable
          placeholder="请输入发起人昵称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="开始时间" prop="beginTime">
        <el-date-picker
          v-model="queryParams.beginTime"
          type="datetimerange"
          class="!w-240px"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon class="mr-5px" icon="ep:refresh" />重置
        </el-button>
        <el-button 
          type="danger" 
          @click="handleOneClickDeleteAll" 
          :loading="deleteLoading"
          v-hasRole="['super_admin']"
        >
          <Icon class="mr-5px" icon="ep:delete" />
          一键清空全部会话记录
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      :width="1400"
      stripe
    >
      <el-table-column align="left" fixed label="会话ID" show-overflow-tooltip prop="id" width="350" />
      <!-- <el-table-column align="left" label="发起人ID" prop="userId" width="100" /> -->
      <el-table-column align="left" fixed min-width="200" label="发起人" show-overflow-tooltip prop="nickname" />
      <el-table-column align="left" label="开始时间" prop="startTime" width="180" :formatter="dateFormatter">
        <template #default="scope">
          {{ scope.row.startTime ? dayjs(scope.row.startTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}
        </template>
      </el-table-column>
      <el-table-column 
        fixed="right"
        label="操作" 
        align="center" 
        width="150"
      >
        <template #default="scope">
          <el-button link type="info" size="small" @click="handleView(scope.row)">详情</el-button>
          <el-button 
            link type="danger" size="small" 
            @click="handleDelete(scope.row)"
            v-hasRole="['super_admin']"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>

  <Dialog 
    v-model="detailVisible" 
    title="会话详情" 
    width="1200"
  >
    <el-table 
      v-loading="detailLoading" 
      :max-height="450"
      :data="detailList"
      stripe
    >
      <el-table-column label="角色" prop="roleFormat" min-width="80" />
      <el-table-column label="时间" width="180" prop="timestamp" :formatter="dateFormatter" />
      <el-table-column label="内容" min-width="600" show-overflow-tooltip>
        <template #default="scope">
          <div class="scroll-cell">
            {{ scope.row.content || scope.row.reasoning }}
          </div>
        </template>
      </el-table-column>
    </el-table>
  </Dialog>
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime';
import dayjs from 'dayjs';
import {
  clearAllConversation,
  getConversationPage,
  getHistoryConversation,
  deleteHistoryConversation
} from '@/api/ai/chart';
import { aiNameList } from '@/components/AIChart/AIChartCore/config';

const message = useMessage()

const loading = ref<boolean>(false)
const deleteLoading = ref<boolean>(false)
const total = ref(0)
const list = ref<any[]>([])
const detailList = ref<any[]>([])

const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  id: '',
  nickname: '',
  beginTime: [] as [Date, Date] | []
})
const queryFormRef = ref()
const detailVisible = ref(false)
const detailLoading = ref(false)

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const otherParams: any = {}
    if (Array.isArray(queryParams.beginTime) && queryParams.beginTime.length > 0) {
      const [start, end] = queryParams.beginTime
      otherParams.startTime = dayjs(start).valueOf()
      otherParams.endTime = dayjs(end).valueOf()
    }
    const { list: dataList, total: totalValue } = await getConversationPage({
      ...queryParams,
      ...otherParams
    })
    list.value = dataList
    total.value = totalValue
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

/**
 * @function
 * @desc 一键清空全部会话记录
 */
const handleOneClickDeleteAll = async () => {
  await message.confirm(`是否确认一键删除所有会话记录?`, '提示');

  deleteLoading.value = true
  clearAllConversation()
    .then((res) => {
      if (res) {
        message.success('清空成功！')
        getList()
      }
    })
    .finally(() => {
      deleteLoading.value = false
    })
}

/** 查看详情 */
const handleView = async (record: any) => {
  detailLoading.value = true
  try {
    const res = await getHistoryConversation(record.id)
    detailList.value = Array.isArray(res) ? res.map(item => {
      return {
        ...item,
        roleFormat: aiNameList[item.role]
      }
    }) : []
    detailVisible.value = true
  } finally {
    detailLoading.value = false
  }
}

/** 删除会话 */
const handleDelete = async (record: any) => {
  try {
    await message.confirm('是否确认删除当前会话?', '提示')
    deleteHistoryConversation(record.id).then(() => {
      message.success('删除成功')
      getList()
    })
  } catch {}
}

onMounted(() => {
  getList()
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
