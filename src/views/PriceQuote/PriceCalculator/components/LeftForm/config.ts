import dayjs from 'dayjs';
import { generateUUID } from '@/utils'
import Decimal from 'decimal.js';
import * as CusomerApis from '@/api/custom/customList/index';
import { omit, pick } from 'lodash-es';

export const getDecimalValue = (priceValue: number) => {
  const value = new Decimal(priceValue).add(new Decimal(0));
  console.log('value', value)
  return new Decimal(priceValue).add(new Decimal(0)).toString();
}

export interface IBaseFormData {
  receiptNum: string
  // dateTime: any
  name: string
  creator: string
  salesman: any
  customerInfo: any
  follower: any
  [key:string]: any
}

/**
 * @desc 初始化 基础表单数据
 * @returns 
 */
export const getInitBaseFormData = (userInfo: any): IBaseFormData => {
  const { nickname } = userInfo;

  return {
    receiptNum: '',
    // dateTime: dayjs(),
    name: '',
    creator: nickname,
    salesman: null,
    customerInfo: null,
    /** 跟单员 */
    follower: null,
    /** 是否支持分包 */
    // isEpiboly: false
  }
}

export interface IOtherFormData {
  detectPrice: number
  epibolyPrice: number
  discountPercent: number
  discountsTestingCost: number
  travelPrice: number
  travelUnitPrice: number
  travelNumbers: number
  travelDays: number
  expertReviewPrice: number
  wellDiggingPrice: number
  discountPrice: number
  reportCompilationPrice: number
  otherPrice: number
  vat: number
  remark: string
  totalPrice: number
  [key: string]: any
}

/** 其他类型检测费用 */
export const getInitOtherFormData = (): IOtherFormData => {
  return {
    /** 【自营】检测费用 */
    detectPrice: 0,
    /** 【分包】 检测费用 */
    epibolyPrice: 0,
    discountPercent: 100,
    discountsTestingCost: 0,
    travelPrice: 0,
    travelUnitPrice: 0,
    travelNumbers: 0,
    travelDays: 0,
    /** 打井费 */
    expertReviewPrice: 0,
    wellDiggingPrice: 0,
    /** 优惠后金额 */
    discountPrice: 0,
    reportCompilationPrice: 0,
    /** 其他费用 */
    otherPrice: 0,
    vat: 0,
    /** 优惠后金额 */
    totalPrice: 0,
    remark: '',
  }
}

// export interface IEpibolyProject {
//   name: string
//   price: number
//   [key: string]: any
// }

// export interface IEpibolyFormData {
//   isEpiboly: boolean
//   projects: IEpibolyProject[]
//   [key: string]: any
// }

// /** 分包费用 */
// export const buildEpibolyProjectItem = (): IEpibolyProject => {
//   return {
//     name: undefined,
//     price: undefined,
//     key: generateUUID(),
//   }
// }

// export const getInitEpibolyFormData = () => {
//   return {
//     isEpiboly: false,
//     projects: [buildEpibolyProjectItem(), buildEpibolyProjectItem()]
//   }
// }

/** 因子类型 */
export enum productTypeEnum {
  self = 'productFactor',
  epiboly = 'subcontractFactor'
}

export const productTypeLabelList = {
  [productTypeEnum.self]: '自营',
  [productTypeEnum.epiboly]: '分包',
}

export const getProductTypeLabel = (type: productTypeEnum) => {
  return productTypeLabelList[type] || '自营';
}

export enum panelNameEnum {
  /** 检测因子大类 */
  category = 'category',
  /** 客户点位 */
  position = 'position',
  /** 检测因子表单 */
  factor = 'factor'
}

export enum payloadActionEnum {
  /** 价格发生变化 */
  /** 【左侧表单】【选择客户】点位更新 */
  positionUpdate = 'left_form_make_positionUpdate',
  /** 【右侧panel表单】【客户点位】点位更新：点位重选/点位新增 */
  rightPanelpositionUpdate = 'rightPanelpositionUpdate',
  /** 【右侧panel表单】【类别】类别更新：类别重选 */
  rightPanelCategoryUpdate = 'rightPanelCategoryUpdate',
  /** 【右侧panel表单】【检测因子】检测因子更新：检测因子重选 */
  rightPanelFactorUpdate = 'rightPanelFactorUpdate',
  /** 【左侧表单】价格更新 */
  priceUpdate = 'left_form_make_priceUpdate',
  /** 【左侧表单】促使唤起右侧配置菜单展示 */
  panelShow = 'left_form_make_panelShow',


}

