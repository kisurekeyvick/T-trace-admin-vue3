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
      <el-form-item label="项目名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入项目名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="制单人" prop="creator">
        <el-input
          v-model="queryParams.creator"
          class="!w-240px"
          clearable
          placeholder="请输入制单人"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="客户" prop="customer">
        <el-input
          v-model="queryParams.customer"
          class="!w-240px"
          clearable
          placeholder="请输入客户"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="type">
        <el-select v-model="queryParams.type" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in recordAbnormalOptions"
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
          开始报价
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
      <el-table-column align="left" fixed width="150" label="报价单号" prop="id" />
      <el-table-column align="left" fixed width="150" label="项目名称" prop="name" />
      <el-table-column align="left" width="150" label="客户" prop="customerName" />
      <el-table-column align="left" min-width="150" label="报价金额(元)" prop="totalPrice" />
      <el-table-column align="left" width="150" label="联系人" prop="contact" />
      <el-table-column align="left" width="150" label="电话" prop="phone" />
      <el-table-column align="left" width="150" label="制单人" prop="ownerUserName" />
      <el-table-column align="left" min-width="150" label="状态" prop="status" />
      <el-table-column align="left" min-width="200" label="创建时间" prop="createTimeFormat" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="200"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
            编辑
          </el-button>
          <el-button link type="primary" size="small" @click="handleDownload(scope.row)">
            下载
          </el-button>
          <el-button link type="success" size="small" @click="handleCopy(scope.row)">
            复制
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
  </ContentWrap>
</template>
<script lang="ts" setup>
import { onMounted, ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import * as apis from '@/api/quotedPrice/record/index';
import { priceFormat } from '@/views/PriceQuote/PriceCalculator/config';
import { getRecordAbnormalOptions } from './config';
import type { IListItem, IOptions } from './config';
import dayjs from 'dayjs';

const message = useMessage();
const router = useRouter();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  creator: '',
  customer: '',
});

const queryFormRef = ref() // 搜索的表单

/** 历史报价是否存在异常选项 */
const recordAbnormalOptions = ref<IOptions>(getRecordAbnormalOptions());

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
 * @desc 试算价格
 */
const handleAdd = () => {
  router.push('/quotedPrice/priceCalculator?action=add');
}

/** 查询列表 */
const getList = async () => {
  loading.value = true

  const payload = {
    ...queryParams,
  }
  const { list: dataList, total: totalValue } = await apis.getQuotePriceRecordList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map(item => {
    const { createTime, totalPrice } = item;
    return {
      ...item,
      createTimeFormat: dayjs(createTime).format('YYYY-MM-DD HH:mm:ss'),
      totalPriceFormat: totalPrice ? priceFormat(totalPrice) : totalPrice
    }
  });
  total.value = totalValue;
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.name}" ?`, '提示');
    
    apis.deleteQuotePriceRecord(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/**
 * @function
 * @desc 编辑报价单
 */
const handleEdit = (record) => {
  router.push(`/quotedPrice/priceCalculator?action=edit&formId=${record.id}`);
}

/**
 * @function
 * @desc 复制报价单
 */
const handleCopy = (record) => {
  router.push(`/quotedPrice/priceCalculator?action=add&formId=${record.id}`);
}

/**
 * @function
 * @desc 下载报价单
 */
const handleDownload = (record) => {

}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>
