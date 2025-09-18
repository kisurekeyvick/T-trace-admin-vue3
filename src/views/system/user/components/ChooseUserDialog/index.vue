<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1350"
    @close="cancel()"
  >
    <el-row :gutter="20">
      <el-col :span="6" :xs="24">
        <ContentWrap class="h-1/1">
          <DeptTree 
            :checkedKeys="defaultTreeDeptsChecked"  
            @node-click="handleDeptNodeClick" />
        </ContentWrap>
      </el-col>

      <el-col :span="18" :xs="24">
        <!-- 搜索 -->
        <ContentWrap>
          <el-form
            class="-mb-15px"
            :model="queryParams"
            ref="queryFormRef"
            :inline="true"
            label-width="68px"
          >
            <el-form-item label="用户名称" prop="username">
              <el-input
                v-model="queryParams.username"
                placeholder="请输入用户名称"
                clearable
                @keyup.enter="handleQuery"
                class="!w-240px"
              />
            </el-form-item>
            <el-form-item label="手机号码" prop="mobile">
              <el-input
                v-model="queryParams.mobile"
                placeholder="请输入手机号码"
                clearable
                @keyup.enter="handleQuery"
                class="!w-240px"
              />
            </el-form-item>
            <el-form-item label="创建时间" prop="createTime">
              <el-date-picker
                v-model="queryParams.createTime"
                value-format="YYYY-MM-DD HH:mm:ss"
                type="datetimerange"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                class="!w-240px"
              />
            </el-form-item>
            <el-form-item>
              <el-button @click="handleQuery"><Icon icon="ep:search" />搜索</el-button>
              <el-button @click="resetQuery"><Icon icon="ep:refresh" />重置</el-button>
            </el-form-item>
          </el-form>
        </ContentWrap>

        <ContentWrap>
          <div class="table-head">
            <span>当前选择人员：</span>

            <template v-if="multiple">
              <!-- 多选 -->
              <template v-if="multipleSelection.length > 0">
                <template v-for="(selectPerson, index) in multipleSelection" :key="selectPerson.id">
                    <el-tag 
                      type="success" 
                      class="table-head_tagItem"
                      closable
                      @close="handleClearSelectUser(index)"
                    >{{ selectPerson?.nickname }}</el-tag>
                </template>
              </template>
              <template v-else>
                <el-tag type="info">-- 未选择 --</el-tag>
              </template>
            </template>
            <template v-else>
              <!-- 单选 -->
              <template v-if="selectedUser">
                <el-tag 
                  type="success" 
                  class="table-head_tagItem"
                  closable
                  @close="handleClearSelectUser(-1)"
                >{{ selectedUser?.nickname }}</el-tag>
              </template>
              <template v-else>
                <el-tag type="info">-- 未选择 --</el-tag>
              </template>
            </template>
          </div>

          <template v-if="multiple">
            <!-- 多选 -->
            <el-table 
              v-loading="loading" 
              :data="list"
              @selection-change="handleSelectionChange"
              ref="multipleTableRef"
              row-key="id"
            >
              <el-table-column align="left" type="selection" width="55" />
              <el-table-column label="用户编号" align="center" key="id" prop="id" />
              <el-table-column label="用户名称" align="center" prop="username" :show-overflow-tooltip="true" />
              <el-table-column label="用户昵称" align="center" prop="nickname" :show-overflow-tooltip="true" />
              <el-table-column label="部门" align="center" key="deptName" prop="deptName" flow-tooltip="true" />
              <el-table-column label="手机号码" align="center" prop="mobile" width="120" />
              <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
            </el-table>
          </template>
          <template v-else>
            <!-- 单选 -->
            <el-table 
              v-loading="loading" 
              :data="list"
              ref="radioTableRef"
              row-key="id"
            >
              <el-table-column type="selection" fixed width="40">
                <template #default="scope">
                  <el-radio 
                    class="radioTableControl"
                    v-model="radio" 
                    :label="scope.$index" 
                    @change="handleRadioChange(scope.$index, scope.row)" 
                  />
                </template>
              </el-table-column>
              <el-table-column label="用户编号" align="center" key="id" prop="id" />
              <el-table-column label="用户名称" align="center" prop="username" :show-overflow-tooltip="true" />
              <el-table-column label="用户昵称" align="center" prop="nickname" :show-overflow-tooltip="true" />
              <el-table-column label="部门" align="center" key="deptName" prop="deptName" flow-tooltip="true" />
              <el-table-column label="手机号码" align="center" prop="mobile" width="120" />
              <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
            </el-table>
          </template>
          
          <Pagination
            :total="total"
            v-model:page="queryParams.pageNo"
            v-model:limit="queryParams.pageSize"
            @pagination="getList"
          />
        </ContentWrap>
      </el-col>
    </el-row>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="loading" type="primary" @click="submit()">完成选择</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, nextTick, onMounted, watch
} from 'vue';
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict';
import { dateFormatter } from '@/utils/formatTime';
import { CommonStatusEnum } from '@/utils/constants';
import * as UserApi from '@/api/system/user';
import { ElTable } from 'element-plus';
import { cloneDeep } from 'lodash-es';
import DeptTree from '@/views/system/user/DeptTree.vue';

