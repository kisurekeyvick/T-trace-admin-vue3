<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1300"
    @close="cancel()"
  >
    <template v-if="action === 'add'">
      <div class="factorMethodOperation">
        <el-button 
          type="primary" 
          :icon="Plus"  
          @click="handleFactorMethodAction('choose')"
        >选择方法因子</el-button>
      </div>
    </template>

    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="0px"
      v-loading="formProps.loading"
    >
      <div class="factorMethodList">
        <el-table 
          :data="formData.factorMethodList"
          border
          max-height="650"
        >
          <el-table-column align="left" fixed width="200" show-overflow-tooltip label="检测因子" prop="detectionFactorName" />
          <el-table-column align="left" min-width="280" show-overflow-tooltip label="检测方法" prop="detectionMethodName" />
          <el-table-column align="left" width="210" label="样品类别" prop="sampleTypeId">
            <template #default="scope">
              <el-tree-select
                v-model="scope.row.sampleTypeId"
                :data="finalSampleTypeOptions"
                check-strictly
                filterable
                :disabled="action === 'edit'"
                :render-after-expand="false"
                style="width: 180px"
              />
            </template>
          </el-table-column>
          <el-table-column align="left" min-width="90" label="是否分析" prop="analysis">
            <template #default="scope">
              <el-switch
                inline-prompt
                v-model="scope.row.analysis"
                active-text="是"
                inactive-text="否"
              />
            </template>
          </el-table-column>
          <el-table-column align="left" width="90" label="分包状态" prop="subcontractingStatus">
            <template #default="scope">
              <el-switch
                inline-prompt
                v-model="scope.row.subcontractingStatus"
                active-value="是"
                inactive-value="否"
                @change="handleSubcontractingStatusChange($event, scope.$index)"
                active-text="是"
                inactive-text="否"
              />
            </template>
          </el-table-column>
          <el-table-column align="left" width="150" label="分包类型" prop="subcontractingType">
            <template #default="scope">
              <template v-if="scope.row.subcontractingStatus === '是'">
                <el-select
                  v-model="scope.row.subcontractingType"
                  clearable placeholder="请选择"
                >
                  <el-option
                    v-for="dict in subcontractingTypeOptions"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </template>
              <template v-else>
                <span>-</span>
              </template>
            </template>
          </el-table-column>
          <el-table-column 
            fixed="right" 
            label="操作" 
            align="center" 
            prop="type"
            width="100"
          >
            <template #default="scope">
              <el-button 
                link 
                type="danger" 
                size="small" 
                @click="handleDelete(scope.$index)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-form>

    <template v-if="action === 'edit'">
      <el-divider content-position="left">因子对应分析方法</el-divider>

      <div class="messageAlert">
        <el-alert title="您可以选择列表项，修改分析方法" type="warning" :closable="false" />
      </div>

      <el-table 
        v-loading="loading"
        :data="factorMethodTableList"
        border
        :row-class-name="tableRowClassName"
        max-height="450"
      >
        <el-table-column align="left" fixed min-width="350" show-overflow-tooltip label="方法因子" prop="name" />
        <el-table-column align="left" fixed min-width="200" label="关联检测因子" show-overflow-tooltip prop="detectionName">
          <template #default="scope">
            <el-tag class="elTag" type="primary">{{ scope.row.detectionName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="left" min-width="400" label="关联检测方法" show-overflow-tooltip prop="detectionMethodName" />
        <el-table-column align="left" min-width="150" label="样品分类" show-overflow-tooltip prop="sampleTypeName" />
        <!-- <el-table-column align="left" width="210" label="样品分类" prop="sampleTypeId">
          <template #default="scope">
            <el-tree-select
              v-model="scope.row.sampleTypeId"
              :data="sampleTypeOptions"
              check-strictly
              filterable
              disabled
              :render-after-expand="false"
              style="width: 180px"
            />
          </template>
        </el-table-column> -->
        <el-table-column 
          fixed="right" 
          label="操作" 
          align="center" 
          prop="type"
          width="100"
        >
          <template #default="scope">
            <el-button 
              link 
              type="primary" 
              size="small" 
              @click="handleChooseFactor(scope.row)"
            >
              选择
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <template v-if="factorMethodProps.show">
      <EntrustFactorMethodChooseDialog 
        :title="factorMethodProps.title"
        :contractMethodList="factorMethodList"
        :choosedMethod="factorMethodProps.choosedMethod"
        :multiple="true"
        :disableFactorIdList="disableFactorIdList"
        @close="handleFactorMethodAction('close')"
        @complete="handleCompleteFactorMethod"
      />
    </template>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button 
          :loading="formProps.loading" 
          :disabled="formData.factorMethodList.length === 0"
          type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { Plus, EditPen, Delete, CircleCheckFilled, CircleCloseFilled } from '@element-plus/icons-vue';
import * as apis from '@/api/entrust/entrustFactor/index';
import * as MallApis from '@/api/quotedPrice/mallList/index';
import EntrustFactorMethodChooseDialog from '../EntrustFactorMethodChooseDialog/index.vue';
import type { FormInstance, FormRules } from 'element-plus';
import { ElTable } from 'element-plus';
import type { IFormData, IOptions } from './config';
import { getInitFormData, getSubcontractingTypeOptions } from './config';
import { cloneDeep } from 'lodash-es';
import { pick } from 'min-dash';
import { ElMessage } from 'element-plus';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  sampleTypeOptions: IOptions
  entrustContractId: string
  factorMethodList: any[]
  choosedFactorIdList: Array<number>
}>();

/** 分包类型 */
const subcontractingTypeOptions = ref<IOptions>(getSubcontractingTypeOptions());
const finalSampleTypeOptions = ref<IOptions>(props.sampleTypeOptions);

/** 弹窗、表单 */
const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  // sampleTypeId: [{  required: true, message: '请选择样品类别', trigger: 'blur' }],
  // subcontractingType: [{  required: true, message: '请选择分包类型', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** 方法因子list */
const loading = ref(false);
const total = ref(0);
const factorMethodTableList = ref<any[]>([]);
const tableRowClassName = ({ row, rowIndex }: {
  row: any
  rowIndex: number
}) => {
  if (Array.isArray(formData.factorMethodList) && formData.factorMethodList[0]) {
    const { detectionFactorName, detectionMethodId } = formData.factorMethodList[0];
    const { detectionFactorName: rowDetectionFactorName, detectionMethodId: rowDetectionMethodId } = row;
    const bool = detectionFactorName === rowDetectionFactorName && detectionMethodId === rowDetectionMethodId;
    if (bool) {
      return 'choosedFactorTableLine'
    } else {
      return '';
    }
  }

  return '';
}

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 方法因子弹窗列表选择 */
const factorMethodProps = ref<{
  show: boolean
  title: string
  choosedMethod: any,
}>({
  show: false,
  title: '',
  choosedMethod: null,
});

/**
 * @function
 * @desc 分包状态发生改变
 */
const handleSubcontractingStatusChange = (value, index) => {
  if (value === '是') {
    formData.factorMethodList[index].subcontractingType = '无能力分包';
  } else {
    formData.factorMethodList[index].subcontractingType = undefined;
  }
}

/**
 * @function
 * @desc 针对方法因子做操作
 */
const handleFactorMethodAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'choose') {
    factorMethodProps.value = {
      show: true,
      title: '选择方法因子',
      choosedMethod: cloneDeep(formData.factorMethodList)
    };
  } else if (action === 'close') {
    factorMethodProps.value.show = false;
  }
}

