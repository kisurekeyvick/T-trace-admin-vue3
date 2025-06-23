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
      <el-form-item label="报价单号" prop="no">
        <el-input
          v-model="queryParams.no"
          class="!w-240px"
          clearable
          placeholder="请输入报价单号"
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
      <el-form-item label="项目类型" prop="projectType">
        <el-select 
          v-model="queryParams.projectType" clearable class="!w-240px" placeholder="请选择项目类型">
          <el-option
            v-for="dict in projectTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="客户" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          class="!w-240px"
          clearable
          placeholder="请输入客户"
        />
      </el-form-item>
      <el-form-item label="报价单状态" prop="status">
        <el-select v-model="queryParams.status" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in recordAbnormalOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="报价时间" prop="time">
        <el-date-picker
          v-model="queryParams.time"
          type="daterange"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD"
          date-format="YYYY/MM/DD ddd"
          time-format="A hh:mm:ss"
          class="!w-240px"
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
          @click="handleAdd">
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
      stripe
    >
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="报价单号" prop="no" />
      <el-table-column align="left" fixed width="150" show-overflow-tooltip label="项目名称" prop="name" />
      <el-table-column align="left" min-width="150" show-overflow-tooltip label="项目类型" prop="projectTypeFormat">
        <template #default="scope">
          <el-tag type="info" v-if="scope.row.projectTypeFormat">
            {{ scope.row.projectTypeFormat }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" width="150" show-overflow-tooltip label="客户" prop="customerName" />
      <el-table-column align="left" min-width="150" label="报价金额(元)" prop="totalPrice" />
      <!-- <el-table-column align="left" width="150" label="联系人" prop="contact" />
      <el-table-column align="left" width="150" label="电话" prop="phone" /> -->
      <el-table-column align="left" width="150" label="制单人" prop="ownerUserName" />
      <el-table-column align="left" min-width="150" label="状态" prop="statusFormat">
        <template #default="scope">
          <el-tag :type="scope.row.statusTagType">{{ scope.row.statusFormat }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="200" label="创建时间" prop="createTimeFormat" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        :width="operationWidthRef"
      >
        <template #default="scope">
          <el-button link type="info" size="small" @click="handleView(scope.row)">
            查看
          </el-button>

          <template v-if="[0, 2].includes(scope.row.status)">
            <!-- 草稿、审核退回下，可以编辑 -->
            <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
              编辑
            </el-button>
          </template>

          <template v-if="canShowLaunchAudit(scope.row)">
            <el-button link type="primary" size="small" @click="launchAudit(scope.row, 1)">
              发起审核
            </el-button>
          </template>

          <template v-if="scope.row.status === 0">
            <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
              删除
            </el-button>
          </template>
          
          <el-dropdown>
            <span class="el-dropdown-link">
              更多
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleDownload(scope.row)">
                  下载报价单
                </el-dropdown-item>
                <el-dropdown-item  @click="handleCopy(scope.row)">
                  复制
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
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
import { ElMessage } from 'element-plus';
import { ArrowDown } from '@element-plus/icons-vue';
import { h, onMounted, ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import download from '@/utils/download';
import * as apis from '@/api/quotedPrice/record/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import { priceFormat } from '@/views/PriceQuote/PriceCalculator/config';
import { getRecordAbnormalOptions, recordStatusList, canShowLaunchAudit,
  getFixdOperationWidth
} from './config';
import type { IListItem, IOptions } from './config';
import dayjs from 'dayjs';
import { omit } from 'lodash-es';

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
  time: [],
  projectType: '',
  creator: '',
  customerName: '',
  status: undefined
});

const queryFormRef = ref() // 搜索的表单

/** 历史报价是否存在异常选项 */
const recordAbnormalOptions = ref<IOptions>(getRecordAbnormalOptions());
/** 项目类型 */
const projectTypeOptions = ref<any[]>([]);

const operationWidthRef = ref<number>(120);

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
  router.push('/sale/priceQuote/priceCalculator?action=add');
}

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  const timePayload = {}
  if (Array.isArray(queryParams.time) && queryParams.time.length > 0) {
    const [start, end] = queryParams.time;
    Object.assign(timePayload, {
      startTime: dayjs(new Date(start)).format('YYYY-MM-DD 00:00:00'),
      endTime: dayjs(new Date(end)).format('YYYY-MM-DD 23:59:59'),
    });
  }

  const payload = {
    ...omit(queryParams, ['time']),
    ...timePayload
  };
  const { list: dataList, total: totalValue } = await apis.getQuotePriceRecordList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map(item => {
    const { createTime, totalPrice, projectType } = item;
    const projectTypeTarget = projectTypeOptions.value.find(i => i.value === projectType);
    return {
      ...item,
      createTimeFormat: dayjs(createTime).format('YYYY-MM-DD HH:mm:ss'),
      totalPriceFormat: totalPrice ? priceFormat(totalPrice) : totalPrice,
      statusFormat: recordStatusList[item.status]['label'],
      statusTagType: recordStatusList[item.status]['tagType'],
      projectTypeFormat: projectTypeTarget ? projectTypeTarget.label : ''
    }
  });

  operationWidthRef.value = getFixdOperationWidth(list.value);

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
 * @desc 查看报价单
 */
const handleView = (record) => {
  router.push(`/sale/priceQuote/priceCalculator?action=view&formId=${record.id}`);
}

/**
 * @function
 * @desc 编辑报价单
 */
const handleEdit = (record) => {
  router.push(`/sale/priceQuote/priceCalculator?action=edit&formId=${record.id}`);
}

/**
 * @function
 * @desc 复制报价单
 */
const handleCopy = (record) => {
  router.push(`/sale/priceQuote/priceCalculator?action=add&copyFormId=${record.id}`);
}

/**
 * @function
 * @desc 更新报价单状态
 */
const launchAudit = (record, statusValue) => {
  apis.submitQuotePrice({
    id: record.id
  }).then(res => {
    message.success('发起审核成功');
    handleQuery();
  });

  // const payload = {
  //   id: record.id,
  //   status: statusValue
  // };

  // apis.updateQuotePriceStatus(payload).then(res => {
  //   message.success('状态更新成功');
  //   handleQuery();
  // })
}

/**
 * @function
 * @desc 下载报价单
 */
const handleDownload = async (record) => {
  const queryParams = {
    id: record.id
  };

  const messageInstance = ElMessage({
    message: h('p', { style: 'line-height: 1; font-size: 14px' }, [
      h('span', null, '文件正在下载中......'),
    ]),
    duration: 0
  });

  const data = await apis.exportQuotePrice(queryParams).finally(() => {
    messageInstance.close();
  });
  download.excel(data, '报价单.xlsx');
}

/**
 * @function
 * @desc 加载词典数据
 */
 const loadDictData = () => {
  const instrumentPayload = {
    dictType: 'project_type',
    pageNo: 1,
    pageSize: 50
  };

  return new Promise((resolve) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
    ]).then(res => {
      const [projectTypeRes] = res;
      projectTypeOptions.value = projectTypeRes.list.map(i => {
        return {
          ...i, value: Number(i.value)
        }
      });

      resolve('');
    });
  });
}

/** 初始化 **/
onMounted(() => {
  loadDictData().then(() => {
    getList();
  });
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
