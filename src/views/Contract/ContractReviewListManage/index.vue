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
      <el-form-item label="项目名称" prop="projectName">
        <el-input
          v-model="queryParams.projectName"
          class="!w-240px"
          clearable
          placeholder="请输入项目名称"
        />
      </el-form-item>
      <!-- <el-form-item label="项目编号" prop="projectCode">
        <el-input
          v-model="queryParams.projectCode"
          class="!w-240px"
          clearable
          placeholder="请输入项目编号"
        />
      </el-form-item> -->
      <el-form-item label="合同编号" prop="contractNo">
        <el-input
          v-model="queryParams.contractNo"
          class="!w-240px"
          clearable
          placeholder="请输入合同编号"
        />
      </el-form-item>
      <el-form-item label="计划开展时间" prop="planStartTime">
        <el-date-picker
          class="!w-240px"
          v-model="queryParams.planStartTime"
          type="daterange"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD"
          date-format="YYYY/MM/DD ddd"
          time-format="A hh:mm:ss"
        />
      </el-form-item>
      <el-form-item label="评审时间" prop="reviewTime">
        <el-date-picker
          class="!w-240px"
          v-model="queryParams.time"
          type="daterange"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD"
          date-format="YYYY/MM/DD ddd"
          time-format="A hh:mm:ss"
        />
      </el-form-item>
      <el-form-item label="评审状态" prop="status">
        <el-select 
          v-model="queryParams.status" 
          clearable 
          class="!w-240px" 
          placeholder="请选择评审状态">
          <el-option
            v-for="dict in statusOptions"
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
          type="primary"
          plain
          @click="contractPreviewFormAction('add')">
          <Icon class="mr-5px" icon="ep:plus" />
          新增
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
      <el-table-column align="left" min-width="200" label="项目名称" show-overflow-tooltip prop="projectName" />
      <!-- <el-table-column align="left" min-width="200" label="项目编号" show-overflow-tooltip prop="projectCode" /> -->
      <el-table-column align="left" min-width="200" label="合同编号" show-overflow-tooltip prop="contractNo" />
      <el-table-column align="left" width="150" label="计划开展时间" prop="planStartTimeFormat" />
      <el-table-column align="left" width="150" label="评审时间" prop="reviewTimeFormat" />
      <el-table-column align="left" min-width="120" label="评审状态" prop="statusFormat">
        <template #default="scope">
          <template v-if="scope.row.statusFormat">
            <el-tag 
              :type="scope.row.statusTag">
              {{ scope.row.statusFormat }}
            </el-tag>
          </template>
        </template>
      </el-table-column>
      <el-table-column min-width="250" align="left" label="备注" prop="remark" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        :width="operationWidthRef"
      >
        <template #default="scope">
          <!-- <el-button link type="success" @click="contractPreviewFormAction('view', scope.row)">查看</el-button> -->

          <el-button link type="success" @click="contractPreviewFormAction('download', scope.row)">下载</el-button>

          <template v-if="canShowEdit(scope.row)">
            <el-button link type="primary" size="small" @click="contractPreviewFormAction('edit', scope.row)">
              编辑
            </el-button>
          </template>

          <template v-if="canShowLaunchAudit(scope.row)">
            <el-button link type="success" size="small" @click="launchAudit(scope.row)">
              发起审核
            </el-button>
          </template>

          <template v-if="canShowDelete(scope.row)">
            <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
              删除
            </el-button>
          </template>

          <!-- <el-dropdown
            @command="(command) => handleCommand(command, scope.row)"
          >
            <el-button type="primary" link size="small" class="moreBtn">
              <Icon icon="ep:d-arrow-right" :size="12" /> 
              更多
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  command="view"
                >
                  查看
                </el-dropdown-item>
                <el-dropdown-item
                  command="download"
                >
                  下载合同评审
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown> -->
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
import * as apis from '@/api/contract/contractReview/index';
import dayjs from 'dayjs';
import { cloneDeep, omit } from 'lodash-es';
import download from '@/utils/download';
import { ElMessage } from 'element-plus'
import { canShowEdit, canShowDelete, canShowLaunchAudit, statusList, 
  getStatusOptions, getFixdOperationWidth
} from './config';
import type { IListItem } from './config';

