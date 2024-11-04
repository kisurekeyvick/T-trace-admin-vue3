import CryptoJS from 'crypto-js';
import JSEncrypt from 'jsencrypt';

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