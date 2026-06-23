import { defineConfig, type UserConfigExport } from "@tarojs/cli"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const configDir = dirname(fileURLToPath(import.meta.url))
const surveyCoreSrc = resolve(configDir, "../../../packages/survey-core/src")

export default defineConfig(async (): Promise<UserConfigExport> => ({
  projectName: "questionnaire-miniapp",
  date: "2026-06-23",
  designWidth: 750,
  deviceRatio: {
    640: 2.34 / 2,
    750: 1,
    828: 1.81 / 2
  },
  sourceRoot: "src",
  outputRoot: "dist",
  framework: "react",
  // Taro's dev-mode prebundle uses webpack module federation (remoteEntry.js),
  // which the WeChat Mini Program runtime cannot load -> "module
  // 'prebundle/....core.js' is not defined" -> white screen. Disable it; it is
  // only a recompile-speed optimization and is already off in production builds.
  compiler: {
    type: "webpack5",
    prebundle: { enable: false }
  },
  mini: {
    webpackChain(chain) {
      chain.module.rule("script").include.add(surveyCoreSrc)
    }
  },
  h5: {}
}))
