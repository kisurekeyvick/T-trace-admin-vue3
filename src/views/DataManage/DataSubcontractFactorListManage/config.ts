
export const statusList = {
  '0': { label: '弃用', tagType: 'danger', },
  '1': { label: '启用', tagType: 'success', },
}

export const getStatusOptions = () => [
  { label: '弃用', value: 0 },
  { label: '启用', value: 1 },
]