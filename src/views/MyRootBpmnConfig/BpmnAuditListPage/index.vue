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
      <el-form-item label="" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入任务名称"
        />
      </el-form-item>

      <template v-if="Array.isArray(processOptions) && processOptions.length > 0">
        <el-form-item label="" prop="bpmnProcess">
          <el-tree-select 
            v-model="queryParams.bpmnProcess" 
            :data="processOptions"
            :check-strictly="true"
            class="!w-240px"
            placeholder="请选择"
          />
        </el-form-item>
      </template>
      
      <!-- <template v-if="Array.isArray(categoryGroupList) && categoryGroupList.length > 0"> 
        <el-form-item label="" prop="category">
          <el-select 
            v-model="queryParams.category" 
            clearable 
            class="!w-240px" 
            placeholder="请选择流程"
          >
            <el-option
              v-for="dict in categoryGroupList"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
      </template>

      <template v-if="Array.isArray(processDefinitionKeyList) && processDefinitionKeyList.length > 0"> 
        <el-form-item label="" prop="processDefinitionKey">
          <el-select 
            v-model="queryParams.processDefinitionKey" 
            clearable 
            class="!w-240px" 
            placeholder="请选择流程"
          >
            <el-option
              v-for="dict in processDefinitionKeyList"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
      </template> -->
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

      <template v-if="showAdvancedFilter">
        <el-form-item label="" prop="category" class="absolute right-130px">
          <el-select
            v-model="queryParams.category"
            placeholder="请选择流程分类"
            clearable
            class="!w-155px"
            @change="handleQuery"
          >
            <el-option
              v-for="category in categoryList"
              :key="category.code"
              :label="category.name"
              :value="category.code"
            />
          </el-select>
        </el-form-item>
        <!-- 高级筛选 -->
        <el-form-item class="absolute right-0">
          <el-popover
            :visible="showPopover"
            persistent
            :width="400"
            :show-arrow="false"
            placement="bottom-end"
          >
            <template #reference>
              <el-button @click="showPopover = !showPopover">
                <Icon icon="ep:plus" class="mr-5px" />高级筛选
              </el-button>
            </template>
            <el-form-item
              label="所属流程"
              class="font-bold"
              label-position="top"
              prop="processDefinitionKey"
            >
              <el-select
                v-model="queryParams.processDefinitionKey"
                placeholder="请选择流程定义"
                clearable
                @change="handleQuery"
                class="!w-390px"
              >
                <el-option
                  v-for="item in processDefinitionList"
                  :key="item.key"
                  :label="item.name"
                  :value="item.key"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="发起时间" class="font-bold" label-position="top" prop="createTime">
              <el-date-picker
                v-model="queryParams.createTime"
                value-format="YYYY-MM-DD HH:mm:ss"
                type="daterange"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
                class="w-240px!"
              />
            </el-form-item>
            <el-form-item class="font-bold" label-position="top">
              <div class="flex justify-end w-full">
                <el-button @click="resetQuery">清空</el-button>
                <el-button @click="showPopover = false">取消</el-button>
                <el-button type="primary" @click="handleQuery">确认</el-button>
              </div>
            </el-form-item>
          </el-popover>
        </el-form-item>
      </template>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" stripe :data="list">
      <el-table-column align="left" min-width="200" label="流程" prop="processInstance.name" width="180" />
      <!-- <el-table-column label="摘要" min-width="200" show-overflow-tooltip prop="processInstance.summary" width="180">
        <template #default="scope">
          <div
            class="flex flex-col whiteSpace"
            v-if="scope.row.processInstance.summary && scope.row.processInstance.summary.length > 0"
          >
            {{ buildProcessInstanceSummary(scope.row.processInstance.summary) }}
          </div>
        </template>
      </el-table-column> -->
      <el-table-column
        align="left"
        label="发起人"
        prop="processInstance.startUser.nickname"
        min-width="150"
      />
      <el-table-column
        :formatter="dateFormatter"
        align="left"
        label="发起时间"
        prop="createTime"
        width="180"
      />
      <el-table-column align="left" label="当前任务" prop="name" min-width="200" show-overflow-tooltip />
      <el-table-column
        :formatter="dateFormatter"
        align="left"
        label="任务时间"
        prop="createTime"
        width="180"
      />
      <el-table-column
        align="left"
        label="流程编号"
        min-width="250"
        prop="processInstanceId"
        :show-overflow-tooltip="true"
      />
      <el-table-column align="left" label="任务编号" min-width="250" prop="id" :show-overflow-tooltip="true" />
      <el-table-column align="left" label="操作" fixed="right" width="80">
        <template #default="scope">
          <el-button link type="primary" @click="handleAudit(scope.row)">办理</el-button>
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
import { dateFormatter } from '@/utils/formatTime'
import * as TaskApi from '@/api/bpm/task'
import { CategoryApi, CategoryVO } from '@/api/bpm/category'
import * as DefinitionApi from '@/api/bpm/definition';
import type { IProcessOption } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
import { cloneDeep, omit } from 'lodash-es';

