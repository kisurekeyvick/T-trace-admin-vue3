export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '合同起草';
  } else if (action === 'edit') {
    return '编辑合同';
  } else {
    return '查看合同';
  }
}