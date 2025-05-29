export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增合同评审';
  } else if (action === 'edit') {
    return '编辑合同评审';
  } else {
    return '查看合同评审';
  }
}

export const processKeyList = {
  'ContractReview_market': {
    value: 'ContractReview_market',
    name: '市场意见',
  },
  'ContractReview_field': {
    value: 'ContractReview_field',
    name: '外场意见',
  },
  'ContractReview_lab': {
    value: 'ContractReview_lab',
    name: '实验室意见',
  },
  'ContractReview_composite': {
    value: 'ContractReview_composite',
    name: '综合室意见'
  },
  'ContractReview_final': {
    value: 'ContractReview_final',
    name: '技术负责人评审'
  }
}