/**
 * @function
 * @desc 获取状态
 * @returns 
 */
export const statusList = {
  '-1': { label: '未开始', tagType: 'info', },
  '1': { label: '审批中', tagType: 'primary', },
  '2': { label: '审批通过', tagType: 'success', },
  '3': { label: '审批不通过', tagType: 'danger', },
  '4': { label: '已取消', tagType: 'warning', },
}

export const getStatusOptions = () => {
  return [
    { label: '未开始', value: -1 },
    { label: '审批中', value: 1 },
    { label: '审批通过', value: 2 },
    { label: '审批不通过', value: 3 },
    { label: '已取消', value: 4 },
  ]
}

export const canEdit  = (record: any) => {
  const { status } = record;
  return [-1].includes(Number(status));
}

export const canDelete  = (record: any) => {
  const { status } = record;
  return [2,3,4].includes(Number(status));
}