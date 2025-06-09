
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
    download0(data, filename, 'application/pdf');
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
  },

  base64ToFile: (base64: any, fileName: string) => {
    // 将base64按照 , 进行分割 将前缀  与后续内容分隔开
    const data = base64.split(',')
    // 利用正则表达式 从前缀中获取图片的类型信息（image/png、image/jpeg、image/webp等）
    const type = data[0].match(/:(.*?);/)[1]
    // 从图片的类型信息中 获取具体的文件格式后缀（png、jpeg、webp）
    const suffix = type.split('/')[1]
    // 使用atob()对base64数据进行解码  结果是一个文件数据流 以字符串的格式输出
    const bstr = window.atob(data[1])
    // 获取解码结果字符串的长度
    let n = bstr.length
    // 根据解码结果字符串的长度创建一个等长的整形数字数组
    // 但在创建时 所有元素初始值都为 0
    const u8arr = new Uint8Array(n)
    // 将整形数组的每个元素填充为解码结果字符串对应位置字符的UTF-16 编码单元
    while (n--) {
      // charCodeAt()：获取给定索引处字符对应的 UTF-16 代码单元
      u8arr[n] = bstr.charCodeAt(n)
    }

    // 将File文件对象返回给方法的调用者
    return new File([u8arr], `${fileName}.${suffix}`, {
      type: type
    })
  }
}

export default download;
