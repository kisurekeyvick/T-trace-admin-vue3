export const statusList: any = {
  "1":'启用',
  "2":'停用',
  "3":'遗失',
  "4":'销毁',
}

export const getStatusOptions = () => ([
  { label: '启用', value: '1' },
  { label: '停用', value: '2' },
  { label: '遗失', value: '3' },
  { label: '销毁', value: '4' },
])