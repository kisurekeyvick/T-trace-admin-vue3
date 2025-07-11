export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增采购申请';
  } else if (action === 'edit') {
    return '编辑采购申请';
  }

  return '';
}
