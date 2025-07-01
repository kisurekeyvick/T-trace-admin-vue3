import { generateUUID } from '@/utils'
import { omit, pick } from 'min-dash'

export const buildTrData = () => {
  return {
    key: generateUUID(),
    name: '',
    methodAndSource: '',
    enable: false
  }
}

export const buildInitFormListData = () => {
  return [buildTrData()]
}

export interface IFormData {
  project: string
  qualification: string
  applyUserId: string
  applyUserName: string
  [key: string]: any
}

export const getInitFormData = () => {
  return {
    project: '',
    qualification: '',
    applyUserId: '',
    applyUserName: ''
  }
}

/**
 * @function
 * @desc 构建返回接口的表单数据
 * @param resData
 */
export const buildFormDataByResponse = (resData: any) => {
  const { applicationDetail } = resData;

  /** 表单信息 */
  const nextFormData = {
    ...pick(resData, [
      'project', 'qualification', 'applyUserId', 'applyUserName'
    ]),
  };

  /** 分包信息 */
  const nextTableDataList = (applicationDetail || []).map(item => {
    return {
      key: generateUUID(),
      ...item,
    }
  });

  /** 委托单位 */
  const nextCustomerRef = {
    id: resData['customerId'],
    name: resData['customerName']
  };

  /** 分包方 */
  const nextEmpibolyProviderRef = {
    id: resData['supplierId'],
    name: resData['supplierName']
  };

  /** 关联合同 */
  const nextContractRef = {
    id: resData['contractId'],
    name: resData['contractName'],
    no: resData['contractNo']
  }

  /** 分包项目 */
  const nextApplyEpibolyRef = {
    id: resData['epibolyId'],
    name: resData['epibolyName'],
  }
  
  return {
    nextFormData,
    nextTableDataList, 
    nextReviewOpinionFormData: {},
    nextCustomerRef,
    nextContractRef,
    nextApplyEpibolyRef,
    nextEmpibolyProviderRef
  }
}

/**
 * @function
 * @desc 构建请求接口的表单数据
 */
export const buildFormDataForRequest = ({
  formData, formList, customerRef, empibolyProviderRef, contractRef, userInfo}: {
  formData: any
  formList: Array<ReturnType<typeof buildTrData>>
  customerRef: any
  empibolyProviderRef: any
  contractRef: any
  userInfo: any
}) => {
  const result = {
    ...pick(formData, [
      'project', 'qualification', 'applyUserId', 'applyUserName',
    ]),
    /** 委托单位 */
    customerId: customerRef.id,
    customerName: customerRef.name,
    /** 分包商 */
    supplierId: empibolyProviderRef.id,
    supplierName: empibolyProviderRef.name,
    /** 关联合同 */
    contractNo: contractRef.no,
    contractId: contractRef.id,
    contractName: contractRef.name,
    /** 新增阶段的申请人 */
    ...!formData.applyUserId && {
      applyUserId: userInfo?.['id'],
      applyUserName: userInfo?.['nickname'],
    },
    /** 分包详情 */
    applicationDetail: formList.map((item: any) => {
      return {
        ...omit(item, ['key'])
      }
    })
  }

  return result
}