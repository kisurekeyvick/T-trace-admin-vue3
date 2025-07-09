export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增用印申请';
  } else if (action === 'edit') {
    return '编辑用印申请';
  }

  return '';
}
