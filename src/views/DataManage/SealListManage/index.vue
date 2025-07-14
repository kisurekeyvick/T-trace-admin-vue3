<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item label="印章名称" prop="sealName">
        <el-input
          v-model="queryParams.sealName"
          class="!w-240px"
          clearable
          placeholder="请输入印章名称"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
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
          @click="handleFormAction('add')"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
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
      <el-table-column align="left" fixed width="80" label="印章编号" prop="id" />
      <el-table-column align="left" fixed width="200" show-overflow-tooltip label="印章名称" prop="sealName" />
      <el-table-column align="left" min-width="150" label="印章类型"  prop="sealType">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.Seal_Type" :value="scope.row.sealType" />
        </template>
      </el-table-column>

      <!-- 图片列：增加点击预览 -->
      <el-table-column align="left" min-width="100" label="图片" prop="finalSealImagePath">
        <template #default="scope">
          <div style="cursor:pointer;display:inline-block;" @click="handlePreviewImage(scope.row.finalSealImagePath)">
            <el-image 
              style="width: 50px; height: 50px"
              :src="scope.row.finalSealImagePath"
              fit="fill"
              preview-teleported="false"
              :preview-src-list="[]"
            />
          </div>
        </template>
      </el-table-column>

      <el-table-column align="left" min-width="150"  label="图片尺寸（像素）" prop="sealImageSize" />
      <el-table-column align="left" min-width="150"  label="保管人员" prop="sealKeeperName" />
      <!-- <el-table-column align="left" label="归属部门" prop="departMentList" /> -->
      <el-table-column align="left" width="350" show-overflow-tooltip label="描述" prop="description" />
      <el-table-column label="状态" align="center" prop="status">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="left"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        width="110px"
      >
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleFormAction('edit', scope.row)"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleFormAction('delete', scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <template v-if="sealFormProps.show">
      <SealFormDialog 
        :record="sealFormProps.record"
        :title="sealFormProps.title"
        :action="sealFormProps.action"
        :deptList="deptList"
        @close="handleFormAction('close')"
        @complete="handleCompleteSealForm"
      />
    </template>

    <!-- 图片预览弹窗 -->
    <el-dialog v-model="previewDialogVisible" width="auto" :close-on-click-modal="true" :show-close="true" title="印章预览" align-center>
      <div style="background:#fff; padding:16px; display:flex; justify-content:center; align-items:center;">
        <el-image 
          :src="previewImageUrl"
          fit="contain"
          style="max-width: 10vw; max-height: 20vh; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.15);" 
        />
      </div>
    </el-dialog>
  </ContentWrap>
</template>

<script lang="ts" setup>
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict';
import { dateFormatter } from '@/utils/formatTime';
import * as apis from '@/api/data/dataSeal/index';
import * as DeptApi from '@/api/system/dept'
import { cloneDeep } from 'lodash-es';
import { defaultProps, handleTree } from '@/utils/tree'
import SealFormDialog from './components/SealFormDialog/index.vue';
import { getFileFullPath } from '@/utils/common';

const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const list = ref<any[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  sealName: undefined,
  status: undefined,
})

const queryFormRef = ref();

/** 图片预览弹窗相关 */
const previewDialogVisible = ref(false)
const previewImageUrl = ref('')

/** 处理图片预览点击 */
function handlePreviewImage(url: string) {
  previewImageUrl.value = url
  previewDialogVisible.value = true
}

/** 部门 */
const deptList = ref<Tree[]>([]) 

/** 弹窗 */
const sealFormProps = ref<{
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
    const data = await apis.getSealManagePage(queryParams)
    list.value = data.list.map(i => {
      const { sealHeight, sealWidth, sealImagePath } = i;
      const finalSealImagePath = sealImagePath ? getFileFullPath(sealImagePath) : sealImagePath;
      return {
        ...i,
        finalSealImagePath,
        sealImageSize: `${sealWidth}px*${sealHeight}px`
      }
    })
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

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await apis.deleteSealManage(id)
    message.success('删除成功')
    // 刷新列表
    await getList()
  } catch {}
}

/**
 * @function
 * @desc 表单操作
 */
const handleFormAction = (action: 'add' | 'edit' | 'delete' | 'close', record?: any) => {
  if (action === 'add') {
    /** 新增 */
    sealFormProps.value = {
      show: true,
      title: '新增印章',
      record: null,
      action: 'add'
    };
  } else if (action === 'edit') {
    /** 编辑 */
    sealFormProps.value = {
      show: true,
      title: '编辑印章',
      record: cloneDeep(record),
      action: 'edit'
    };
  } else if (action === 'delete') {
    /** 删除 */
    handleDelete(record.id);
  } else if (action === 'close') {
    /** 关闭弹窗 */
    sealFormProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成印章操作
 */
const handleCompleteSealForm = () => {
  handleFormAction('close');
  handleQuery();
}

/**
 * @function
 * @desc 加载部门
//  */
// const loadDeptList = async () => {
//   return new Promise((resolve) => {
//     DeptApi.getSimpleDeptList().then(res => {
//       deptList.value = handleTree(res);
//       resolve('');
//     })
//   });
// }

/** 初始化 **/
onMounted(() => {
  // loadDeptList().then(() => {
  //   getList();
  // });

  getList();
})
</script>
