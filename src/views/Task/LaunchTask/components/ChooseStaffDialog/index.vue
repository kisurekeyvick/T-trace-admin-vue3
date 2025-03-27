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
          <DeptTree @node-click="handleDeptNodeClick" />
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
            <!-- <el-form-item label="状态" prop="status">
              <el-select
                v-model="queryParams.status"
                placeholder="用户状态"
                clearable
                class="!w-240px"
              >
                <el-option
                  v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item> -->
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
            <template v-if="multipleSelection.length > 0">
              <template v-for="(selectPerson, index) in multipleSelection" :key="selectPerson.id">
                  <el-tag 
                    type="success" 
                    class="table-head_tagItem"
                    closable
                    @close="handleCloseSelectPerson(index)"
                  >{{ selectPerson?.nickname }}</el-tag>
              </template>
            </template>
            <template v-else>
              <el-tag type="info">-- 未选择 --</el-tag>
            </template>
          </div>

          <el-table 
            v-loading="loading" 
            :data="list"
            @selection-change="handleSelectionChange"
            ref="multipleTableRef"
            row-key="id"
          >
            <el-table-column align="left" type="selection" width="55" />
            <el-table-column label="用户编号" align="center" key="id" prop="id" />
            <el-table-column
              label="用户名称"
              align="center"
              prop="username"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              label="用户昵称"
              align="center"
              prop="nickname"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              label="部门"
              align="center"
              key="deptName"
              prop="deptName"
              :show-overflow-tooltip="true"
            />
            <el-table-column label="手机号码" align="center" prop="mobile" width="120" />
            <!-- <el-table-column label="状态" key="status">
              <template #default="scope">
                <el-switch
                  v-model="scope.row.status"
                  :active-value="0"
                  :inactive-value="1"
                  @change="handleStatusChange(scope.row)"
                />
              </template>
            </el-table-column> -->
            <el-table-column
              label="创建时间"
              align="center"
              prop="createTime"
              :formatter="dateFormatter"
              width="180"
            />
          </el-table>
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
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict';
import { dateFormatter } from '@/utils/formatTime';
import { CommonStatusEnum } from '@/utils/constants';
import * as UserApi from '@/api/system/user';
import dayjs from 'dayjs';
import { ElTable } from 'element-plus';
import defaultUserAvatar from '@/assets/imgs/defaultUserAvatar.png';
import { pick } from 'lodash-es';
import DeptTree from '@/views/system/user/DeptTree.vue';

const message = useMessage();
const { t } = useI18n() // 国际化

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

const multipleTableRef = ref<InstanceType<typeof ElTable>>()

/** 传递的参数 */
const props = defineProps<{
  choosedPersonList?: any
  title?: string
  min?: number
  max?: number
}>();

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @desc table多选
 */
const multipleSelection = ref<any[]>([])
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
  console.log('val', val)
}

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 移除选择的人员
 */
const handleCloseSelectPerson = (index: number) => {
  multipleSelection.value.splice(index, 1);
}

/** 查询列表 */
const getList = async () => {
  const choosedIdList = (props.choosedPersonList || []).map(i => i.id);

  return new Promise( async (resolve, reject) => {
    loading.value = true
    try {
      const data = await UserApi.getUserPage(queryParams)
      
      list.value = data.list.map(item => {
        return {
          ...item,
        }
      });

      nextTick(() => {
        list.value.forEach((item: any) => {
          if (choosedIdList.includes(item.id)) {
            multipleTableRef.value?.toggleRowSelection(item, true);
          }
        });
      });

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
 * @desc 人员选择提交
 */
const submit = () => {
  if (multipleSelection.value.length < props?.min) {
    message.warning(`请至少选择${props.min}人`);
    return;
  }

  if (multipleSelection.value.length > props?.max) {
    message.warning(`人员选择不可超过${props.max}人`);
    return;
  }

  const result = multipleSelection.value.map(item => ({
    ...item
  }));

  emit('complete', result);
}

const initRowSelection = () => {
  const choosedList = props.choosedPersonList;
  multipleSelection.value = choosedList;
}

/** 初始化 **/
onMounted(() => {
  getList().then(() => {
    initRowSelection();
  });
})
</script>
<script lang="ts">
export default { name: 'ChooseStaffDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>