import dayjs from "dayjs"
import { cloneDeep, pick } from "lodash-es";
import * as QuotedPriceApis from '@/api/quotedPrice/record/index';
import * as CustomerApis from '@/api/custom/customList/index';
import { omit } from "min-dash";
import { priceToChineseCurrency } from '@/utils/common';
export interface IFormData {
  name: string
  projectCategory: string | undefined
  time: any[] | undefined
  reportTitle: string
  reportTitleAddress: string
  invoiceType: number | undefined
  serviceType: number | undefined
  testCategory: string
  testCategoryOther: string
  sampleCategory: string
  sampleCategoryOther: string
  deliveryMethod: number | undefined
  deliveryMethodOther: string
  sampleNature: number | undefined
  sampleNatureOther: string
  testMethod: number | undefined
  reportType: number | undefined
  reportTypeOther: string
  reportStyle: number | undefined
  reportCopies: string
  reportFormat: number | undefined
  reportTimeType: number | undefined
  reportTime: string
  acceptSubcontract: number | undefined
  subcontractDetail: string
  addLimitToReport: number | undefined
  reportLimitDetail: string
  paymentMethod: number | undefined
  paymentMethodOther: string
  remark: string
  [key: string]: any
}

/**
 * @function
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = () => {
  return {
    /** 项目名称 */
    name: '',
    /** 项目类别 */
    projectCategory: undefined,
    /** 合同周期 */
    time: undefined,
    /** 报告抬头 */
    reportTitle: '',
    /** 报告地址 */
    reportTitleAddress: '',
    /** 开票信息类型 */
    invoiceType: undefined,
    /** 服务类型 */
    serviceType: undefined,
    /** 检测类别 */
    testCategory: '',
    /** 检测类别（其他） */
    testCategoryOther: '',
    /** 样品类别 */
    sampleCategory: '',
    /** 样品类别（其他） */
    sampleCategoryOther: '',
    /** 交付方式 */
    deliveryMethod: 0,
    /** 交付方式（其他） */
    deliveryMethodOther: '',
    /** 余样处理 */
    sampleRetention: 0,
    /** 余样处理（其他） */
    sampleRetentionOther: '',
    /** 样品性质 */
    sampleNature: 0,
    /** 样品性质（其他） */
    sampleNatureOther: '',
    /** 检测方法 */
    testMethod: 0,
    /** 报告类型 */
    reportType: 0,
    /** 报告类型（其他） */
    reportTypeOther: '',
    /** 报告形式 */
    reportStyle: 1,
    /** 报告形式(数量) */
    reportCopies: '2',
    /** 报告格式 */
    reportFormat: 0,
    /** 报告时间 */
    reportTimeType: 300,
    /** 报告具体时间 */
    reportTime: '采样完成后一个月',
    /** 是否接受检测项目分包 */
    acceptSubcontract: undefined,
    /** 分包指标 */
    subcontractDetail: '',
    /** 报告是否添加限值 */
    addLimitToReport: undefined,
    /** 添加限值原因 */
    reportLimitDetail: '',
    /** 付款方式 */
    paymentMethod: undefined,
    /** 付款方式（其他） */
    paymentMethodOther: '',
    /** 备注 */
    remark: '',
  }
}

/**
 * @function
 * @desc 获取表单的规则校验
 * @returns 
 */
export const getFormRule = () => {
  return {
    name: [{  required: true, message: '请输入项目名称', trigger: 'blur' }],
  
    projectCategory: [{  required: true, message: '请选择项目类别', trigger: 'blur' }],
    time: [{  required: true, message: '请选择时间', trigger: 'blur' }],

    reportTitle: [{  required: true, message: '请输入报告抬头', trigger: 'blur' }],
    // reportTitleAddress: [{  required: true, message: '请输入报告地址', trigger: 'blur' }],
    // invoiceType: [{  required: true, message: '请选择开票信息类型', trigger: 'blur' }],
    
  
    serviceType: [{  required: true, message: '请选择服务类型', trigger: 'blur' }],
    
    testCategory: [{  required: true, message: '请选择检测类别', trigger: 'blur' }],
    testCategoryOther: [{  required: true, message: '请输入检测类别(其他)', trigger: 'blur' }],
  
    sampleCategory: [{  required: true, message: '请选择样品类别', trigger: 'blur' }],
    sampleCategoryOther: [{  required: true, message: '请输入样品类别(其他)', trigger: 'blur' }],
  
    deliveryMethod: [{  required: true, message: '请选择交付方式', trigger: 'blur' }],
    deliveryMethodOther: [{  required: true, message: '请输入交付方式(其他)', trigger: 'blur' }],
  
    sampleRetention: [{  required: true, message: '请选择余样处理', trigger: 'blur' }],
    sampleRetentionOther: [{  required: true, message: '请输入余样处理(其他)', trigger: 'blur' }],
  
    sampleNature: [{  required: true, message: '请选择样品性质', trigger: 'blur' }],
    sampleNatureOther: [{  required: true, message: '请输入样品性质(其他)', trigger: 'blur' }],
  
    testMethod: [{  required: true, message: '请选择检测方法', trigger: 'blur' }],
  
    reportType: [{  required: true, message: '请选择报告类型', trigger: 'blur' }],
    reportTypeOther: [{  required: true, message: '请输入报告类型(其他)', trigger: 'blur' }],
  
    reportStyle: [{  required: true, message: '请选择报告形式', trigger: 'blur' }],
    reportCopies: [{  required: true, message: '请输入报告形式(数量)', trigger: 'blur' }],
  
    reportFormat: [{  required: true, message: '请选择报告格式', trigger: 'blur' }],
    
    reportTimeType: [{  required: true, message: '请选择报告时间', trigger: 'blur' }],
    reportTime: [{  required: true, message: '请输入报告具体时间', trigger: 'blur' }],
  
    acceptSubcontract: [{  required: true, message: '请选择是否接受检测项目分包', trigger: 'blur' }],
    subcontractDetail: [{  required: true, message: '请输入分包指标', trigger: 'blur' }],
  
    addLimitToReport: [{  required: true, message: '请选择报告是否添加限值', trigger: 'blur' }],
    reportLimitDetail: [{  required: true, message: '请输入添加限值原因', trigger: 'blur' }],
  
    paymentMethod: [{  required: true, message: '请选择付款方式', trigger: 'blur' }],
    paymentMethodOther: [{  required: true, message: '请输入付款方式(其他)', trigger: 'blur' }],
  }
}

