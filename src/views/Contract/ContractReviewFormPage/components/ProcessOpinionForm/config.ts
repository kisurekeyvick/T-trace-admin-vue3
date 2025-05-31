import * as UserApi from '@/api/system/user';
import { useUserStore } from '@/store/modules/user';
import { opinionFieldNameEnum } from '@/views/Contract/ContractReviewFormPage/config';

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
  useFormName: string
  [key: string]: any
}

export const getDefaultOpinion = (useFormName: string) => ({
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
  signaturePicture: '',
  useFormName
})

export interface IFormData {
  reviewConclusion: string
  formList: IOpinion[]
  [key: string]: any
}

export const useFormTitleList = {
  [opinionFieldNameEnum.marketOpinion]: {
    opinionTitle: '市场意见',
    signTitle: '市场部',
  },
  [opinionFieldNameEnum.fieldOpinion]: {
    opinionTitle: '外场意见',
    signTitle: '现场室'
  },
  [opinionFieldNameEnum.labOpinion]: {
    opinionTitle: '实验室意见',
    signTitle: '实验室'
  },
  [opinionFieldNameEnum.compositeOpinion]: {
    opinionTitle: '综合室意见',
    signTitle: '综合室'
  }
}

export const visibleKeyMapField = {
  'market': opinionFieldNameEnum.marketOpinion,
  'field': opinionFieldNameEnum.fieldOpinion,
  'lab': opinionFieldNameEnum.labOpinion,
  'composite': opinionFieldNameEnum.compositeOpinion,
}

/**
 * @function
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = () => {
  return {
    reviewConclusion: '',
    formList: [
      getDefaultOpinion(opinionFieldNameEnum.marketOpinion),
      getDefaultOpinion(opinionFieldNameEnum.fieldOpinion),
      getDefaultOpinion(opinionFieldNameEnum.labOpinion),
      getDefaultOpinion(opinionFieldNameEnum.compositeOpinion)
    ]
  }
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