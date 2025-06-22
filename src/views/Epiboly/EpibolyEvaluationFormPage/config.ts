export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增验收评价';
  } else if (action === 'edit') {
    return '编辑验收评价';
  } else {
    return '查看验收评价';
  }
}
