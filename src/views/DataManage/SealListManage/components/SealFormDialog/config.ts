import forge from 'node-forge';

export interface IFormData {
  sealName: string
  sealImagePath: string
  sealHeight: number
  sealWidth: number
  status: any
  // deptIds: any
  sealType: number | undefined
  description: string
  sealKeeperId?: any,
  sealKeeperName?: any,
  alias?: any
  keystorePass?: any
  p12FilePath?: any
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    sealName: '',
    sealImagePath: '',
    sealHeight: 50,
    sealWidth: 50,
    status: undefined,
    sealType: undefined,
    // deptIds: undefined,
    description: '',
    sealKeeperId: '',
    sealKeeperName: '',
    alias: '',
    keystorePass: '',
    p12FilePath: '',
  }
}

const arrayBufferFromBinary = (str: string) => {
  const buf = new ArrayBuffer(str.length);
  const view = new Uint8Array(buf);
  for (let i = 0; i < str.length; i++) {
    view[i] = str.charCodeAt(i);
  }
  return buf;
}

/**
 * @function
 * @desc 生成证书
 */
export const generateCertificateInfo = (form: any) => {
  const pki = forge.pki
  const keys = pki.rsa.generateKeyPair({ bits: 2048, workers: 2 })
  const cert = pki.createCertificate()
  cert.publicKey = keys.publicKey
  cert.serialNumber = '01'
  cert.validity.notBefore = new Date()
  cert.validity.notAfter = new Date()
  cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 1)
  const attrs = [{ name: 'commonName', value: form.alias || 'user' }]
  cert.setSubject(attrs)
  cert.setIssuer(attrs)
  cert.sign(keys.privateKey, forge.md.sha256.create())

  const p12Asn1 = forge.pkcs12.toPkcs12Asn1(
    keys.privateKey,
    [cert],
    form.keystorePass,
    {
      algorithm: '3des',
      friendlyName: form.alias || 'certificate',
      generateLocalKeyId: true
    }
  )
  const p12Der = forge.asn1.toDer(p12Asn1).getBytes()
  const arrayBuf = arrayBufferFromBinary(p12Der)
  const blob = new Blob([arrayBuf], { type: 'application/x-pkcs12' })

  /**
   * @function
   * @desc 下载文件
   */
  const downLoadFile = () => {
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${form.alias || 'certificate'}.p12`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  };

  return {
    blob,
    downLoadFile
  }
}
