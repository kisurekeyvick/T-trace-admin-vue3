export interface IListItem {
  [key: string]: any
}

export const getTypeList = () => ([
  // { label: '全部', value: '' },
  { label: '废水', value: '1' },
  { label: '噪声', value: '2' },
  { label: '土壤', value: '3' },
])

export const getTypeOptions = () => ([
  { label: '消息类型1', value: '1' },
  { label: '消息类型2', value: '2' },
  { label: '消息类型3', value: '3' },
])

export type IOptions = Array<{ label: string; value: any }>

export const messageEnumList = {
  1: '未读',
  2: '已读'
}