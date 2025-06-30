/**
 * @function
 * @desc 获取合同状态
 * @returns 
 */
export const statusList = {
  '0': { label: '草稿', tagType: 'info', },
  '10': { label: '审核中', tagType: 'info', },
  '20': { label: '审核退回', tagType: 'danger', },
  '30': { label: '审核通过', tagType: 'success', },
}

export const getStatusOptions = () => {
  return [
    { label: '草稿', value: 0 },
    { label: '审核中', value: 10 },
    { label: '审核退回', value: 20 },
    { label: '审核通过', value: 25 },
  ]
}