export interface IChangePayload {
  action: payloadActionEnum
  payload: {
    panelName?: panelNameEnum | null
    panelData?: any
    value?: any
    searchParams?: any
    [key: string]: any
  }
  [key: string]: any
}

export const buildTdData = () => {
  return {
    key: generateUUID(),
    /** 因子信息 */
    factor: undefined,
    productId: '',
    productName: '',
    /** 其他参数 */
    frequency: 1,
    points: 1,
    period: 1,
    productPrice: 0,
    /** 总价 */
    businessPrice: 0
  }
}

export const buildTrData = () => {
  return {
    key: generateUUID(),
    /** 类型 */
    category: undefined,
    categoryId: '',
    categoryName: '',
    /** 点位 */
    position: undefined,
    pointId: '',
    pointName: '',

    list: [ buildTdData() ]
  }
}

export const buildInitFormListData = () => {
  return [
    {
      key: generateUUID(),
      category: undefined,
      position: undefined,
      list: [ buildTdData(), buildTdData() ]
    },
    {
      key: generateUUID(),
      category: undefined,
      position: undefined,
      list: [ buildTdData(), buildTdData() ]
    },
    {
      key: generateUUID(),
      category: undefined,
      position: undefined,
      list: [ buildTdData(), buildTdData() ]
    }
  ]
}

export interface activeTableItemInfo {
  key: string; 
  fields: string
  [key: string]: any
}

/**
 * @function
 * @desc 校验table的因子是否符合规范
 * @param formList 
 */
export const validTableFormList = (formList: Array<ReturnType<typeof buildTrData>>): Promise<boolean> => {
  // point点位不做限制了，非必填
  // const firstLayerValid = formList.every(item => item.categoryId && item.pointId);
  const firstLayerValid = formList.every(item => item.categoryId);
  const secondLayerValid = formList.every(item => {
    return item.list.every(listItem => listItem.productId);
  });
  const boolVal = firstLayerValid && secondLayerValid;
  return Promise.resolve(boolVal);
}

/**
 * @function
 * @desc 通过客户id加载客户信息
 * @returns 
 */
export const loadCustomerById = (payload: any) => {
  return new Promise((resolve, reject) => {
    CusomerApis.getCustomerDetail({
      ...payload,
    }).then(res => {
      if (res) {
        const customerInfo = res;
        const { contacts: contact, facsimile: fax, address: location } = customerInfo;
        resolve({
          ...customerInfo,
          contact, fax, location
        });
      }
    })
  });
}

/**
 * @function
 * @desc 计算价格
 * @param param0 
 * @returns 
 */
export const getCalcluatorPriceInfo = ({
  formList,
  otherFormData
}: {
  formList: any[]
  otherFormData: IOtherFormData
}) => {
  /** 第一步，更新tableData.formlist 价格 */
  const priceList: number[] = [];
  const epibolyPriceList: number[] = [];

  formList.forEach(item => {
    const { list } = item;                                                            
    if (Array.isArray(list) && list.length > 0) {
      list.forEach(listItem => {
        const { frequency, points, period, productPrice, productId, productType } = listItem;
        if (productId) {
          const businessPrice = frequency * points * period * productPrice;
          listItem['businessPrice'] = businessPrice;

          if (productType === productTypeEnum.epiboly) {
            epibolyPriceList.unshift(businessPrice);
          } else {
            priceList.unshift(businessPrice);
          }
        }
      });
    }
  });
  const detectPrice = priceList.reduce((pre, cur) => { pre += cur ; return pre }, 0);
  const epibolyPrice = epibolyPriceList.reduce((pre, cur) => { pre += cur ; return pre }, 0);

  /** 第二步，更新其他费用 */
  const { discountPercent,
    travelPrice, expertReviewPrice, discountPrice, wellDiggingPrice, reportCompilationPrice,
    vat,
    otherPrice
  } = otherFormData;
  const discountsTestingCost = detectPrice * discountPercent * 0.01 + epibolyPrice + otherPrice;
  Object.assign(otherFormData, {
    discountsTestingCost,
    detectPrice,
    epibolyPrice
  });
  const otherTotalPrice = discountsTestingCost + travelPrice + expertReviewPrice + wellDiggingPrice + reportCompilationPrice;
  const vatPrice = otherTotalPrice * vat * 0.01;

  /** 第三步，计算总价 */
  const totalPrice = new Decimal(otherTotalPrice).add(new Decimal(vatPrice)); //.minus(discountPrice).toFixed(2);
  const testingCost = new Decimal(discountsTestingCost).add(new Decimal(0)).toFixed(2);

  return {
    formList,
    totalPrice,
    discountsTestingCost: Number(testingCost)
  }
}

