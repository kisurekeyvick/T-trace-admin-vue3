export interface IFormData {
  planStartTime: any
  reviewTime: any
  marketOpinion: IOpinion
  fieldOpinion: IOpinion
  labOpinion: IOpinion
  compositeOpinion: IOpinion
  reviewConclusion: string
  [key: string]: any
}

export interface IOpinion {
  contractClear: string
  contractClearCheck: boolean
  planMatchesPermit: string
  planMatchesPermitCheck: boolean
  contentCompliesRegulation: string
  contentCompliesRegulationCheck: boolean
  timeRequirementMet: string
  timeRequirementMetCheck: boolean
  resourceSufficient: string
  resourceSufficientCheck: boolean
  subcontractorQualified: string
  subcontractorQualifiedCheck: boolean
  clientNoObjection: string
  clientNoObjectionCheck: boolean
  signaturePicture: string
}

const getDefaultOpinion = () => ({
  contractClear: '',
  contractClearCheck: false,
  planMatchesPermit: '',
  planMatchesPermitCheck: false,
  contentCompliesRegulation: '',
  contentCompliesRegulationCheck: false,
  timeRequirementMet: '',
  timeRequirementMetCheck: false,
  resourceSufficient: '',
  resourceSufficientCheck: false,
  subcontractorQualified: '',
  subcontractorQualifiedCheck: false,
  clientNoObjection: '',
  clientNoObjectionCheck: false,
  signaturePicture: ''
})

/**
 * @function
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = () => {
  return {
    planStartTime: undefined,
    reviewTime: undefined,
    marketOpinion: getDefaultOpinion(),
    fieldOpinion: getDefaultOpinion(),
    labOpinion: getDefaultOpinion(),
    compositeOpinion: getDefaultOpinion(),
    reviewConclusion: ''
  }
}

/**
 * @function
 * @desc format接口返回的数据
 * @param resData 
 */
export const formatResponeData = async (resData: any) => {
  return Promise.resolve({
    
  });
}
