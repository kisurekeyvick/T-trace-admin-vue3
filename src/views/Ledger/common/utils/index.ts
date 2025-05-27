export const getFileNameByHeader = ({
  headers, otherName
}: {
  headers: any, otherName: string
}) => {
  const disposition = headers.get('content-disposition');
  const filename = decodeURI(disposition.split('filename=')[1]);
  return filename || otherName;
}