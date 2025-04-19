export type IOptions = Array<{ label: string; value: any }>

export interface IListItem {
  [key: string]: any
}

export const getVerifyStatusList = () => ([
  { label: '是', value: 1 },
  { label: '否', value: 2 },
])