export const getTestCategoryOptions = () => {
  return [
    '污染源监督性监测',
    '排污单位自行监测',
    '污染源自动监测设施比对监测',
    '土壤和地下水自行监测',
    '自送样监测环境影响评价现状监测',
    '建设项目环境保护验收监测',
    '建设项目施工期监测',
    '土壤污染状况调查监测',
    '危险废物鉴别监测',
    '突发环境事件应急监测',
    '投诉信访监测',
    '环境质量监测',
    '体系监测',
    '其他',
  ].map(i => ({
    label: i, value: i
  }));
}

// export const getSampleCategoryOptions = () => {
//   return [
//     // 水（含大气降水）和废水
//     '废水',
//     '地下水',
//     '地表水',
//     '工业循环冷却水及锅炉用水',
//     '城镇污水',
  
//     // 土壤和水系沉积物
//     '农林土壤/森林土壤',
//     '土壤',
//     '水系沉积物',
  
//     // 环境空气和废气
//     '环境空气',
//     '无组织废气',
//     '有组织废气',
  
//     '排风罩',
  
//     //固体废物
//     '污泥',
//     '污染土壤',
//     '脱硫石膏',
//     '飞灰',
//     '金属屑',
//     '废盐',
//     '其他废催化剂等',
  
//     '城市污泥',
//     '电磁辐射',
//     '噪声',
//     '振动',
//     '生活饮用水和水源水',
//     '其他'
//   ].map(i => ({
//     label: i, value: i
//   }))
// }

/**
 * @function
 * @desc 判断样品类别是否存在其他
 * @param param0 
 * @returns 
 */
export const isSampleCategoryIncludeOther = ({
  sampleCategory, sampleCategoryOptions
}: {
  sampleCategory: number[]
  sampleCategoryOptions: Array<{ label: string; value: number }>
}) => {
 return sampleCategoryOptions.some(i => sampleCategory.includes(i.value) && i.label === '其他'); 
}

const otherTagStart = 'OTHER_';
const otherTagEnd = '_OTHER';
/**
 * @function
 * @desc【接口请求更新/新增前】对SampleCategory字段进行【组合】
 * @param param0 
 * @returns 
 */
const enCodeSampleCategory = ({
  sampleCategory, sampleCategoryOptions, sampleCategoryOther
}: any) => {
  const exitSampleCategoryOther = isSampleCategoryIncludeOther({
    sampleCategory, sampleCategoryOptions
  });
  const sampleCategoryOtherStr = exitSampleCategoryOther ? `,${otherTagStart}${sampleCategoryOther}${otherTagEnd}` : '';
  const result = `${(sampleCategory || []).filter(i => i !== '其他').join(',')}${sampleCategoryOtherStr}`;
  return result;
}

/**
 * @function
 * @desc 【接口请求表单回显】对SampleCategory字段进行【拆解】
 * @param param0 
 * @returns 
 */
const decodeSampleCategory = ({
  sampleCategoryOptions, sampleCategory
}: any) => {
  const optionsValueList = sampleCategoryOptions.map(i => i.value);
  const list = (sampleCategory || '').split(',');
  const noOtherList = list.filter(i => optionsValueList.includes(i)) as string[];
  const otherItem = list.find(i => (!optionsValueList.includes(i)));
  
  if (otherItem) {
    noOtherList.push('其他');
  }

  const regex = new RegExp(`${otherTagStart}|${otherTagEnd}`, 'g');

  return {
    sampleCategory: noOtherList,
    sampleCategoryOther: otherItem ? (otherItem as string).replace(regex, '') : ''
  };
}

