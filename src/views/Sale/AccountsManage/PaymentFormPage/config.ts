export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增付款申请';
  } else if (action === 'edit') {
    return '编辑付款申请';
  }

  return '';
}
