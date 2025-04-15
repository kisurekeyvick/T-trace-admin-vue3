import * as CustomApis from '@/api/custom/customList/index';
import { cloneDeep } from 'lodash-es';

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
  { label: '否', value: 0 },
  { label: '是', value: 1 },
])

export const getQualityDemandOptions = () => ([
  { label: '一般质控', value: 0 },
  { label: '紧急质控', value: 1 },
  { label: '无', value: 2 },
])

export const formatRequestData = ({
  contractRef, underTestCustomerRef
}: any) => {
  const payload = {};

  if (contractRef) {
    const { customerInfo } = contractRef;
    Object.assign(payload, {
      ...customerInfo
    });
  }

  if (underTestCustomerRef) {
    const { name, address, contacts, phone } = underTestCustomerRef;
    Object.assign(payload, {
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
export const formatChoosedContract = (contractInfo: any) => {
  return new Promise((resolve) => {
    const result = {
      ...cloneDeep(contractInfo),
        customerInfo: {
          entrustOrganizationID: contractInfo['customerId'],
          entrustOrganization: contractInfo['customerName'],
          entrustOrganizationAddress: contractInfo['address'],
          entrustContacts: contractInfo['contact'],
          entrustContactsPhone: contractInfo['phone'],
          entrustFax: contractInfo['facsimile'],
        }
    }
  
    CustomApis.getCustomerDetail({
      id: contractInfo.customerId
    }).then((res: any) => {
      if (res) {
        const { id, name, facsimile, phone, contacts, address } = res;
        result.customerInfo = {
          entrustOrganizationID: id,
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