<template>
  <ContentWrap>
    <el-form :model="form" label-width="120px" class="w-400px">
      <el-form-item label="证书别名">
        <el-input v-model="form.alias" placeholder="请输入证书别名" />
      </el-form-item>
      <el-form-item label="Keystore密码">
        <el-input v-model="form.password" type="password" placeholder="请输入密码" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleGenerate">生成并下载</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
</template>

<script setup lang="ts">
import { reactive } from 'vue'

const form = reactive({
  alias: '',
  password: ''
})

function loadForge(): Promise<any> {
  return new Promise((resolve) => {
    if ((window as any).forge) {
      resolve((window as any).forge)
    } else {
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/npm/node-forge@1.3.1/dist/forge.min.js'
      script.onload = () => resolve((window as any).forge)
      document.head.appendChild(script)
    }
  })
}

function arrayBufferFromBinary(str: string) {
  const buf = new ArrayBuffer(str.length)
  const view = new Uint8Array(buf)
  for (let i = 0; i < str.length; i++) {
    view[i] = str.charCodeAt(i)
  }
  return buf
}

async function handleGenerate() {
  const forge = await loadForge()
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

  const p12Asn1 = forge.pkcs12.toPkcs12Asn1(keys.privateKey, [cert], form.password, { algorithm: '3des' })
  const p12Der = forge.asn1.toDer(p12Asn1).getBytes()
  const arrayBuf = arrayBufferFromBinary(p12Der)
  const blob = new Blob([arrayBuf], { type: 'application/x-pkcs12' })

  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${form.alias || 'certificate'}.p12`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}
</script>
