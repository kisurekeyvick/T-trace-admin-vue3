import { cloneDeep } from "lodash-es";

export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

/**
 * @function
 * @desc format 是否分包
 * @param bool 
 */
export const getSubContractFactorFormat = (bool: any) => {
  if (bool === true) {
    return '分包'
  } else if (bool === false) {
    return '自营'
  } else {
    return ''
  }
}

export const formatFactorMethodList = (dataList: any[]): any[] => {
  const result = cloneDeep(dataList).map(item => {
    const { detectionFactors, isSubContractFactor } = item;
    let detectionMethodName = '';
    let detectionName = '';
    let detectionFactorId = null;
    if (Array.isArray(detectionFactors) && detectionFactors.length > 0) {
      detectionMethodName = detectionFactors[0]['detectionMethodName'];
      detectionName = detectionFactors[0]['detectionName'];
      detectionFactorId = detectionFactors[0]['detectionId']
    }
    
    return {
      ...item,
      detectionFactorId,
      detectionName,
      detectionMethodName,
      isSubContractFactorFormat: getSubContractFactorFormat(isSubContractFactor),
    }
  });

  return result;
}