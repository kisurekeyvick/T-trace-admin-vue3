export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增分包申请';
  } else if (action === 'edit') {
    return '编辑分包申请';
  } else {
    return '查看分包申请';
  }
}