defineOptions({ name: 'BpmTodoTask' })

const { push } = useRouter() // 路由

/** 传递的参数 */
const props = defineProps<{
  processOptions: IProcessOption[]
  defaultCategory: string
  showAdvancedFilter?: boolean
}>();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const processDefinitionList = ref<any[]>([]) // 流程定义列表
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  bpmnProcess: props.defaultCategory || '',
  processDefinitionKey: '',
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const categoryList = ref<CategoryVO[]>([]) // 流程分类列表
const showPopover = ref(false) // 高级筛选是否展示

const buildProcessInstanceSummary = (list: any[]) => {
  return (list || []).map(i => `${i.key}:${i.value}`).join('、');
}

/**
 * @function
 * @desc 获取查询条件
 */
const getQueryCategoryInfo = () => {
  const processOptions = props.processOptions || [];
  if (Array.isArray(processOptions) && processOptions.length === 0) {
    return {
      category: props.defaultCategory
    };
  }

  const { bpmnProcess } = queryParams;
  console.log('processOptions', props.processOptions)
  
  let target: any = null;
  const loopNode = (opt: IProcessOption) => {
    if (opt.value === bpmnProcess && !target) {
      target = cloneDeep(opt);
    } else if (!target) {
      if (Array.isArray(opt.children) && opt.children.length > 0) {
        opt.children.forEach(child => loopNode(child));
      }
    }
  }

  props.processOptions.forEach(item => loopNode(item));

  if (target) {
    const { value, parentValue, type } = target as IProcessOption;
    if (type === 'category') {
      return {
        category: value,
        processDefinitionKey: '',
      }
    } else if (type === 'processDefinitionKey') {
      return {
        category: parentValue,
        processDefinitionKey: value
      }
    } else {
      return {}
    }
  }

  return {}
}

/** 查询任务列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await TaskApi.getTaskTodoPage({
      ...omit(queryParams, ['bpmnProcess']),
      ...getQueryCategoryInfo()
    })
    list.value = data.list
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

/** 处理审批按钮 */
const handleAudit = (row: any) => {
  const { processDefinitionKey } = getQueryCategoryInfo();

  push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: row.processInstance.id,
      taskId: row.id,
      ...processDefinitionKey && {
        processDefinitionKey: processDefinitionKey
      }
    }
  })
}

/** 初始化 **/
onMounted(async () => {
  await getList()
  categoryList.value = await CategoryApi.getCategorySimpleList()
  // 获取流程定义列表
  processDefinitionList.value = await DefinitionApi.getSimpleProcessDefinitionList()
  console.log('processDefinitionList', processDefinitionList)
})
</script>
<script lang="ts">
export default { name: 'BpmnAuditListPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