/**
 * @function
 * @desc 构建返回接口的表单数据 
 */
export const buildFormDataByResponse = (resData: any) => {
  /** 基础信息 */
  const baseFormData = {
    ...pick(resData, [
      'name', 'projectType'
    ]),
    customerInfo: {
      id: resData.customerId,
      name: resData.customerName,
      ...pick(resData, [
        'contact', 'fax', 'phone', 'email', 'location'
      ]),
    },
    salesman: {
      'id': resData.ownerUserId,
      'name': resData.ownerUserName,
      'nickname': resData.ownerUserName
    },
    follower: {
      'id': resData.followerUserId,
      'name': resData.followerUserName,
      'nickname': resData.followerUserName
    }
  };

  /** 检测因子费用 */
  const formListObj = {};
  const formList: any[] = [];
  resData.products.map(item => {
    return {
      key: `${item.pointId}-${item.categoryId}`,
      ...item,
    }
  }).forEach(item => {
    const { key } = item;

    const factorInfo = {
      key: item.id,
      factor: {
        'id': item.productId,
        'name': item.productName,
      },
      ...pick(item, [
        'frequency', 'points', 'period', 'productPrice', 'totalPrice',
        'productName', 'productId', 'productType', 'originProductPrice'
      ]),
    }

    if (formListObj[key]) {
      formListObj[key]['list'].push(factorInfo);
    } else {
      formListObj[key] = {
        ...pick(item, ['pointId', 'pointName', 'categoryId', 'categoryName']),
        position: {
          'uuid': item?.pointId || generateUUID(),
          'label': item?.pointName || ''
        },
        category: {
          'id': item.categoryId,
          'label': item.categoryName
        },
        list: [factorInfo]
      }
    }
  });
  Object.keys(formListObj).forEach(key => {
    const dataItem: any = formListObj[key];
    formList.push({
      key: generateUUID(),
      ...dataItem
    });
  });

  /** 其他费用 */
  const { detectPrice, discountPercent } = resData;
  const otherFormData = {
    ...pick(resData, [
      'detectPrice', 'epibolyPrice', 'discountPercent', 
      'travelPrice', 'travelUnitPrice', 'travelNumbers', 'travelDays',
      'expertReviewPrice', 'discountPrice', 'wellDiggingPrice', 'reportCompilationPrice', 'otherPrice', 'vat',
      'remark'
    ]),
    discountsTestingCost: detectPrice * discountPercent * 0.01
  };
  
  return {
    baseFormData,
    otherFormData,
    formList
  }
}

/**
 * @function
 * @desc 构建请求接口的表单数据
 */
export const buildFormDataForRequest = ({
  baseFormData, otherFormData, formList
}: {
  baseFormData: IBaseFormData, 
  otherFormData: IOtherFormData, 
  formList: Array<ReturnType<typeof buildTrData>>
}) => {
  const { customerInfo, salesman, follower } = baseFormData;
  const products: any[] = [];

  formList.forEach(formItem => {
    const { list, pointId } = formItem;
    const nextPointId = pointId || generateUUID();
    list.forEach((listItem: any) => {
      products.unshift({
        ...pick(formItem, ['categoryId', 'categoryName', 'pointName', 'originProductPrice']),
        ...omit(listItem, ['factor', 'key']),
        pointId: nextPointId
      });
    });
  });

  return {
    /** 基础信息 */
    ...omit(baseFormData, ['customerInfo', 'salesman', 'follower']),
    ownerUserId: salesman.id,
    ownerUserName: salesman.nickname,
    customerId: customerInfo.id,
    customerName: customerInfo.name,
    followerUserId: follower.id,
    followerUserName: follower.nickname,
    ...pick(customerInfo, [
      'contact', 'fax', 'phone', 'email', 'location'
    ]),
    /** 因子费用 */
    products,
    /** 其他费用信息 */
    ...omit(otherFormData, ['discountsTestingCost'])
  }
}