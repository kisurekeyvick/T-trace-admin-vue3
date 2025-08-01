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
          class="!w-350px"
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
        <el-button type="danger" @click="handleOneClickDeleteAll" :loading="deleteLoading">一键清空全部会话记录</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="会话ID" prop="id" width="160" />
      <el-table-column label="发起人ID" prop="userId" width="100" />
      <el-table-column label="发起人昵称" prop="nickname" />
      <el-table-column label="开始时间" prop="startTime" width="180">
        <template #default="scope">
          {{ scope.row.startTime ? dayjs(scope.row.startTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="150">
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleView(scope.row)">查看详情</el-button>
          <el-button link type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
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

  <Dialog v-model="detailVisible" title="会话详情" width="800" scroll>
    <el-table v-loading="detailLoading" :data="detailList">
      <el-table-column label="角色" prop="role" width="80" />
      <el-table-column label="时间" width="180">
        <template #default="scope">
          {{ scope.row.timestamp ? dayjs(scope.row.timestamp).format('YYYY-MM-DD HH:mm:ss') : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="内容">
        <template #default="scope">
          {{ scope.row.content || scope.row.reasoning }}
        </template>
      </el-table-column>
    </el-table>
  </Dialog>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs'
import {
  clearAllConversation,
  getConversationPage,
  getHistoryConversation,
  deleteHistoryConversation
} from '@/api/ai/chart'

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
const handleOneClickDeleteAll = () => {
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
    detailList.value = Array.isArray(res) ? res : []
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
