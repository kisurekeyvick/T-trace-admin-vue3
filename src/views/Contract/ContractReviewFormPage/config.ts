import { BpmnContractReviewStepEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
import * as UserApi from '@/api/system/user';
import { useUserStore } from '@/store/modules/user';
import { urlPicToBase64 } from '@/utils/common';

export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增合同评审';
  } else if (action === 'edit') {
    return '编辑合同评审';
  } else {
    return '查看合同评审';
  }
}

export const defaultOpinion = {
  'clientNoObjection': '同意立项',
  'contentCompliesRegulation': '同意立项',
  'contractClear': '同意立项',
  'planMatchesPermit': '同意立项',
  'resourceSufficient': '同意立项',
  'subcontractorQualified': '同意立项',
  'timeRequirementMet': '同意立项'
}

export const getFieldMap = () => {
  return {
    [BpmnContractReviewStepEnum.ContractReviewMarket]: 'marketOpinion',
    [BpmnContractReviewStepEnum.ContractReviewField]: 'fieldOpinion',
    [BpmnContractReviewStepEnum.ContractReviewLab]: 'labOpinion',
    [BpmnContractReviewStepEnum.ContractReviewComposite]: 'compositeOpinion',
    [BpmnContractReviewStepEnum.ContractReviewFinal]: 'reviewConclusion'
  }
}

/**
 * @function
 * @desc 基于流程，获取需要使用的bpmn流程表单字段
 * @param todoTask 
 * @returns 
 */
export const getBpmnUseField = (todoTask: any) => {
  const { taskDefinitionKey } = todoTask;
  const fieldMap = getFieldMap();

  const useField = fieldMap[taskDefinitionKey];

  return useField;
}

const getUpdateFieldData = ({
  updateField, resDetail
}: { updateField: string; resDetail: any }) => {
  const opinionData = resDetail[updateField];
  const fieldsList = Object.keys(defaultOpinion);
  const result: any = {};

  if (opinionData) {
    fieldsList.forEach(field => {
      const checkFileName = `${field}Check`;
      const defaultValue = defaultOpinion[field];
      const inputValue = opinionData[field];
      const isDefault = defaultValue === inputValue;
      Object.assign(result, {
        [field]: isDefault ? '' : inputValue,
        [checkFileName]: isDefault
      });
    });
  } else {
    /** 没有值的话，则设置默认值 */
    fieldsList.forEach(field => {
      const checkFileName = `${field}Check`;
      Object.assign(result, {
        [field]: '',
        [checkFileName]: false
      });
    });
  }

  return {
    [updateField]: result
  };
}

/**
 * @function
 * @desc 初始化bpmn流程表单的数据
 * @param param0 
 * @returns 
 */
export const initFormByBpmnProcess = ({
  updateField, resDetail
}: { updateField: string; resDetail: any }) => {
  if (updateField === 'reviewConclusion') {
    const fieldMap = getFieldMap();
    const fieldList = Object.keys(fieldMap).map(key => {
      const fieldName = fieldMap[key];
      return fieldName;
    }).filter(i => i !== updateField);

    const result = {};
    fieldList.map(field => {
      const mapValue = getUpdateFieldData({
        updateField: field, resDetail
      });
      Object.assign(result, mapValue);      
    });

    Object.assign(result, {
      [updateField]: resDetail[updateField] || ''
    });

    return result;
  } else if (updateField) {
    /** 只更新某个字段 */
    return getUpdateFieldData({
      updateField, resDetail
    });
  } else {
    
  }
}

/**
 * @function
 * @desc 校验数据是否正确
 *       要么check选中，要么自定义输入
 */
export const validOpinion = (source: any) => {
  let isValid: boolean = true;
  
  Object.keys(source).forEach(key => {
    const value = source[key];
    if (!value) {
      isValid = false;
    }
  })

  return isValid;
}

export const getBpmnFormData = async ({
  todoTask, formData
}: {
  formData: any
  todoTask: any
}) => {
  const { taskDefinitionKey } = todoTask;
  const fieldMap = {
    [BpmnContractReviewStepEnum.ContractReviewMarket]: 'marketOpinion',
    [BpmnContractReviewStepEnum.ContractReviewField]: 'fieldOpinion',
    [BpmnContractReviewStepEnum.ContractReviewLab]: 'labOpinion',
    [BpmnContractReviewStepEnum.ContractReviewComposite]: 'compositeOpinion',
    [BpmnContractReviewStepEnum.ContractReviewFinal]: 'reviewConclusion'
  };

  const useField = fieldMap[taskDefinitionKey];
  
  const payload = {};
  if (taskDefinitionKey !== BpmnContractReviewStepEnum.ContractReviewFinal) {
    /** 如果是四个部门的评审 */
    const fieldValueByFormData = formData[useField];
    const getValue = (fieldName: string) => {
      const checkFieldName = `${fieldName}Check`;
      const checkFieldValue = fieldValueByFormData[checkFieldName];
      const fieldValue = fieldValueByFormData[fieldName];
      return checkFieldValue ? defaultOpinion[fieldName] : fieldValue;
    };
    const signaturePicture = await urlPicToBase64(fieldValueByFormData['signaturePicture']);
    Object.assign(payload, {
      'clientNoObjection':  getValue('clientNoObjection'),
      'contentCompliesRegulation': getValue('contentCompliesRegulation'),
      'contractClear': getValue('contractClear'),
      'planMatchesPermit': getValue('planMatchesPermit'),
      'resourceSufficient': getValue('resourceSufficient'),
      'subcontractorQualified': getValue('subcontractorQualified'),
      'timeRequirementMet': getValue('timeRequirementMet'),
      signaturePicture
    });
  } else if (taskDefinitionKey === BpmnContractReviewStepEnum.ContractReviewFinal) {
    /** 技术负责人评价 */
    const fieldValueByFormData = formData[useField];
    Object.assign(payload, {
      [useField]: fieldValueByFormData
    });
  }

  return {
    payload,
    useApiName: useField
  };
}

export const enum formUpdateEnum {
  bpmnFormUpdate = 'bpmnFormUpdate',
  formDetailUpdate = 'formDetailUpdate',
  bpmnProcessFinish = 'bpmnProcessFinish'
}

/**
 * @function
 * @desc 获取当前登录人员信息
 */
export const getCurrentUserInfo = () => {
  return new Promise((resolve) => {
    const userStore = useUserStore();
    const userInfo = userStore.getUser;
    const userId = userInfo.id;
    UserApi.getUser(userId).then(res => {
      resolve(res);
    })
  });
}