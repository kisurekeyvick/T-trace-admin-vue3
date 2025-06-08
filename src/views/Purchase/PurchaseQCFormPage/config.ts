export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增购销起草合同';
  } else if (action === 'edit') {
    return '编辑购销起草合同';
  } else {
    return '查看购销起草合同';
  }
}

/**
 * @function
 * @desc format 报价
 */
export const priceFormat = (record: number): string => {
  return (record || 0)
      .toString()
      .split('.')[0]
      .replace(/(\d)(?=(?:\d{3})+$)/g, '$1,') +
    '.' +
    ((record || 0).toString().split('.')[1] || 0)
}
