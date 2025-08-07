import * as ProcessInstanceApi from '@/api/bpm/processInstance';
import { NodeType, CandidateStrategy } from '@/components/SimpleProcessDesignerV2/src/consts'

/**
 * @desc 流程组
 */
export const enum BpmnProcessGroupEnum {
  /** 【合同组】 */
  contract = 'contract',
  /** 【报价组】 */
  business = 'business',
  /** 【购销组】 */
  purchase = 'purchase',
  /** 【分包组】 */
  epiboly = 'epiboly',
  /** 【检测委托】 */
  entrust = 'entrust',
  /** 【账目管理组】 */
  financial = 'financial'
}

/**
 * @desc 具体流程标识key
 */
export const enum BpmnProcessDefinitionKeyEnum {
  /** 【合同组】【合同起草】 */
  contractDrafting = 'contractDrafting',
  /** 【合同组】【合同评审】 */
  contractReview = 'contractReview',
  /** 【合同组】【用印申请】 */
  sealApplication = 'SealApplication',
  /** 【合同组】【合同变更】 */
  contractHistory = 'contractHistory',
  /** 【分包组】【分包申请】 */
  applyEpiboly = 'applyEpiboly',
  /** 【分包组】【分包意见征求】 */
  askForOpinion = 'askForOpinion',
  /** 【分包组】【验收评价】 */
  epibolyEvaluation = 'epibolyEvaluation',
  /** 【报价组】【报价审批】 */
  pricingReview = 'pricingReview',
  /** 【采购组】【采购合同审批】 */
  purchaseDrafting = 'purchaseDrafting',
  /** 【账目管理组】【开票申请】 */
  financeInvoice = 'finance_invoice',
  /** 【账目管理组】【退款申请】 */
  financeRefund = 'finance_refund',
  /** 【账目管理组】【付款登记申请】 */
  financePayment = 'finance_payment',
}

/**【合同组】【合同起草】审批步骤 */
export const enum BpmnContractDraftingStepEnum {
  /** 【步骤1】合同文本审批 */
  ContractReview = 'Contact_review1',
  /** 【步骤2】合同用印 */
  StampContract = 'Stamp_Contract_54x',
  /** 【步骤3】合同归档 */
  ContactArchiving = 'Contact_Archiving'
}

/**【合同组】【合同评审】审批步骤 */
export const enum BpmnContractReviewStepEnum {
  /** 【步骤1】市场意见 */
  ContractReviewMarket = 'ContractReview_market',
  /** 【步骤2】外场意见 */
  ContractReviewField = 'ContractReview_field',
  /** 【步骤3】实验室意见 */
  ContractReviewLab = 'ContractReview_lab',
  /** 【步骤4】综合室意见 */
  ContractReviewComposite = 'ContractReview_composite',
  /** 【步骤5】技术负责人评审 */
  ContractReviewFinal = 'ContractReview_final'
}

/** 【合同组】【合同变更】 */
export const enum BpmnContractHistoryStepEnum {
  /** 【步骤1】 综合室审批 */
  HistoryReview = 'Activity_14oktxt',
}

/**【合同组】【用印申请】审批步骤 */
export const enum BpmnSealApplicationStepEnum {
  /** 【步骤1】 综合室审批 */
  SealApplicationComposite = 'Activity_0e74k9r',
  /** 【步骤2】 用印归档 */
  SealApplicationArchive = 'Activity_0fekg28',
  /** 【步骤】电子用印 */
  ESealProcessing = 'eSealProcessing'
}

/**【分包组】【分包申请】审批步骤 */
export const enum BpmnApplyEpibolyStepEnum {
  /** 【步骤1】分包审核 */
  EpibolyReview = 'EpibolyReview',
  /** 【步骤2】分包批准 */
  EpibolyApprove = 'EpibolyApprove'
}

/**【分包组】【验收评价】审批步骤 */
export const enum BpmnEpibolyEvaluationStepEnum {
  /** 【步骤1】验收意见 */
  EvaluationOpinion = 'Activity_0ohp2uq'
}

/**【分包组】【分包意见征求】审批步骤 */
export const enum BpmnAskForStepEnum {
  /** 【步骤1】分包征询意见审批 */
  AskForOpinion = 'Activity_0dwxz75',
  /** 【步骤2】文件上传 */
  FileUpload = 'Activity_12lpr5p'
}

/**【报价组】【报价审批】审批步骤 */
export const enum BpmnPricingReviewStepEnum {
  /** 【步骤1】价格审批 */
  PricingReview = 'Pricing_review_9tk'
}

/**【采购组】【购销合同审批】审批步骤 */
export const enum BpmnPurchaseDraftingtepEnum {
  /** 【步骤1】采购审批 */
  PurchaseApproval = 'PurchaseApproval',
  /** 【步骤2】合同用印 */
  ContractSeal = 'ContractSeal'
}

