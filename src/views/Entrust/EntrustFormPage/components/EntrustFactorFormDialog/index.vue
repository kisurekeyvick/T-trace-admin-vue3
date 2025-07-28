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
          stripe
          max-height="650"
        >
          <el-table-column align="left" fixed width="200" show-overflow-tooltip label="检测因子" prop="detectionFactorName" />
          <el-table-column align="left" min-width="300" show-overflow-tooltip label="检测方法" prop="detectionMethodName" />
          <el-table-column align="left" width="210" label="样品类别" prop="sampleTypeId">
            <template #default="scope">
              <el-tree-select
                v-model="scope.row.sampleTypeId"
                :data="sampleTypeOptions"
                check-strictly
                filterable
                :render-after-expand="false"
                style="width: 180px"
              />
            </template>
          </el-table-column>
          <el-table-column align="left" width="100" label="分包状态" prop="subcontractingStatus">
            <template #default="scope">
              <el-switch
                inline-prompt
                v-model="scope.row.subcontractingStatus"
                @change="handleSubcontractingStatusChange($event, scope.$index)"
                active-text="是"
                inactive-text="否"
              />
            </template>
          </el-table-column>
          <el-table-column align="left" width="150" label="分包类型" prop="subcontractingType">
            <template #default="scope">
              <template v-if="scope.row.subcontractingStatus">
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

        
        <!-- <template v-for="(factorMethod, index) in formData.factorMethodList" :key="index">
          <el-card shadow="hover" class="factorMethodListItem">
            <template #header>
              <p>
                <el-tag>检测因子: {{ factorMethod.detectionFactorName }}</el-tag>
              </p>

              <span class="deleteBox" @click="handleDelete(index)">
                <el-button
                  type="danger" size="small" :icon="Delete" circle
                />
              </span>
            </template>

            <el-row :gutter="24">
              <el-col :sm="8">
                <el-form-item label="监测方法与依据:">
                  <span>{{ factorMethod.detectionMethodName }}</span>
                </el-form-item>
              </el-col>
              <el-col :sm="8">
                <el-form-item 
                  label="样品类别:"
                  :prop="`factorMethodList.${index}.sampleTypeId`"
                  :rules="[{required: true, message: '请选择样品种类', trigger: 'blur' }]"
                >
                  <el-tree-select
                    v-model="factorMethod.sampleTypeId"
                    :data="sampleTypeOptions"
                    check-strictly
                    filterable
                    :render-after-expand="false"
                    style="width: 300px"
                  />
                </el-form-item>
              </el-col>
              <el-col :sm="8">
                <el-form-item 
                  label="分包状态:" 
                  :prop="`factorMethodList.${index}.subcontractingStatus`"
                >
                  <el-switch
                    v-model="factorMethod.subcontractingStatus"
                    active-text="有"
                    inactive-text="无"
                  />
                </el-form-item>
              </el-col>
              <template v-if="factorMethod.subcontractingStatus">
                <el-col :sm="8">
                  <el-form-item 
                    label="分包类型:" 
                    :prop="`factorMethodList.${index}.subcontractingType`"
                    :rules="[{required: true, message: '请选择分包类型', trigger: 'blur' }]"
                  >
                    <el-select
                      v-model="factorMethod.subcontractingType"
                      clearable placeholder="请选择"
                    >
                      <el-option
                        v-for="dict in subcontractingTypeOptions"
                        :key="dict.value"
                        :label="dict.label"
                        :value="dict.value"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
              </template>
            </el-row>
          </el-card>
        </template> -->
      </div>
    </el-form>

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
import EntrustFactorMethodChooseDialog from '../EntrustFactorMethodChooseDialog/index.vue';
import type { FormInstance, FormRules } from 'element-plus';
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
const handleSubcontractingStatusChange = (event, index) => {
  if (event) {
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
      const detection = item['detectionFactors'][0];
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
        subcontractingStatus: isSubContractFactor,

        /** TODO: 需要调整 */
        analysis: 1,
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

      if (subcontractingStatus && !subcontractingType) {
        result = false;
        messageKey.push('subcontractingType');
      }
    });

    const msgObj = {
      'sampleTypeId': '存在 "样品类别" 未选择',
      'subcontractingType': '分包状态为 "有" 的情况下，必须选择 "分类类型" ',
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
      const { detectionMethodId, detectionMethodName, subcontractingStatus } = item;
      return useApi({
        ...pick(item, ['sampleTypeId', 'detectionFactorId', 'analysis',
          'subcontractingType', 'chemicalCompound'
        ]),
        subcontractingStatus: subcontractingStatus ? 1 : 0,
        monitoringMethodBasis: detectionMethodId,
        monitoringMethodBasisName: detectionMethodName,
        ...payload,
        ...props.action === 'edit' && {
          id: props.record.id,
          /** 是否分析 todo，临时解决方案，默认为1 */
          analysis: 1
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
    const { monitoringMethodBasis, monitoringMethodBasisName, detectionFactorName } = props.record;
    const item: any = {
      ...pick(props.record, [
        'detectionFactor', 'sampleTypeId', 'subcontractingType'
      ]),
      detectionFactorName: detectionFactorName,
      detectionMethodId: monitoringMethodBasis,
      detectionMethodName: monitoringMethodBasisName,
      subcontractingStatus: Number(props.record.subcontractingStatus) === 1,
    };
    
    formData.factorMethodList = [item];
  }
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