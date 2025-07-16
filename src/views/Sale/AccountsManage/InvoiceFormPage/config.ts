export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增开票申请';
  } else if (action === 'edit') {
    return '编辑开票申请';
  }

  return '';
}
