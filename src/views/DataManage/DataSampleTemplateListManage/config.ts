export interface IListItem {
    [key: string]: any
  }
  
export type IOptions = Array<{ label: string; value: any }>

export const getGlobalMap = (bool: boolean) => {
  if (bool) {
    return {
      label: '全局',
      tagType: 'success',
    }
  } else {
    return {
      label: '非全局',
      tagType: 'info'
    }
  }
} 