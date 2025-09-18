import CryptoJS from 'crypto-js';
import JSEncrypt from 'jsencrypt';
import dayjs from 'dayjs';
import { config } from '@/config/axios/config';

//get请求参数拼接
export const getParamsToQuery = (obj: any): string => {
  for (const key in obj) {
      if (obj[key] === undefined) {
          delete obj[key];
      }
  }
  return Object.keys(obj)
      .map(key => `${key}=${obj[key]}`)
      .join('&');
};

export const publicKey = `
-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0ymVS02cpvypA0jFVDHT
FeEcv6K76EPzOu7hqlFubfEJNNNQxKKYnOnWgnYX0wyf37k/+6aVPc3yuQJKJtq/
byMLGAEomaDfd/et8Z4tY7yEQLBiseU3bcJRQurwFkTCTJT+RIFn1GH0kLt0URWM
3KCjWR/ccO20HPSCgRxgXwYgjmFiZoErj/gEYpwJtb/NVvz4jGnnqrrQQMcJjZyw
4/XXzFaOLhaov49whA0bi8trsNaQBbbYX49aelJJLXxMFb4gQkpjt8aJnUZzARam
haxEVPzZY7R7WXMOcoqkGIZI+IAWGR2DuBTIxvYAiHoPLsMSzHzFP7+W++v3v6J1
aQIDAQAB
-----END PUBLIC KEY-----
`;

export const getEncryptorInfo = (strInfo: string): {
  encryptedAesKey: string
  encryptedStr: string
} => {
  const aesKey = CryptoJS.lib.WordArray.random(16);
  const aesKeyBase64 = CryptoJS.enc.Base64.stringify(aesKey);
  const encryptor = new JSEncrypt();
  encryptor.setPublicKey(publicKey);
  const encryptedAesKey = encryptor.encrypt(aesKeyBase64).toString();

  // 2. 生成随机 IV
  const iv = CryptoJS.lib.WordArray.random(16);

  // 3. 执行加密
  const encrypted = CryptoJS.AES.encrypt(strInfo, aesKey, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  // 4. 组合 IV 和密文
  const encryptedData = iv.concat(encrypted.ciphertext);

  // 5. 将组合后的数据进行 Base64 编码
  const encryptedStr = CryptoJS.enc.Base64.stringify(encryptedData);

  return {
    encryptedAesKey, encryptedStr
  };
}

/**
 * @function
 * @desc 校验手机号
 * @param rule 
 * @param value 
 * @param callback 
 */
export const validatePhone = (rule, value, callback) => {
  const reg = /^1[3-9]\d{9}$/;
  if (value === '') {
    callback(new Error('手机号不能为空'));
  } else if (!reg.test(value)) {
    callback(new Error('请输入正确的手机号'));
  } else {
    callback();
  }
}

/**
 * @function
 * @desc 校验手机号、支持座机号
 * @param rule 
 * @param value 
 * @param callback 
 */
export const validatePhoneAndLandline = (rule, value, callback) => {
  const reg = /^(?:(?:\+|00)86)?1[3-9]\d{9}$|^(?:(?:\d{3}-)?\d{8}|(?:\d{4}-)?\d{7,8})(?:-\d+)?$/;
  if (value === '') {
    callback(new Error('手机号不能为空'));
  } else if (!reg.test(value)) {
    callback(new Error('请输入正确的手机号'));
  } else {
    callback();
  }
}

/**
 * @function
 * @desc 校验邮箱
 * @param rule 
 * @param value 
 * @param callback 
 */
export const validateEmail = (rule, value, callback) => {
  const reg = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z]{2,4})+$/;
  if (value === '') {
    callback();
  } else if (!reg.test(value)) {
    callback(new Error('请输入正确的手机号'));
  } else {
    callback();
  }
}

/**
 * @function
 * @desc 判断是否为base64格式
 * @param str 
 * @returns 
 */
export const isBase64 = (str: string) => {
  // 检查长度是否是4的倍数
  if (str.length % 4 !== 0) {
      return false;
  }

  // 正则表达式检查字符集
  const base64Regex = /^[A-Za-z0-9+/]+={0,2}$/;
  return base64Regex.test(str);
}

/**
 * @function
 * @desc 判断是否为http、https链接
 * @param str 
 */
export const isHttpUrl = (str: string) => {
  return /^https?:\/\//.test(str);
}
/**
 * Prefix avatar url with current host when it is not absolute
 */
export const formatAvatarUrl = (url: string) => {
  if (!url) return "";
  if (isHttpUrl(url) || url.startsWith("data:")) return url;
  return window.location.origin+ import.meta.env.VITE_FILE_BUCKET  + url;
};


/**
 * @function
 * @desc 将图片转化为base64
 * @param url 
 */
export const urlPicToBase64 = async (url: string) => {
  if (!url || isBase64(url)) {
    return url;
  }

  if (isHttpUrl(url)) {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
          resolve(reader.result);
      };
      reader.onerror = reject;
    });
  } else {
    return url;
  }
}

