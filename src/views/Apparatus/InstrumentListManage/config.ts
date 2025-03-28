export interface IListItem {
  [key: string]: any
}

export const getOperateStatusOptionsList = () => ([
  { label: '空闲', value: 1 },
  { label: '使用中', value: 2 },
]);

/** 设备状态选项 */
export const getStatusOptionsList = () => ([
  { label: '在用', value: 0 },
  { label: '维修', value: 0 },
  { label: '报废', value: 0 },
  { label: '停用', value: 1 },
]);

/** 检定选项 */
export const getCheckTypeOptionsList = () => ([
  { label: '检定', value: 0 },
  { label: '功能检查', value: 1 },
  { label: '不检定', value: 2 },
]);

export type IOptions = Array<{ label: string; value: any }>