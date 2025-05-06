export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增采购合同';
  } else if (action === 'edit') {
    return '编辑采购合同';
  } else {
    return '查看采购合同';
  }
}