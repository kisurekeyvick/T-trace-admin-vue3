export type IActiveTab = 'entrustInfo' | 'factorMethod' | 'measurePoints'

export type IOptions = Array<{ label: string; value: any }>

export const getTestMainBody = () => ([
  { label: '污染源', value: '1' },
  { label: '大环境', value: '2' },
  { label: '污染源+大环境', value: '3' },
])