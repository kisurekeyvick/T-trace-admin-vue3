<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1250"
    @close="cancel()"
  >
    <ContentWrap>
      <!-- 搜索工作栏 -->
      <el-form
        ref="queryFormRef"
        :inline="true"
        :model="queryParams"
        class="-mb-15px"
        label-width="68px"
      >
        <el-form-item label="工号" prop="code">
          <el-input
            v-model="queryParams.code"
            class="!w-240px"
            clearable
            placeholder="请输入"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input
            v-model="queryParams.name"
            class="!w-240px"
            clearable
            placeholder="请输入"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="角色" prop="roleId">
          <el-select 
            v-model="queryParams.roleId" 
            class="!w-240px" clearable placeholder="请选择">
            <el-option
              v-for="dict in roleOptions"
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
        </el-form-item>
      </el-form>
    </ContentWrap>

    <!-- 列表 -->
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
              >{{ selectPerson?.name }}</el-tag>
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
        <el-table-column align="left" fixed width="180" label="姓名" prop="name" >
          <template #default="scope">
            <div class="user-info">
              <span class="user-avatar">
                <template v-if="scope.row.avatar">
                  <img alt="头像" :src="scope.row.avatar" />
                </template>
                <template v-else>
                  <img alt="头像" :src="defaultUserAvatar" />
                </template>
              </span>
              <span>{{ scope.row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column align="left" label="工号" prop="code" />
        <el-table-column align="left" width="120" label="手机号" prop="phone" />
        <el-table-column align="left" min-width="200" label="邮箱" prop="email" />
        <el-table-column align="left" label="角色" prop="roleFormat" />
        <el-table-column align="left" label="资质" prop="certification" />
        <el-table-column align="left" width="80" label="状态" prop="statusFormat" />
      </el-table>

      <!-- 分页 -->
      <Pagination
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNo"
        :total="total"
        @pagination="getList"
      />
    </ContentWrap>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="loading" type="primary" @click="submit()">完成选择</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as apis from '@/api/organization/staff/index';
import dayjs from 'dayjs';
import { ElTable } from 'element-plus';
import defaultUserAvatar from '@/assets/imgs/defaultUserAvatar.png';
import { cloneDeep, pick } from 'lodash-es';
const message = useMessage();

/** 表单数据 */
const dialogVisible = ref<boolean>(true);

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  code: '',
  name: '',
  roleId: '',
  status: '',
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

/** 角色选项 */
const roleOptions = ref<Array<{ label: string; value: string }>>([]);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 人员表单上传 */
const importProps = ref<{
  show: boolean
}>({ show: false });

/** 员工表单弹窗 */
const staffFormProps = ref<{
  show: boolean
  record: any
  title: string
  action: 'add' | 'edit'
}>({
  show: false,
  record: null,
  title: '',
  action: 'add'
});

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
      const { code, name, roleId } = queryParams;
      const payload = {
        ...pick(queryParams, ['pageNo', 'pageSize']),
        code, name, roleId, 
        status: 0
      };
      const { list: dataList, total: totalValue } = await apis.getStaffList(payload);
      
      list.value = dataList.map(item => {
        const roleTarget = roleOptions.value.find(i => i.value === item.roleId);
        return {
          ...item,
          statusFormat: '启用',
          roleFormat: roleTarget ? roleTarget.label : item.roleId,
          createTimeFormat: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm') : '-'
        }
      });

      nextTick(() => {
        list.value.forEach(item => {
          if (choosedIdList.includes(item.id)) {
            multipleTableRef.value?.toggleRowSelection(item, true);
          }
        });
      });

      total.value = totalValue;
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

/**
 * @function
 * @desc 加载角色列表
 */
const loadRoleList = () => {
  return new Promise((resolve, reject) => {
    apis.getUserRole().then(res => {
      const { list } = res;
      const result = (list || []).map(item => ({
        label: item.name,
        value: item.id //item.code
      }));
      roleOptions.value = result;

      resolve('');
    });
  });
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
  loadRoleList().then(() => {
    getList().then(() => {
      initRowSelection();
    });
  });
})
</script>
<script lang="ts">
export default { name: 'ChooseStaffDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>