import { cloneDeep } from "lodash-es";

export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

export const formatFactorMethodList = (dataList: any[]) => {
  const result = cloneDeep(dataList).map(item => {
    const { detectionFactors } = item;
    let detectionMethodName = '';
    if (Array.isArray(detectionFactors) && detectionFactors.length > 0) {
      detectionMethodName = detectionFactors[0]['detectionMethodName'];
    }
    
    return {
      ...item,
      detectionMethodName
    }
  });

  return result;
}