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
      <el-form-item label="状态" prop="status">
        <el-select 
          v-model="queryParams.status" 
          class="!w-240px" clearable placeholder="请选择">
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
        <el-button @click="handleAdd">
          <Icon class="mr-5px" icon="ep:plus" />
          新增人员
        </el-button>
        <el-button @click="toggleShowImportDialog(true)">
          <Icon class="mr-5px" icon="ep:upload" />
          导入人员
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table 
      v-loading="loading"
      :data="list"
    >
      <el-table-column align="left" fixed width="180" label="姓名" prop="name" >
        <template #default="scope">
          <div class="user-info">
            <span class="user-avatar">
              <template v-if="scope.row.avatar">
                <img alt="头像" :src="formatAvatarUrl(scope.row.avatar)" />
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
      <el-table-column align="left" label="账号" prop="account" />
      <el-table-column align="left" width="120" label="手机号" prop="phone" />
      <el-table-column align="left" min-width="200" label="邮箱" prop="email" />
      <el-table-column align="left" label="角色" prop="roleFormat" />
      <el-table-column align="left" label="资质" prop="certification" />
      <el-table-column align="left" width="80" label="状态" prop="statusFormat" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="140"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
            编辑
          </el-button>
          <!-- <template v-if="scope.row.status === 1">
            <el-button link type="success" size="small" @click="toggleUserStatus(scope.row, true)">
              启用
            </el-button>
          </template>
          <template v-else-if="scope.row.status === 0">
            <el-button link type="warning" size="small" @click="toggleUserStatus(scope.row, false)">
              禁用
            </el-button>
          </template> -->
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

    <template v-if="staffFormProps.show">
        <StaffFormDialog 
          :record="staffFormProps.record"
          :title="staffFormProps.title"
          :action="staffFormProps.action"
          :roleOptions="roleOptions"
          :statusOptions="statusOptions"
          @close="handleCancelStaffForm"
          @complete="handleCompleteStaffForm"
        />
    </template>

    <template v-if="importProps.show">
      <StaffImportDialog 
        @close="toggleShowImportDialog(false)"
        @complete="handleCompleteImport"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/organization/staff/index';
import dayjs from 'dayjs';
import defaultUserAvatar from '@/assets/imgs/defaultUserAvatar.png';
import { formatAvatarUrl } from '@/utils/common';
import StaffImportDialog from '@/views/Organization/StaffManage/components/StaffImportDialog/index.vue';
import StaffFormDialog from '@/views/Organization/StaffManage/components/StaffFormDialog/index.vue';
import { cloneDeep, pick } from 'lodash-es';
import type { IListItem } from './config';
const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  code: '',
  name: '',
  roleId: '',
  status: '',
})
const queryFormRef = ref() // 搜索的表单

/** 角色选项 */
const roleOptions = ref<Array<{ label: string; value: string }>>([]);
const statusOptions = ref<Array<{ label: string; value: number }>>([
  { label: '启用', value: 0 },
  { label: '禁用', value: 1 },
]);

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

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { code, name, roleId, status } = queryParams;
    const payload = {
      ...pick(queryParams, ['pageNo', 'pageSize']),
      code, name, roleId, status
    };
    const { list: dataList, total: totalValue } = await apis.getStaffList(payload);
    
    list.value = dataList.map(item => {
      const statusTarget = statusOptions.value.find(i => Number(i.value) === Number(item.status));
      const roleTarget = roleOptions.value.find(i => i.value === item.roleId);
      return {
        ...item,
        statusFormat: statusTarget ? statusTarget.label : '-',
        roleFormat: roleTarget ? roleTarget.label : item.roleId,
        createTimeFormat: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm') : '-'
      }
    });
    total.value = totalValue;
  } finally {
    loading.value = false
  }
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
 * @desc 添加人员
 */
const handleAdd = () => {
  staffFormProps.value = {
    show: true,
    record: null,
    title: '新增人员',
    action: 'add'
  };
}

/**
 * @function
 * @desc 编辑人员
 */
const handleEdit = (record) => {
  staffFormProps.value = {
    show: true,
    record: cloneDeep(record),
    title: '编辑人员',
    action: 'edit'
  };
}

/**
 * @function
 * @desc 取消表单编辑
 */
const handleCancelStaffForm = () => {
  staffFormProps.value.show = false;
}

/**
 * @function
 * @desc 完成人员表单编辑
 */
const handleCompleteStaffForm = () => {
  handleCancelStaffForm();
  getList();
}

/**
 * @function
 * @desc 导入人员
 */
const toggleShowImportDialog = (bool: boolean) => {
  importProps.value.show = bool;
}

/**
 * @function
 * @desc 完成导入
 */
const handleCompleteImport = () => {
  toggleShowImportDialog(false);
  getList();
}

/**
 * @function
 * @desc 用户启用/禁用
 */
// const toggleUserStatus = async (record, bool) => {
//   const messageTxt = `是否确认${bool ? '启用' : '禁用'}${record.name ? record.name : '当前员工'} ?`
//   try {
//     // 删除的二次确认
//     await message.confirm(messageTxt, '提示');
//     const payload = {

//       status: bool ? 0 : 1
//     };
//     apis.updateStaff(record.id).then(() => {
//       message.success('删除成功');
//       getList();
//     });
//   } catch {}
// }

/**
 * @function
 * @desc 删除
 */
 const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 ${record.userName ? record.userName : '当前员工'} ?`, '提示');
    
    apis.deleteStaff(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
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

/** 初始化 **/
onMounted(() => {
  loadRoleList().then(() => {
    getList();
  });
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>