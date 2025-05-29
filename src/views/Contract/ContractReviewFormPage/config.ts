import { BpmnContractReviewStepEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';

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
  'clientNoObjection': '项目合同内容清楚、明确',
  'contentCompliesRegulation': '监测方案内容与排污许可证一致(频次、点位、因子、采样个数等)',
  'contractClear': '检测内容符合相关法规、技术规范要求，分析方法及评价标准选用准确、合适',
  'planMatchesPermit': '完成时间要求应满足',
  'resourceSufficient': '资源应满足项目开展要求',
  'subcontractorQualified': '分包和协作单位工作条件应满足要求',
  'timeRequirementMet': '委托方要求与合同草案无差异，委托方附加要求合理'
}

export const getBpmnFormData = ({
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
  
  let payload = {};
  if (taskDefinitionKey !== BpmnContractReviewStepEnum.ContractReviewFinal) {
    /** 如果是四个部门的评审 */
    const fieldValueByFormData = formData[useField];
    const getValue = (fieldName: string) => {
      const checkFieldName = `${fieldName}Check`;
      const checkFieldValue = fieldValueByFormData[checkFieldName];
      const fieldValue = fieldValueByFormData[fieldName];
      return checkFieldValue ? defaultOpinion[fieldName] : fieldValue;
    };
    Object.assign(payload, {
      'clientNoObjection':  getValue('clientNoObjection'),
      'contentCompliesRegulation': getValue('contentCompliesRegulation'),
      'contractClear': getValue('contractClear'),
      'planMatchesPermit': getValue('planMatchesPermit'),
      'resourceSufficient': getValue('resourceSufficient'),
      'subcontractorQualified': getValue('subcontractorQualified'),
      'timeRequirementMet': getValue('timeRequirementMet')
    });
  } else if (taskDefinitionKey === BpmnContractReviewStepEnum.ContractReviewFinal) {
    /** 技术负责人评价 */
  }

  return payload;
}