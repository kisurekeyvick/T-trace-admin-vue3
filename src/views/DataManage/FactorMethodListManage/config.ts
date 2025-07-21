import { cloneDeep } from "lodash-es";

export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

export const formatFactorMethodList = (dataList: any[]) => {
  const result = cloneDeep(dataList).map(item => {
    const { detectionFactors } = item;
    let detectionMethodName = '';
    let detectionName = '';
    if (Array.isArray(detectionFactors) && detectionFactors.length > 0) {
      detectionMethodName = detectionFactors[0]['detectionMethodName'];
      detectionName = detectionFactors[0]['detectionName'];
    }
    
    return {
      ...item,
      detectionName,
      detectionMethodName
    }
  });

  return result;
}