const disableFactorIdList = computed(() => {
  const curIdList = formData.factorMethodList.map(item => item.detectionFactorId);
  const oldIdLost = [...props.choosedFactorIdList];
  const finalIdList = curIdList.concat(oldIdLost);
  return finalIdList;
})

/**
 * @function
 * @desc 完成选择因子方法
 */
const handleCompleteFactorMethod = (choosedFactorMethod) => {
  handleFactorMethodAction('close');
  if (choosedFactorMethod) {
    const repeatList: string[] = [];
    const oldIdList = formData.factorMethodList.map(i => i.id);
    const newList = choosedFactorMethod.map(item => {
      const detection = item['detectionFactor'];
      const { sampleTypeId, isSubContractFactor } = item;

      if (oldIdList.includes(item.id)) {
        repeatList.unshift(detection['detectionName']);
        return null;
      }

      return {
        id: item.id,
        name: item.name,
        detectionFactorId: detection['detectionId'],
        detectionFactorName: detection['detectionName'],
        detectionMethodId: detection['detectionMethodId'],
        detectionMethodName: detection['detectionMethodName'],
        sampleTypeId,
        subcontractingStatus: isSubContractFactor ? '是' : '否',
        analysis: true,
        /** 分包类型 */
        subcontractingType: undefined,
        /** 化合物 */
        chemicalCompound: undefined
      }
    }).filter(i => i);

    if (repeatList.length > 0) {
      message.warning(`存在因子重复添加：${repeatList.join('、')}`);
    }

    formData.factorMethodList.unshift(...newList);
  }
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = (index: number) => {
  formData.factorMethodList.splice(index, 1);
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
 * @desc 校验表单是否有效
 */
const formIsValid = () => {
  return new Promise((resolve, reject) => {
    let result: boolean = true;
    const messageKey: string[] = [];

    formData.factorMethodList.forEach(item => {
      const { sampleTypeId, subcontractingStatus, subcontractingType } = item;
      if (!sampleTypeId) {
        result = false;
        messageKey.push('sampleTypeId')
      }

      if (subcontractingStatus === '是' && !subcontractingType) {
        result = false;
        messageKey.push('subcontractingType');
      }
    });

    const msgObj = {
      'sampleTypeId': '存在 "样品类别" 未选择',
      'subcontractingType': '分包状态为 "是" 的情况下，必须选择 "分包类型" ',
    };

    const msgStr = [...new Set(messageKey)].map(i => {
      return msgObj[i]
    }).join('; ');

    msgStr && ElMessage({
      message: msgStr,
      duration: 1000 * 10,
      type: 'warning'
    });

    resolve(result);
  });
}

/**
 * @function
 * @desc 切换方法因子
 */
const handleChooseFactor = (record: any) => {
  formData.factorMethodList = [{
    ...record
  }];
}

/**
 * @function
 * @desc 提交
 */
const submit = async () => {
  const isValid = await formIsValid();
  if (!isValid) {
    return;
  }

  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    formProps.value.loading = true;

    const payload = {
      entrustContractId: props.entrustContractId
    };

    /**
     * TODO: chemicalCompound
     * 化合物还没有做，这个应该是在检测因子那里的
     */
    const useApi = props.action === 'add' ? apis.createEntrustFactor : apis.updateEntrustFactor;
    const promiseAll = formData.factorMethodList.map(item => {
      const { detectionMethodId, detectionMethodName, subcontractingStatus, analysis, id, sampleTypeId} = item;
      const sampleTypeTarget = finalSampleTypeOptions.value.find(i => i.value === sampleTypeId);

      return useApi({
        ...pick(item, ['sampleTypeId', 'detectionFactorId',
          'subcontractingType', 'chemicalCompound'
        ]),
        ...sampleTypeTarget && {
          sampleTypeName: sampleTypeTarget.label
        },
        analysis: analysis ? 1 : 0,
        productId: id,// 补充id
        subcontractingStatus,
        monitoringMethodBasis: detectionMethodId,
        monitoringMethodBasisName: detectionMethodName,
        ...payload,
        ...props.action === 'edit' && {
          id: props.record.id,
        }
      });
    });

    Promise.all(promiseAll).then(res => {
      if (res) {
        message.success('保存成功');
        emit('complete');
      }
    }).finally(() => {
      formProps.value.loading = false;
    });
  })
}