const message = useMessage();

/** 表单数据 */
const dialogVisible = ref<boolean>(true);

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  username: undefined,
  mobile: undefined,
  status: 0,
  deptId: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单

/** 传递的参数 */
const defaultTreeDeptsChecked = ref<number[]>([])
const props = defineProps<{
  choosedPerson?: any
  title?: string
  multiple?: boolean
  range?: {
    max: number
    min: number
  }
  searchParams?: any
}>();

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @function
 * @desc 单选
 */
const radio = ref('');
const selectedUser = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedUser.value = cloneDeep(row);
}

/**
 * @desc table多选
 */
const multipleSelection = ref<any[]>([])
const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
}

/** 查询列表 */
const getList = async () => {
  return new Promise( async (resolve) => {
    loading.value = true
    try {
      const data = await UserApi.getUserPage(queryParams)
      
      list.value = data.list.map((item, index) => {
        if (!props.multiple && selectedUser.value && selectedUser.value.id === item.id) {
          radio.value = index;
        }

        return {
          ...item,
        }
      });

      if (props.multiple) {
        nextTick(() => {
          const choosedIdList = (props.choosedPerson || []).map(i => i.id);

          list.value.forEach((item: any) => {
            if (choosedIdList.includes(item.id)) {
              multipleTableRef.value?.toggleRowSelection(item, true);
            }
          });
        });
      }

      total.value = data.total;
    } finally {
      loading.value = false;
      resolve('');
    }
  });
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

/** 处理部门被点击 */
const handleDeptNodeClick = async (row) => {
  queryParams.deptId = row.id
  await getList()
}

/**
 * @function
 * @desc 移除选择的人员
 */
const handleClearSelectUser = (index: number) => {
  if (props.multiple) {
    /** 多选 */
    multipleSelection.value.splice(index, 1);
  } else {
    /** 单选 */
    selectedUser.value = null;
    radio.value = '';
  }
}

/**
 * @function
 * @desc 初始化查询参数
 */
const initQueryParams = () => {
  if (props.searchParams) {
    Object.assign(queryParams, {
      ...props.searchParams
    });

    const { deptId } = props.searchParams;
    defaultTreeDeptsChecked.value = [Number(deptId)];
  }
}

watch(() => props.choosedPerson, (choosedPerson) => {
  if (choosedPerson && !props.multiple) {
    /** 单选 */
    selectedUser.value = choosedPerson;
  } else if (Array.isArray(choosedPerson) && props.multiple) {
    /** 多选 */
    multipleSelection.value = choosedPerson;
  }
}, { immediate: true })

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 多选提交
 */
const submitByMultiple = () => {
  if (multipleSelection.value.length === 0) {
    message.warning(`请选择至少一个`);
    return;
  }

  if (props.range) {
    const { min, max } = props.range;
    if (multipleSelection.value.length < min) {
      message.warning(`请至少选择${min}个`);
      return;
    }

    if (multipleSelection.value.length > max) {
      message.warning(`不可超过${max}个`);
      return;
    }
  }

  emit('complete', cloneDeep(multipleSelection.value));
}

/**
 * @function
 * @desc 单选
 */
const submitBySingle = () => {
  if (!selectedUser.value) {
    message.warning(`请选择一个人员`);
    return;
  }

  emit('complete', cloneDeep(selectedUser.value));
}

/**
 * @function
 * @desc 人员选择提交
 */
const submit = () => {
  if (props.multiple) {
    submitByMultiple();
  } else {
    submitBySingle();
  }
}

/** 初始化 **/
onMounted(() => {
  initQueryParams();
  getList();
})
</script>
<script lang="ts">
export default { name: 'ChooseUserDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>