const message = useMessage();
const router = useRouter();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  projectName: '',
  projectCode: '',
  contractNo: '',
  planStartTime: [],
  reviewTime: []
});

const queryFormRef = ref() // 搜索的表单

const statusOptions = ref<any[]>(getStatusOptions());

const operationWidthRef = ref<number>(100);

/** 导出的加载中 */
const exportLoading = ref(false);

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

const getTimeQuery = ({ time, fields }: { time: any, fields: string[] }) => {
  if (Array.isArray(time) && time.length > 0) {
    const [ start, end ] = time;
    const startTime = dayjs(new Date(start)).format('YYYY-MM-DD 00:00:00');
    const endTime = dayjs(new Date(end)).format('YYYY-MM-DD 23:59:59');
    return {
      [fields[0]]: startTime,
      [fields[1]]: endTime,
    };
  } else {
    return {};
  }
}

/** 查询列表 */
const getList = async () => {
  loading.value = true;

  const timePayload = {
    ...getTimeQuery({
      time: queryParams.planStartTime,
      fields: ['planStartTimeStart', 'planStartTimeEnd'],
    }),
    ...getTimeQuery({
      time: queryParams.reviewTime,
      fields: ['reviewTimeStart', 'reviewTimeEnd'],
    }),
  }

  const payload = {
    ...omit(queryParams, ['planStartTime', 'reviewTime']),
    ...timePayload
  };
  const { list: dataList, total: totalValue } = await apis.getContractReviewList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map(item => {
    const { planStartTime, reviewTime, status } = item;
    return {
      ...item,
      statusFormat: statusList[status]?.label || '',
      statusTag: statusList[status]?.tagType || 'info',
      planStartTimeFormat: planStartTime ? dayjs(planStartTime).format('YYYY-MM-DD') : '-',
      reviewTimeFormat: reviewTime ? dayjs(reviewTime).format('YYYY-MM-DD') : '-',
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
    await message.confirm(`是否确认删除 "${record.projectName}" ?`, '提示');
    
    apis.deleteContractReview(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/**
 * @function
 * @desc 合同评审操作
 */
const contractPreviewFormAction = async (action: 'add' | 'edit' | 'view' | 'download', record?: any) => {
  if (action === 'download') {
    /** 下载合同 */
    const messageInstance = ElMessage({
      message: h('p', { style: 'line-height: 1; font-size: 14px' }, [
        h('span', null, '文件正在下载中......'),
      ]),
      duration: 0
    });
    const data = await apis.getContractReviewFile({ id: record.id }).finally(() => {
      messageInstance.close();
    });;
    download.pdf(data,'合同评审表.pdf');
  } else {
    const getUrl = () => {
      let url = `/sale/contract/contractReviewFormPage?action=${action}`;

      if (['edit', 'view'].includes(action)) {
        url += `&formId=${record.id}`;
      }

      return url;
    }
    router.push(getUrl());
  }
}

/**
 * @function
 * @desc 更多操作
 */
const handleCommand = (command: string, record: any) => {
  switch (command) {
    case 'download':
      contractPreviewFormAction('download', record)
      break
    case 'view':
      contractPreviewFormAction('view', record);
      break
    default:
      break
  }
}

/**
 * @function
 * @desc 发起审核
 */
const launchAudit = (record) => {
  apis.submitContractReview({ id: record.id }).then((res) => {
    if (res) {
      message.success('发起审核成功');
      handleQuery();
    }
  })
}

/** 初始化 **/
onMounted(() => {
  getList();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>