/**
 * @function
 * @desc 初始化表单数据
 */
const initFormData = () => {
  if (props.action === 'edit') {
    const { 
      monitoringMethodBasis, monitoringMethodBasisName, detectionFactorName, analysis,
      sampleTypeId, sampleTypeName
    } = props.record;
    const sampleTypeTarget = props.sampleTypeOptions.find(i => i.value === sampleTypeId);

    const item: any = {
      ...pick(props.record, [
        'detectionFactor', 'subcontractingType'
      ]),
      sampleTypeId, sampleTypeName,
      analysis: analysis === 1,
      detectionFactorName: detectionFactorName,
      detectionMethodId: monitoringMethodBasis,
      detectionMethodName: monitoringMethodBasisName,
      subcontractingStatus: props.record.subcontractingStatus,
    };
    
    formData.factorMethodList = [item];
    if (!sampleTypeTarget) {
      finalSampleTypeOptions.value = [{
        label: sampleTypeName,
        value: sampleTypeId
      }];
    } else {
      finalSampleTypeOptions.value = cloneDeep(props.sampleTypeOptions);
    }

    /** 通过检测因子倒查方法因子 */
    loadMallList(detectionFactorName);
  } else {
    finalSampleTypeOptions.value = cloneDeep(props.sampleTypeOptions);
  }
}

/**
 * @function
 * @desc 基于检测因子，获取方法因子
 */
const loadMallList = (detectionName: string) => {
  MallApis.getMallPage({
    detectionName
  }).then((res) => {
    if (res) {
      factorMethodTableList.value = (res || []).map(item => {
        const { detectionFactor } = item;
        return {
          ...detectionFactor,
          ...item,
          detectionFactorName: detectionFactor['detectionName']
        };
      });
    }
  })
}

onMounted(() => {
  initFormData();
})
</script>
<script lang="ts">
export default { name: 'EntrustFactorFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>