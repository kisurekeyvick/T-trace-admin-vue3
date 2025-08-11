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
    const { detectionFactor, isSubContractFactor } = item;

    return {
      ...item,
      ...detectionFactor,
      detectionFactorId: detectionFactor['detectionId'],
      isSubContractFactorFormat: getSubContractFactorFormat(isSubContractFactor),
    }
  });

  return result;
}