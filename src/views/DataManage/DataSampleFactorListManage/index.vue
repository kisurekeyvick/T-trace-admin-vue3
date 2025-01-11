<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    > 
      <el-form-item>
        <el-button @click="handleAdd">
          <Icon class="mr-5px" icon="ep:plus" />
          新增介质
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    
   介质内容
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/metric/entity/index';
import * as sampleApis from '@/api/sample/record/index';
import * as recordApis from '@/api/apparatus/record/index';
import dayjs from 'dayjs';
import { cloneDeep, omit, pick } from 'lodash-es';
import type { IListItem } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  createTime: undefined,
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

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
    const data: IListItem[] = await apis.getEntityList(payload);
    list.value = data.map(item => ({
      ...item,
    }));
    total.value = data.length;
  } finally {
    loading.value = false
  }
}

/**
 * @function
 * @desc 新增表单
 */
const handleAdd = () => {
  /**
   * TODO: 表单配置
   */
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
const handleView = (record) => {

}

/**
 * @function
 * @desc 删除
 */
 const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除当前标准管理?`, '提示');
    
    sampleApis.deleteSample(record.id).then(() => {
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