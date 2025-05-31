
function getFileNameByHeader(headers: any, fallback: string): string {
  const disposition = headers['content-disposition'] || headers['Content-Disposition'] || '';
  let filename = fallback;
  const matches = disposition.match(/filename\*=utf-8''([^;]+)|filename="?([^"]+)"?/i);
  if (matches) {
    filename = decodeURIComponent(matches[1] || matches[2]);
  }
  return filename;
}


function download0(blob: Blob, fileName: string, mimeType: string) {
  const realBlob = blob instanceof Blob ? blob : new Blob([blob], { type: mimeType });
  const url = window.URL.createObjectURL(realBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}


const download = {

  excel: (raw: { data: Blob, info?: any }, otherName?: string) => {
    const { data, info = {} } = raw || {};
    const headers = info.headers || {};
    const filename = getFileNameByHeader(headers, otherName || 'download.xlsx');
    download0(data, filename, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  },

  word: (raw: { data: Blob, info?: any }, otherName?: string) => {
    const { data, info = {} } = raw || {};
    const headers = info.headers || {};
    const filename = getFileNameByHeader(headers, otherName || 'download.docx');
    download0(data, filename, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  },

  pdf: (raw: { data: Blob, info?: any }, otherName?: string) => {
    const { data, info = {} } = raw || {};
    const headers = info.headers || {};
    const filename = getFileNameByHeader(headers, otherName || 'download.pdf');
    download0(data, filename, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  },

  /**
   * Zip 文件下载
   */
  zip: (raw: { data: Blob, info?: any }, otherName?: string) => {
    const { data, info = {} } = raw || {};
    const headers = info.headers || {};
    const filename = getFileNameByHeader(headers, otherName || 'download.zip');
    download0(data, filename, 'application/zip');
  },


  html: (raw: { data: Blob, info?: any }, otherName?: string) => {
    const { data, info = {} } = raw || {};
    const headers = info.headers || {};
    const filename = getFileNameByHeader(headers, otherName || 'download.html');
    download0(data, filename, 'text/html');
  },


  markdown: (raw: { data: Blob, info?: any }, otherName?: string) => {
    const { data, info = {} } = raw || {};
    const headers = info.headers || {};
    const filename = getFileNameByHeader(headers, otherName || 'download.md');
    download0(data, filename, 'text/markdown');
  },

 
  image: ({
    url,
    canvasWidth,
    canvasHeight,
    drawWithImageSize = true
  }: {
    url: string
    canvasWidth?: number
    canvasHeight?: number
    drawWithImageSize?: boolean
  }) => {
    const image = new Image();
    image.src = url;
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = canvasWidth || image.width;
      canvas.height = canvasHeight || image.height;
      const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      if (drawWithImageSize) {
        ctx.drawImage(image, 0, 0, image.width, image.height);
      } else {
        ctx.drawImage(image, 0, 0);
      }
      const url2 = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url2;
      a.download = 'image.png';
      a.click();
    }
  }
}

export default download;