export const formatRequestData = ({
  formData,
  businessInfo,
  customerInfo,
  inspectedInfo,
  sampleCategoryOptions
}: any) => {
  /** 委托方 */
  const { 
    name: customerName, id: customerId,
    contacts: contact, address: location,
    phone,
  } = customerInfo;
  const customer = {
    customerId,
    customerName,
    location,
    contact,
    phone
  };

  /** 受检方 */
  const {  
    id: inspectedCompanyId, name: inspectedCompanyName,
    address: inspectedCompanyAddress, contacts: inspectedContact,
    phone: inspectedPhone
  } = inspectedInfo;
  const inspected = {
    inspectedCompanyId,
    inspectedCompanyName,
    inspectedCompanyAddress,
    inspectedContact,
    inspectedPhone,
  };

  /** 报价单 */
  const { id: businessId } = businessInfo;
  const bussiness = {
    businessId,
    ...pick(businessInfo, [
      'ownerUserId', 'ownerUserName', 'totalPrice'
    ])
  };

  const { 
    sampleCategory, sampleCategoryOther,
    testCategory, testCategoryOther
  } = formData;

  const result = {};
  
  const { time } = formData;
  const [ start, end ] = time;

  Object.assign(result, {
    ...omit(formData, [
      'testCategoryOther', 'sampleCategoryOther', 'time',
      'endTime', 'startTime', 'fileUrl', 'isInspectedSameCustomer',
      'no', 'processInstanceId', 'status', 'totalReceivablePrice'
    ]),
    sampleCategory: enCodeSampleCategory({
      sampleCategory, sampleCategoryOptions, sampleCategoryOther
    }),
    testCategory: testCategoryOther || testCategory,
    ...customer,
    ...inspected,
    ...bussiness,
    startTime: new Date(dayjs(start).format('YYYY-MM-DD 00:00:00')).getTime(),
    endTime: new Date(dayjs(end).format('YYYY-MM-DD 23:59:59')).getTime(),
  });

  return result;
}

export const getTargetValue = ({
  options, value, mapFieldList
}: {
  options: Array<{ label: string; value: string }>, value: string
  mapFieldList: string[]
}) => {
  const target = options.find(item => item.value === value);
  const [targetField, targetOtherField] = mapFieldList;
  if (target) {
    return {
      [targetField]: target.value,
      [targetOtherField]: '',
    }
  } else {
    return {
      [targetField]: '其他',
      [targetOtherField]: value,
    }
  }
}

/**
 * @function
 * @desc format接口返回的数据
 * @param resData 
 */
export const formatResponeData = async ({
  resData, sampleCategoryOptions }: { resData: any; sampleCategoryOptions: any[] }) => {
  const { sampleCategory, testCategory, startTime, endTime } = resData;

  /** 表单数据 */
  const formData = {
    ...omit(resData, []),
    /** 检测类别 */
    ...getTargetValue({
      options: getTestCategoryOptions(),
      value: testCategory,
      mapFieldList: ['testCategory', 'testCategoryOther']
    }),
    /** 样品类别 */
    ...decodeSampleCategory({
      sampleCategoryOptions, sampleCategory
    }),
    /** 受检方是否同委托方 */
    isInspectedSameCustomer: resData['customerId'] === resData['inspectedCompanyId'],
    time: [startTime, endTime]
  };

  /** 委托方 */
  const { customerId, customerName, contact, phone } = resData;
  const customerInfo = await CustomerApis.getCustomerDetail({ id: customerId });
  const customer = {
    ...customerInfo
  };

  /** 受检方 */
  const { 
    inspectedCompanyId, inspectedCompanyName,
    inspectedCompanyAddress, inspectedContact, inspectedPhone
  } = resData;
  const inspected = {
    id: inspectedCompanyId, name: inspectedCompanyName,
    address: inspectedCompanyAddress, contacts: inspectedContact,
    phone: inspectedPhone
  };

  /** 报价单 */
  const business = {
    ...pick(resData, [
      'businessId', 'businessName',
      'ownerUserId', 'ownerUserName', 'totalPrice',
    ]),
    name: resData['businessName'],
    id: resData['businessId']
  };
  /* 加载订单号信息 */
  const priceOrderInfo = await QuotedPriceApis.getQuotePriceDetail({
    id: resData.businessId
  });
  Object.assign(business, {
    ...pick(priceOrderInfo, [
      'discountPercent', 'travelPrice'
    ])
  });

  return Promise.resolve({
    formData,
    customer,
    inspected,
    business,
  });
}

/**
 * @function
 * @desc 获取客户信息
 * @param info 
 * @returns 
 */
export const getCustomerInfo = async (info: any) => {
  const { customerId } = info;
  const customerInfo = await CustomerApis.getCustomerDetail({ id: customerId });
  if (customerInfo) {
    return Promise.resolve(customerInfo);
  } else {
    const { contact } = info;
    return Promise.resolve({
      ...cloneDeep(info),
      ...contact && {
        contacts: contact
      }
    });
  }
}

/**
 * @function
 * @desc 合同变更
 */
export const disableFormItemByAlteration = ({
  action,
  readable
}: {
  action: 'contractAlteration' | 'add' | 'edit' | 'view'
  readable: boolean
}) => {
  if (action === 'contractAlteration') {
    return true;
  } 

  return readable;
}
