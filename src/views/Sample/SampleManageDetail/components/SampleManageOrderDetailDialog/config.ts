import { cloneDeep, pick } from 'lodash-es';
import { generateUUID } from '@/utils';
import dayjs from 'dayjs';
import { omit } from 'min-dash';

export type IOptions = Array<{ label: string; value: any }>

export interface IFormData {
  samplingDate: any
  remark: string
  [key:string]: any
}

export const getInitFormData = (): IFormData => {
  return {
    samplingDate: [],
    remark: ''
  }
}

export interface IProductItem {
  /** 检测因子ID */
  detectionId: string
  /** 检测因子名称 */
  detectionName: string
  /** 方法因子ID */
  productID: number
  /** 方法因子名称 */
  productName: string
  [key: string]: any
}

export interface ISampleItem {
  /** 样品编号 */
  detectionSampleCode: string
  /** 采样点位 */
  detectionName: string
  /** 周期 */
  cycle: number
  /** 频次 */
  frequency: number
    /** 属性 */
  attribute: string
  /** 方法因子 */
  product: IProductItem
  [key: string]: any
}

export interface ISampleTmpListItem {
  uuid?: string
  /** 采样模版ID */
  templateMetaId: string
  /** 采样模版名称 */
  templateMetaName: string
  /** 采样信息：方法因子+点位+周期+频次信息等 */
  sampleList: ISampleItem[]
  isAll?: boolean
  [key: string]: any
}

/**
 * @function
 * @desc 拆分方法因子
 * @param param0 
 * @returns 
 */
export const splitFactorMethod = ({
  splitData,
  detectionSampleTmpList
}: {
  splitData: {
    selectItem: ISampleTmpListItem, 
    unSelectItem: ISampleTmpListItem
  }
  detectionSampleTmpList: ISampleTmpListItem[]
}) => {
  const { selectItem, unSelectItem } = splitData;
  const index = detectionSampleTmpList.findIndex(i => {
    return i?.uuid === unSelectItem['uuid'];
  });
  const oldList = cloneDeep(detectionSampleTmpList);

  const result = [
    ...oldList.slice(0, index),
    unSelectItem,
    selectItem,
    ...oldList.slice(index + 1)
  ];

  return result;
}

/**
 * @function
 * @desc 删除列表数据(基于下标进行删除)
 * @param sourceList 
 * @param indexList 
 */
export const mergeArrayByIndexList = ({
  multipleSelection, detectionSampleTmpList
}: {
  multipleSelection: ISampleTmpListItem[]
  detectionSampleTmpList: ISampleTmpListItem[],
}): ISampleTmpListItem[] => {
  const indexList = multipleSelection.map(i => {
    return detectionSampleTmpList.findIndex(t => t.uuid === i.uuid);
  });

  const result = detectionSampleTmpList.reduce((acc: ISampleTmpListItem[], item: ISampleTmpListItem, index) => {
    if (!indexList.includes(index)) {
      acc.push(item);
    }
    return acc;
  }, []);

  const sampleList = multipleSelection.map(item => {
    return item.sampleList;
  }).flat();
  const otherData = {
    ...pick(multipleSelection[0], ['templateMetaId', 'templateMetaName']),
    uuid: generateUUID(),
  }
  const newItem: ISampleTmpListItem = {
    ...otherData, sampleList
  };

  result.push(newItem);

  return result;
}

/**
 * @function
 * @desc format 【方法因子|采样模版】
 * 规则：相同 templateMetaId（非空）合并；如果 templateMetaId 为 null/undefined，则“拆开”——每个样品单独成为一个 ISampleTmpListItem
 */
