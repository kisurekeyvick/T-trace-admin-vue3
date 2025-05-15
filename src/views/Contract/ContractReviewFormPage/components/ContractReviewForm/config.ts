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
  planMatchesPermit: string
  contentCompliesRegulation: string
  timeRequirementMet: string
  resourceSufficient: string
  subcontractorQualified: string
  clientNoObjection: string
}

const getDefaultOpinion = () => ({
  contractClear: '',
  planMatchesPermit: '',
  contentCompliesRegulation: '',
  timeRequirementMet: '',
  resourceSufficient: '',
  subcontractorQualified: '',
  clientNoObjection: '',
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
