<template>
  <div class="ProcessOpinionForm">
    <el-divider content-position="left">
      项目合同信息评审
    </el-divider>

    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      :label-width="110"
    >
      <div class="opinionBox">
        <div class="opinionBoxItem staticItem">
          <p>评审要求</p>
          <p>项目合同内容清楚、明确</p>
          <p>监测方案内容与排污许可证一致(频次、点位、因子、采样个数等)</p>
          <p>检测内容符合相关法规、技术规范要求，分析方法及评价标准选用准确、合适</p>
          <p>完成时间要求应满足</p>
          <p>资源应满足项目开展要求</p>
          <p>分包和协作单位工作条件应满足要求</p>
          <p>委托方要求与合同草案无差异，委托方附加要求合理</p>
        </div>

        <template v-for="(listItem, index) in filterVisibleFormList(formData.formList)" :key="index">
          <div class="opinionBoxItem activeItem">
            <p class="activeItem-title">{{ useFormTitleList[listItem.useFormName]['opinionTitle'] }}</p>

            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="listItem.contractClearCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput(listItem, 'contractClear')"
              />

              <template v-if="!listItem.contractClearCheck">
                <el-input 
                  v-model="listItem.contractClear"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="listItem.planMatchesPermitCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput(listItem, 'planMatchesPermit')"
              />

              <template v-if="!listItem.planMatchesPermitCheck">
                <el-input 
                  v-model="listItem.planMatchesPermit"
                  placeholder="请输入" clearable label=''
                  :disabled="opinionFormDisable"
                  :maxlength="4"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="listItem.contentCompliesRegulationCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput(listItem, 'contentCompliesRegulation')"
              />

              <template v-if="!listItem.contentCompliesRegulationCheck">
                <el-input 
                  v-model="listItem.contentCompliesRegulation"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="listItem.timeRequirementMetCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput(listItem, 'timeRequirementMet')"
              />

              <template v-if="!listItem.timeRequirementMetCheck">
                <el-input 
                  v-model="listItem.timeRequirementMet"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="listItem.resourceSufficientCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput(listItem, 'resourceSufficient')"
              />

              <template v-if="!listItem.resourceSufficientCheck">
                <el-input 
                  v-model="listItem.resourceSufficient"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="listItem.subcontractorQualifiedCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput(listItem, 'subcontractorQualified')"
              />

              <template v-if="!listItem.subcontractorQualifiedCheck">
                <el-input 
                  v-model="listItem.subcontractorQualified"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem last">
              <el-checkbox 
                v-model="listItem.clientNoObjectionCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput(listItem, 'clientNoObjection')"
              />

              <template v-if="!listItem.clientNoObjectionCheck">
                <el-input 
                  v-model="listItem.clientNoObjection"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
          </div>
        </template>
      </div>

      <div class="resultSign" v-if="processInfo.visibleBlock.sign">
        <div class="departmentList">
          <template v-for="(listItem, index) in filterVisibleFormList(formData.formList)" :key="index">
            <div class="department-item">
              <span class="itemLabel" :class="[index === 0 ? 'first' : '']">
                {{ useFormTitleList[listItem.useFormName]['signTitle'] }}
              </span>
              <span class="itemSignPic">
                  <template v-if="listItem.signaturePicture">
                    <el-image style="width: 100px; height: 100px" :src="listItem.signaturePicture" fit="fill" />
                  </template>
                  <template v-else-if="!opinionFormDisable">
                    <el-tooltip
                      effect="dark" content="点击进行签名" placement="top"
                    >
                      <el-button type="primary" :icon="Edit" circle @click="handleSign(listItem)" />
                    </el-tooltip>
                  </template>
                </span>
            </div>
          </template>
        </div>
      </div>

      <div class="conclusion" v-if="processInfo.visibleBlock.final">
        <div class="conclusion-item">
          <span class="itemLabel first conclusionLabel">结论</span>
          <el-form-item class="activeItemFormItem" prop="reviewConclusion">
            <el-input 
              :rows="5"
              type="textarea"
              v-model="formData.reviewConclusion"
              placeholder="请输入" clearable label=''
              style="{{  width: '100%' }}"
              :disabled="conclusionDisable"
              :maxlength="150"
              show-word-limit
              :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
            />
          </el-form-item>
        </div>
        <div class="conclusion-item signBox">
          <span class="itemLabel first conclusionLabel">技术负责人签名</span>
          <span class="itemSignPic">
            <template v-if="formData.finalSignaturePicture">
              <el-image style="width: 100px; height: 100px" :src="formData.finalSignaturePicture" fit="fill" />
            </template>
            <template v-else-if="!conclusionDisable">
              <el-tooltip
                effect="dark" content="点击进行签名" placement="top"
              >
                <el-button type="primary" :icon="Edit" circle @click="handleFinalSign(formData)" />
              </el-tooltip>
            </template>
          </span>
        </div>
      </div>
    </el-form>
  </div>
</template>
<script lang="ts" setup>
import { type FormInstance, type FormRules } from 'element-plus';
import { cloneDeep, omit, pick } from 'lodash-es';
import { Plus, EditPen, Edit } from '@element-plus/icons-vue';
import { formUpdateEnum, opinionFieldNameEnum } from '@/views/Contract/ContractReviewFormPage/config';
import type { IFormData } from './config';
import { getInitFormData, useFormTitleList, getDefaultOpinion,
  visibleKeyMapField
} from './config';