export const formatDetectionSampleTmpList = ({
  res, recordList
}: {
  res: any; recordList: any[]
}): ISampleTmpListItem[] => {
  const sampleList: ISampleItem[] = recordList.map(item => {
    const { products } = item;
    const otherData = {
      ...pick(item, [
        'detectionSampleCode', 'detectionName', 'cycle', 'frequency',
        'attribute'
      ])
    };

    const productList = products.map((product: any) => {
      return {
        ...otherData,
        product: {
          detectionId: product['detectionId'],
          detectionName: product['detectionName'],
          productID: product['id'],
          productName: product['name']
        }
      } as ISampleItem;
    });
    return productList;
  }).flat();

  const isNullish = (v: any) => v === null || v === undefined;

  /** 基于模版，将 sampleList 进行合并；若 templateMetaId 为空则拆开 */
  const formatList: ISampleTmpListItem[] = [];
  res.forEach((item: any) => {
    const { templateMetaId, templateMetaName, id: productID, detectionId } = item;

    const targetSampleList = sampleList.filter(s => {
      return s.product.detectionId === detectionId && s.product.productID === productID;
    });

    // 情况 A：templateMetaId 为空（null/undefined）——拆开
    if (isNullish(templateMetaId)) {
      targetSampleList.forEach(s => {
        formatList.unshift({
          uuid: generateUUID(),
          templateMetaId: templateMetaId as any, // 保留原值的空态（也可用 '' 看你后端约定）
          templateMetaName: templateMetaName ?? '',
          sampleList: [s]
        });
      });
      return;
    }

    // 情况 B：templateMetaId 非空——合并
    const index = formatList.findIndex(f => f.templateMetaId === templateMetaId && !isNullish(f.templateMetaId));
    if (index > -1) {
      formatList[index].sampleList.unshift(...targetSampleList);
    } else {
      formatList.unshift({
        uuid: generateUUID(),
        templateMetaId,
        templateMetaName,
        sampleList: [...targetSampleList]
      });
    }
  });

  return formatList.filter(i => i.templateMetaId);
};

/**
 * @function
 * @desc 改造全局 【方法因子|采样模版】
 * @param res 
 * @returns 
 */
export const formatGBSampleTmpList = (res: any) => {
  return [{
    templateMetaId: res.id,
    templateMetaName: res.name,
    sampleList: [],
    isAll: true,
    otherInfo: cloneDeep(res),
    uuid: '-1'
  }];
}

/**
 * @function
 * @desc format请求数据
 * @param param0 
 */
export const formatRequestData = ({
  sampleTypeId, formData,
  sampleUserRef, auditUserRef,
  detectionSampleTmpList,
  flatSampleTypeOptions,
  entrustData
}: {
  sampleTypeId: string
  formData: any
  sampleUserRef: any
  auditUserRef: any
  detectionSampleTmpList: ISampleTmpListItem[]
  flatSampleTypeOptions: any[]
  entrustData: any
}) => {
  // const contractVOS = (list: any[]) => {
  //   if (Array.isArray(list) && list.length > 0) {
  //     const productId = list.map(i => i.productId);
  //     const productName = list.map(i => i.productName);
  //     const item = list[0];
  //     return [
  //       {
  //         ...omit(item, ['productId', 'productName']),
  //         productId, productName
  //       }
  //     ]
  //   }

  //   return list;
  // }

  const sampleOrderTemplates = detectionSampleTmpList.map(item => {
    const { templateMetaId, templateMetaName, sampleList, otherInfo } = item;

    let nextSampleList: any[] = sampleList as any[];
    if (otherInfo?.global) {
      const list = detectionSampleTmpList.filter(i => i.isAll !== true).map(i => i.sampleList);
      nextSampleList = list.flat();
    }

    const detailVOS = nextSampleList.map(s => {
      return {
        sampleCode: s.detectionSampleCode,
        productId: [s.product.productID],
        productName: [s.product.productName],
        detectionId: s.product.detectionId,
        detectionName: s.product.detectionName,
        ...pick(s, ['frequency', 'cycle', 'attribute']),
      }
    });

    return {
      samplingOrderId: '', // TODO
      templateId: templateMetaId,
      templateName: templateMetaName,
      data: '{}',
      detailVOS
    }
  });
  
  const sampleTypeTarget = flatSampleTypeOptions.find(samp => samp.value === sampleTypeId);
  const { samplingDate, remark } = formData;

  const { entrustContract } = entrustData;
  const payload = {
    /** 项目编号 */
    projectCode: entrustContract.code,
    /** 项目名称 */
    projectName: entrustContract.projectName,
    /** 委托单ID */
    entrustContractId: entrustContract.id,
    /** 委托单位 */
    ...pick(entrustContract, [
      'entrustOrganization', 'entrustOrganizationCustomerId'
    ]),
    /** 样品类别 */
    sampleTypeId,
    sampleTypeName: sampleTypeTarget?.label || '',
    /** 模板列表详情 */
    sampleOrderTemplates,
    /** 采样时间 */
    samplingDate: dayjs(samplingDate).format('YYYY-MM-DD HH:mm:ss'),
    /** 备注 */
    remark,
    /** 采样人 */
    samplingUserId: sampleUserRef.id,
    samplingUserName: sampleUserRef.nickname,
    /** 审核人 */
    auditorUserId: auditUserRef.id,
    auditorUserName: auditUserRef.nickname,
  };

  return payload;
}