export const priceToChineseCurrency = (num1: number) => {
  let num = num1;
  // 检查输入是否为合法数字
  if (isNaN(num) || !num) {
      return '无效数字';
  }

  // 处理负数
  let isNegative = false;
  if (num < 0) {
      isNegative = true;
      num = Math.abs(num);
  }

  // 转换为字符串并分离整数和小数部分
  const numStr = num.toString();
  const parts = numStr.split('.');
  const integerPart = parts[0];
  const decimalPart = parts.length > 1 ? parts[1].padEnd(2, '0').substring(0, 2) : '00';

  // 中文大写数字和单位
  const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const units = ['', '拾', '佰', '仟', '万', '拾', '佰', '仟', '亿', '拾', '佰', '仟', '万'];

  // 转换整数部分
  let chineseInteger = '';
  const length = integerPart.length;
  for (let i = 0; i < length; i++) {
      const digit = parseInt(integerPart[i]);
      const position = length - i - 1;

      if (digit !== 0) {
          chineseInteger += digits[digit] + units[position];
      } else {
          // 处理零的情况
          if (i < length - 1 && parseInt(integerPart[i + 1]) !== 0 && !chineseInteger.endsWith('零')) {
              chineseInteger += '零';
          }
      }
  }

  // 处理整数部分为零的情况
  if (chineseInteger === '') {
      chineseInteger = '零';
  }

  // 转换小数部分（角分）
  let chineseDecimal = '';
  const jiao = parseInt(decimalPart[0]);
  const fen = parseInt(decimalPart[1]);

  if (jiao !== 0) {
      chineseDecimal += digits[jiao] + '角';
  }

  if (fen !== 0) {
      chineseDecimal += digits[fen] + '分';
  }

  // 组合结果
  let result = '';
  if (isNegative) {
      result += '负';
  }
  result += chineseInteger + '元';

  if (chineseDecimal === '') {
      result += '整';
  } else {
      result += chineseDecimal;
  }

  return result;
}

/**
 * @function
 * @desc format请求的查询参数
 */
export const getTimeList = (source, nameList: string[] | string) => {
  if (Array.isArray(source) && source.length > 0) {
    const [start, end] = source;
    const [leftName, rightName] = nameList;

    const startTime = `${new Date(dayjs(start).format('YYYY-MM-DD 00:00:00')).getTime()}`;
    const endTime = `${new Date(dayjs(end).format('YYYY-MM-DD 23:59:59')).getTime()}`;

    if (Array.isArray(nameList)) {
      return {
        [leftName]: startTime, 
        [rightName]: endTime
      };
    } else {
      return {
        [nameList]: [startTime, endTime]
      }
    }
  } else {
    return {};
  }
}

export const downloadFileByPromise = (url: string, filename: string) => {
  return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', url, true);
      xhr.responseType = 'blob';
      xhr.onload = function () {
          if (xhr.status === 200) {
              const blob = new Blob([xhr.response], {
                  type: xhr.getResponseHeader('Content-Type') || undefined,
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = filename ? filename : '未命名文件';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
              resolve(true);
          } else {
            reject(new Error(`Request failed with status ${xhr.status}`));
          }
      };

      xhr.onerror = function() {
        reject(new Error('Request failed'));
      };

      xhr.send();
  });
};

export const getFileTypeByUrl = (url: string) => {
  const strList = url.split('.');
  if (Array.isArray(strList) && strList.length > 1) {
    return strList[strList.length - 1];
  }

  return '';
}

/**
 * @function
 * @desc 获取文件完整路径
 * @param fileUrl 
 * @returns 
 */
export const getFileFullPath = (fileUrl: string) => {
  return `${config.file_prePath}${fileUrl}`;
}

/**
 * @function
 * @desc 通过url 下载文件
 * @param url 
 * @param fileName 
 */
export const downloadFile = ({
  fileUrl, fileName, isRelativePath
}: {
  fileUrl: string, fileName?: string, isRelativePath: boolean
}) => {
  const xhr = new XMLHttpRequest();
  const url = isRelativePath ? `${config.file_prePath}${fileUrl}` : fileUrl;
  xhr.open('GET', url, true);
  xhr.responseType = 'blob';
  xhr.onload = function () {
      if (xhr.status === 200) {
          const blob = new Blob([xhr.response], {
              type: xhr.getResponseHeader('Content-Type') || undefined,
          });
          const urlData = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = urlData;
          a.download = fileName || 'filename';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(urlData);
      }
  };
};

/**
 * @function
 * @desc 使用 HSL 颜色空间生成更美观的随机颜色
 * @returns 
 */
export const getRandomHslColor = () => {
  const h = Math.floor(Math.random() * 360);
  const s = Math.floor(Math.random() * 30) + 70; // 保持较高的饱和度
  const l = Math.floor(Math.random() * 30) + 50; // 保持中等亮度
  return `hsl(${h}, ${s}%, ${l}%)`;
}

/**
 * @function
 * @desc format 报价
 */
export const priceFormat = (record: number): string => {
  return (record || 0)
      .toString()
      .split('.')[0]
      .replace(/(\d)(?=(?:\d{3})+$)/g, '$1,') +
    '.' +
    ((record || 0).toString().split('.')[1] || 0)
}