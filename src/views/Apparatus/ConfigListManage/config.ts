export interface IListItem {
  [key: string]: any
}

export const getApparatusTypeList = () => ([
  { label: '校准仪', value: '1' },
  { label: '采样仪', value: '2' },
])

export const getOnlineList = () => ([
  { label: '全部', value: '' },
  { label: '在线', value: true },
  { label: '离线', value: false },
])

export const getApparatusStatusList = () => ([
  { label: '全部', value: '' },
  { label: '状态1', value: '1' },
  { label: '状态2', value: '2' },
  { label: '状态3', value: '3' },
])

export const getProjectOptionsList = () => ([
  { label: '项目性质1', value: '1' },
  { label: '项目性质2', value: '2' },
  { label: '项目性质3', value: '3' },
])

export const getOperateStatusOptionsList = () => ([
  { label: '空闲', value: 1 },
  { label: '使用中', value: 2 },
]);

export const getStatusOptionsList = () => ([
  { label: '启用', value: 0 },
  { label: '禁用', value: 1 },
]);

export type IOptions = Array<{ label: string; value: any }>