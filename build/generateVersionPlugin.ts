import { Plugin } from 'vite'
import { readFileSync } from 'fs'
import { resolve } from 'path'

export function generateVersionPlugin(): Plugin {
  return {
    name: 'generate-version-plugin',
    apply: 'build',
    generateBundle() {
      const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8'))
      const versionInfo = {
        version: pkg.version,
        lastBuildTime: new Date().toISOString()
      }
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify(versionInfo, null, 2)
      })
    }
  }
}