import {
  getUserProfile,
} from '@/api/system/user/profile'

/** 传递的参数 */
const props = defineProps<{
  processInfo: {
    visibleBlock: {
      market: boolean,
      field: boolean,
      lab: boolean,
      composite: boolean,
      final: boolean,
      sign: boolean
    }
    businessKey: string
    processFinish: boolean
    processDetail: any
  }
}>();

/** 当前登录人的信息 */
const loginUserInfo = ref<any>(null);

const curTaskDefinitionKey = ref<string>('')

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  reviewConclusion: [{  required: true, message: '请输入结论', trigger: 'blur' }],
});

/**
 * @desc 技术专家评论表单是否禁用
 *       禁用条件：流程已经走完、处于4个部门的评审阶 ===》 则会禁用
 */
const conclusionDisable = computed(() => {
  const { processFinish, visibleBlock } = props.processInfo;
  if (processFinish) {
    return true;
  }

  const { final } = visibleBlock;
  return !final;
})

/**
 * @desc 评价表单是否禁用
 *       禁用条件：流程已经走完、处于最后的技术专家评审阶段 ===》 则会禁用
 */
const opinionFormDisable = computed(() => {
  const { processFinish, visibleBlock } = props.processInfo;
  if (processFinish) {
    return true;
  }

  const { final } = visibleBlock;
  return final;
})

const filterVisibleFormList = (formList: any[]) => {
  const { visibleBlock, processFinish } = props.processInfo;
  const { market, field, lab, composite, final } = visibleBlock;

  if (final || processFinish) {
    return formList;
  } else {
    let useFormName = '';
    if (market) {
      useFormName = visibleKeyMapField.market
    } else if (field) {
      useFormName = visibleKeyMapField.field
    } else if (lab) {
      useFormName = visibleKeyMapField.lab
    } else if (composite) {
      useFormName = visibleKeyMapField.composite
    }

    return formList.filter(i => i.useFormName === useFormName);
  }
}

/**
 * @function
 * @desc 更新表单模块
 */
// const updateFormBlock = () => {
//   const { processFinish, visibleBlock } = props.processInfo;
//   const { final } = visibleBlock;

//   if (!processFinish && !final) {
//     /** 前四步的部门审核 */
    
//   }
// }

// watch(() => [props.processInfo], () => {
//   updateFormBlock();
// }, { immediate: true });

/**
 * @function
 * @desc 清除输入框
 */
const clearInput = (formItem: any, childKey: string) => {
  formItem[childKey] = undefined;
}

/**
 * @function
 * @desc 执行签名
 */
const handleSign = (formItem: any) => {
  debugger
  formItem['signaturePicture'] = loginUserInfo.value.signaturePicture || '';
}

/**
 * @function
 * @desc 技术负责人签名
 */
const handleFinalSign = () => {
  formData['finalSignaturePicture'] = loginUserInfo.value.signaturePicture || '';
}

/**
 * @function
 * @desc 获取表单数据
 */
const onGetFormData = () => {
  return new Promise((resolve) => {
    formRef.value?.validate().then(() => {
      const payload = {
        ...pick(formData, ['reviewConclusion', 'finalSignaturePicture']),
      };

      const data = {};
      formData.formList.forEach(item  => {
        const { useFormName } = item;
        Object.assign(data, {
          [useFormName]: {
            ...omit(item, ['useFormName'])
          }
        });
      });

      Object.assign(payload, data);

      resolve(payload);
    });
  })
}

/**
 * @function
 * @desc 更新表单信息数据
 */
const updateBpmnFormData = ({
  action, bpmnFormData, updateField
}: {
  bpmnFormData: any;
  action: formUpdateEnum,
  updateField: string
}) => {
  /** 需要的评论表单字段 */
  const opinionFieldsList = Object.keys(useFormTitleList);

  /** 生成的表单列表 */
  const nextList = Object.keys(bpmnFormData).filter(key => opinionFieldsList.includes(key)).map(key => {
    const useFormName = key;
    const opinionFormData = bpmnFormData[key];
    return {
      useFormName,
      ...opinionFormData
    }
  });

  formData.formList.forEach(item => {
    const target = nextList.find(i => i.useFormName === item.useFormName);
    if (target) {
      Object.assign(item, {
        ...target
      });
    }
  });

  /** 如果有技术专家的评论语，则进行赋值 */
  const reviewConclusion = bpmnFormData[opinionFieldNameEnum.reviewConclusion];
  Object.assign(formData, {
    [opinionFieldNameEnum.reviewConclusion]: reviewConclusion || '',
    finalSignaturePicture: bpmnFormData['finalSignaturePicture']
  });
}

defineExpose({
  'updateBpmnFormData': updateBpmnFormData,
  'onGetFormData': onGetFormData
})

onMounted(() => {
  Object.assign(formData, {
    ...getInitFormData()
  });

  /** 加载当前登录人的信息 */
  getUserProfile().then(res => {
    if (res) {
      loginUserInfo.value = res;
    }
  });
})
</script>
<script lang="ts">
export default { name: 'ProcessOpinionForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>