/** 【账目管理组】【开票申请】审批步骤 */
export const enum BpmnFinanceInvoiceStepEnum {
  /** 【步骤1】开票审核 */
  FinanceInvoiceApproval = 'Activity_07abwo3',
  /** 【步骤2】财务开票处理 */
  InvoiceActivity_1k0y2fjProcessing = 'invoiceProcessing'
}

/** 【账目管理组】【退款申请】审批步骤 */
export const enum BpmnFinanceRefundStepEnum {
  /** 【步骤1】退款审批 */
  FinanceRefundApproval = 'Activity_0wnid0p',
  /** 【步骤2】财务退款 */
  RefundProcessing = 'refundProcessing'
}

/** 【账目管理组】【付款登记申请】审批步骤 */
export const enum BpmnFinancePaymentStepEnum {
  /** 【步骤1】付款登记申请 */
  FinancePaymentApproval = 'Activity_0t53vur',
  /** 【步骤2】财务处理 */
  PaymentProcessing = 'Activity_1k0y2fj'
}

/**
 * @desc 流程总配置项
 *       作用：用于判断流程是否会展示自定义的表单详情
 *             通过配置，展示对应的流程表单
 */
export const BpmnProcessList = {
  /** 【合同起草】 */
  [BpmnProcessDefinitionKeyEnum.contractDrafting]: {
    inCludeKeys: [
      BpmnContractDraftingStepEnum.ContractReview,
      BpmnContractDraftingStepEnum.StampContract,
      BpmnContractDraftingStepEnum.ContactArchiving,
    ],
  },
  /** 【合同评审】 */
  [BpmnProcessDefinitionKeyEnum.contractReview]: {
    inCludeKeys: [
      BpmnContractReviewStepEnum.ContractReviewMarket,
      BpmnContractReviewStepEnum.ContractReviewField,
      BpmnContractReviewStepEnum.ContractReviewLab,
      BpmnContractReviewStepEnum.ContractReviewComposite,
      BpmnContractReviewStepEnum.ContractReviewFinal,
    ],
  },
  /** 【合同变更】 */
  [BpmnProcessDefinitionKeyEnum.contractHistory]: {
    inCludeKeys: [
      BpmnContractHistoryStepEnum.HistoryReview
    ]
  },
  /** 【报价审批】 */
  [BpmnProcessDefinitionKeyEnum.pricingReview]: {
    inCludeKeys: [
      BpmnPricingReviewStepEnum.PricingReview
    ]
  },
  /** 【购销合同审批】 */
  [BpmnProcessDefinitionKeyEnum.purchaseDrafting]: {
    inCludeKeys: [
      BpmnPurchaseDraftingtepEnum.PurchaseApproval,
      BpmnPurchaseDraftingtepEnum.ContractSeal
    ]
  },
  /** 【分包申请】 */
  [BpmnProcessDefinitionKeyEnum.applyEpiboly]: {
    inCludeKeys: [
      BpmnApplyEpibolyStepEnum.EpibolyReview,
      BpmnApplyEpibolyStepEnum.EpibolyApprove
    ]
  },
  /** 【验收评价】 */
  [BpmnProcessDefinitionKeyEnum.epibolyEvaluation]: {
    inCludeKeys: [
      BpmnEpibolyEvaluationStepEnum.EvaluationOpinion
    ]
  },
  /** 【分包意见征求】 */
  [BpmnProcessDefinitionKeyEnum.askForOpinion]: {
    inCludeKeys: [
      BpmnAskForStepEnum.AskForOpinion,
      BpmnAskForStepEnum.FileUpload,
    ]
  },
}

export interface IProcessOption {
  value: string
  label: string
  type: 'category' | 'processDefinitionKey'
  parentValue: string | null
  children: IProcessOption[]
}

// /** 
//  * @desc 合同评审
//  */
// export const contractReview = {
//   processKeyList: {
//     'ContractReview_market': {
//       value: 'ContractReview_market',
//       name: '市场意见',
//     },
//     'ContractReview_field': {
//       value: 'ContractReview_field',
//       name: '外场意见',
//     },
//     'ContractReview_lab': {
//       value: 'ContractReview_lab',
//       name: '实验室意见',
//     },
//     'ContractReview_composite': {
//       value: 'ContractReview_composite',
//       name: '综合室意见'
//     },
//     'ContractReview_final': {
//       value: 'ContractReview_final',
//       name: '技术负责人评审'
//     }
//   }
// }

/**
 * @function
 * @desc 是否展示自定义的审批详情
 * @param processDetail 
 */
export const canShowCustomBpmnAuditDetailView = (processDetail: any) => {
  const processDefinitionKey = processDetail?.processDefinition?.key;
  const includeList = BpmnProcessList[processDefinitionKey]?.['inCludeKeys'];

  if (Array.isArray(includeList) && includeList.length > 0) {
    return true;
  } else {
    return false;
  }
}
