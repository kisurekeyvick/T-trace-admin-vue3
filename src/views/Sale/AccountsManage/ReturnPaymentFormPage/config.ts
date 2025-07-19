export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增回款申请';
  } else if (action === 'edit') {
    return '编辑回款申请';
  }

  return '';
}
