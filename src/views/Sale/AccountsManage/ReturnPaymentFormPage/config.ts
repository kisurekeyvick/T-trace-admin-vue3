export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增收款登记';
  } else if (action === 'edit') {
    return '编辑收款登记';
  }

  return '';
}
