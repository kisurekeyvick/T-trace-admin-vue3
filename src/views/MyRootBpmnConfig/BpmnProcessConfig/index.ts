/**
 * @desc 流程组
 */
export const enum BpmnProcessGroupEnum {
  /** 合同 */
  contract = 'contract',
  /** 报价 */
  business = 'business',
  /** 购销 */
  purchase = 'purchase'
}

/**
 * @desc 具体流程标识key
 */
export const enum BpmnProcessDefinitionKeyEnum {
  /** 【合同组】合同起草 */
  contractDrafting = 'contractDrafting',
  /** 【合同组】合同评审 */
  contractReview = 'contractReview',
  /** 【报价组】报价审批 */
  pricingReview = 'pricingReview',
  /** 【采购合同】采购合同审批 */
  purchaseDrafting = 'purchaseDrafting'
}

/** 合同起草步骤 */
export const enum BpmnContractDraftingStepEnum {
  ContractReview = 'Contact_review1',
  StampContract = 'Stamp_Contract_54x',
  ContactArchiving = 'Contact_Archiving'
}

/** 合同评审步骤 */
export const enum BpmnContractReviewStepEnum {
  /** 市场意见 */
  ContractReviewMarket = 'ContractReview_market',
  /** 外场意见 */
  ContractReviewField = 'ContractReview_field',
  /** 实验室意见 */
  ContractReviewLab = 'ContractReview_lab',
  /** 综合室意见 */
  ContractReviewComposite = 'ContractReview_composite',
  /** 技术负责人评审 */
  ContractReviewFinal = 'ContractReview_final'
}

/** 报价审批步骤 */
export const enum BpmnPricingReviewStepEnum {
  PricingReview = 'Pricing_review_9tk'
}

/** 购销合同审批步骤 */
export const enum BpmnPurchaseDraftingtepEnum {
  /** 采购审批 */
  PurchaseApproval = 'PurchaseApproval',
  /** 合同用印 */
  ContractSeal = 'ContractSeal'
}

export const BpmnProcessList = {
  /** 合同起草 */
  [BpmnProcessDefinitionKeyEnum.contractDrafting]: {
    inCludeKeys: [
      BpmnContractDraftingStepEnum.ContractReview,
      BpmnContractDraftingStepEnum.StampContract,
      BpmnContractDraftingStepEnum.ContactArchiving,
    ],
  },
  /** 合同评审 */
  [BpmnProcessDefinitionKeyEnum.contractReview]: {
    inCludeKeys: [
      BpmnContractReviewStepEnum.ContractReviewMarket,
      BpmnContractReviewStepEnum.ContractReviewField,
      BpmnContractReviewStepEnum.ContractReviewLab,
      BpmnContractReviewStepEnum.ContractReviewComposite,
      BpmnContractReviewStepEnum.ContractReviewFinal,
    ],
  },
  /** 报价审批 */
  [BpmnProcessDefinitionKeyEnum.pricingReview]: {
    inCludeKeys: [
      BpmnPricingReviewStepEnum.PricingReview
    ]
  },
  /** 购销合同审批 */
  [BpmnProcessDefinitionKeyEnum.purchaseDrafting]: {
    inCludeKeys: [
      BpmnPurchaseDraftingtepEnum.PurchaseApproval,
      BpmnPurchaseDraftingtepEnum.ContractSeal
    ]
  }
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