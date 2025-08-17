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
 * @param param0 
 * @returns 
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
    const productList = products.map(product => {
      const { detectionFactor } = product;
      return {
        ...otherData,
        product: {
          detectionId: detectionFactor['detectionId'],
          detectionName: detectionFactor['detectionName'],
          productID: product['id'],
          productName: product['name']
        }
      };
    });
    return productList;
  }).flat();

  /** 基于模版，将sampleList进行合并 */
  const formatList: ISampleTmpListItem[] = [];
  res.forEach(item => {
    const { templateMetaId, templateMetaName, id: productID, detectionFactor } = item;
    const { detectionId } = detectionFactor;
    const index = formatList.findIndex(formatItem => formatItem.templateMetaId === templateMetaId);
    const targetSampleList = sampleList.filter(i => {
      return i.product.detectionId === detectionId && i.product.productID === productID;
    });

    if (index > -1) {
      /** 出现重复模版，这放在一起 */
      formatList[index].sampleList.unshift(...targetSampleList);
    } else {
      const formatItem: ISampleTmpListItem = {
        uuid: generateUUID(),
        templateMetaId, templateMetaName,
        sampleList: [...targetSampleList]
      };

      formatList.unshift(formatItem);
    }
  });

  return formatList;
}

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
  entrustId, sampleTypeId, formData,
  sampleUserRef, auditUserRef,
  detectionSampleTmpList,
  flatSampleTypeOptions
}: {
  entrustId: string,
  sampleTypeId: string
  formData: any
  sampleUserRef: any
  auditUserRef: any
  detectionSampleTmpList: ISampleTmpListItem[]
  flatSampleTypeOptions: any[]
}) => {
  const contractVOS = (list: any[]) => {
    if (Array.isArray(list) && list.length > 0) {
      const productId = list.map(i => i.productId);
      const productName = list.map(i => i.productName);
      const item = list[0];
      return [
        {
          ...omit(item, ['productId', 'productName']),
          productId, productName
        }
      ]
    }

    return list;
  }

  const sampleOrderTemplates = detectionSampleTmpList.map(item => {
    const { templateMetaId, templateMetaName, sampleList } = item;
    const detailVOS = sampleList.map(s => {
      return {
        sampleCode: s.detectionSampleCode,
        productId: s.product.productID,
        productName: s.product.productName,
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
      detailVOS: contractVOS(detailVOS)
    }
  });
  const sampleTypeTarget = flatSampleTypeOptions.find(samp => samp.value === sampleTypeId);
  const { samplingDate, remark } = formData;
  const payload = {
    /** 委托单ID */
    entrustContractId: entrustId,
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