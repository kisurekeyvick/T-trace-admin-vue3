export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '合同起草';
  } else if (action === 'edit') {
    return '编辑合同';
  } else if (action === 'contractAlteration') {
    return '合同变更';
  } else if (action === 'alterationView') {
    return '查看合同变更';
  } else {
    return '查看合同';
  }
}