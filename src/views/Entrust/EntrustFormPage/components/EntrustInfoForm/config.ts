import * as CustomApis from '@/api/custom/customList/index';
import { cloneDeep, pick } from 'lodash-es';

export type IOptions = Array<{ label: string; value: any }>

export interface IFormData {
  name: string
  detectionFactorIds: string
  receiveInstrument: boolean
  instrumentMiddleCategories: string
  sampleTypes: string[]
  remark: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    name: '',
    detectionFactorIds: '',
    receiveInstrument: true,
    instrumentMiddleCategories: '',
    sampleTypes: [],
    remark: ''
  }
}

export const getBoolOptions = () => ([
  { label: '否', value: '0' },
  { label: '是', value: '1' },
])

export const getQualityDemandOptions = () => ([
  { label: '无', value: '0' },
  { label: '一般质控', value: '1' },
  { label: '紧急质控', value: '2' },
])

/**
 * @function
 * @desc format 接口请求的数据
 * @param param0 
 * @returns 
 */
export const formatRequestData = ({
  contractRef, underTestCustomerRef
}: any) => {
  const payload = {};

  if (contractRef) {
    const { customerInfo, no, name, id, } = contractRef;
    Object.assign(payload, {
      ...customerInfo,
      projectId: id,
      projectCode: no,
      projectName: name
    });
  }

  if (underTestCustomerRef) {
    const { name, address, contacts, phone, id } = underTestCustomerRef;
    Object.assign(payload, {
      testedOrganizationCustomerId: id,
      testedOrganization: name,
      testedOrganizationAddress: address,
      testedContacts: contacts,
      testedContactsPhone: phone
    });
  }

  return payload;
}

/**
 * @function
 * @desc 选择合同之后，带出对应的公司信息
 * @param contractInfo 
 * @returns 
 */
export const formatChoosedContract = (contractInfo: any): any => {
  return new Promise((resolve) => {
    const { ownerUserDeptName, ownerUserId, ownerUserName } = contractInfo;
    const result = {
      ...cloneDeep(contractInfo),
      customerInfo: {
        entrustOrganizationCustomerId: contractInfo['customerId'],
        entrustOrganization: contractInfo['customerName'],
        entrustOrganizationAddress: contractInfo['address'],
        entrustContacts: contractInfo['contact'],
        entrustContactsPhone: contractInfo['phone'],
        entrustFax: contractInfo['facsimile'],
      },
      businessUserInfo: {
        businessUserDeptName: ownerUserDeptName,
        businessUserId: ownerUserId,
        businessUserName: ownerUserName
      }
    }
  
    CustomApis.getCustomerDetail({
      id: contractInfo.customerId
    }).then((res: any) => {
      if (res) {
        const { id, name, facsimile, phone, contacts, address } = res;
        result.customerInfo = {
          entrustOrganizationCustomerId: id,
          entrustOrganization: name,
          entrustOrganizationAddress: address,
          entrustContacts: contacts,
          entrustContactsPhone: phone,
          entrustFax: facsimile,
        };

        resolve(result);
      }
    }).catch(() => {
      resolve(result);
    });
  });
}

/**
 * @function
 * @desc 获取详情数据之后，format数据给表单使用
 * @param res 
 */
export const formatResponseData = (res) : any => {
  const formDataValue = {};
  const contractRefValue = {};
  const underTestCustomerRefValue = {};
  const businessUserRefValue = {};

  Object.assign(contractRefValue, {
    id: res.projectId,
    no: res.projectCode, 
    name: res.projectName,
    customerInfo: {
      ...pick(res, [
        'entrustOrganization', 'entrustOrganizationAddress', 
        'entrustContacts', 'entrustContactsPhone', 'entrustFax'
      ])
    }
  });

  const { 
    testedOrganizationCustomerId, testedOrganization, 
    testedOrganizationAddress, testedContacts, testedContactsPhone
  } = res;
  Object.assign(underTestCustomerRefValue, {
    id: testedOrganizationCustomerId,
    name: testedOrganization, 
    address: testedOrganizationAddress, 
    contacts: testedContacts, 
    phone: testedContactsPhone
  });

  Object.assign(formDataValue, {
    ...res
  });

  Object.assign(businessUserRefValue, {
    ...pick(res, ['businessUserId', 'businessUserName']),
    businessUserDeptName: '',
  });

  return new Promise(async(resolve) => {
    /**
     * TODO
     */
    // CustomApis.getCustomerDetail({
    //   id: res.entrustId
    // })

    // CustomApis.getCustomerDetail({
    //   id: res.testedId
    // })

    resolve({
      contractRefValue,
      underTestCustomerRefValue,
      formDataValue,
      businessUserRefValue
    });
  });
}