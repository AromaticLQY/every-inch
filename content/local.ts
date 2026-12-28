/** 能装在自己电脑上的模型，收哪些看这里。体积由 npm run data:local 从 Hugging Face 和魔搭取。 */
export interface LocalModel {
  id: string; name: string; org: string;
  /** 型号库里的那一条。没人公开考过的，不写。 */ slug?: string;
  /** 型号库没收，但综合考试考过的，写它在考试里的名字。 */ exam?: string;
  /** 压缩好的文件放在哪个仓库、哪一档。两个站同名。 */ repo: string; tag: string;
  /** 文件拆成几份的，Ollama 拉不动，要用 LM Studio。 */ split?: true;
  /** 每次只动用一部分参数的，同样大小里跑得快。写每次动用多少亿。 */ active?: number;
  licence: string;
  /** 魔搭上没有，或者文件不对的。 */ foreignOnly?: true;
}
const unsloth = (name: string) => `unsloth/${name}-GGUF`;
export const LOCAL_MODELS: LocalModel[] = [
  { id: "qwen35-2b", name: "Qwen3.5 2B", org: "alibaba", repo: unsloth("Qwen3.5-2B"), tag: "Q4_K_M", licence: "Apache-2.0" },
  { id: "qwen35-4b", name: "Qwen3.5 4B", org: "alibaba", repo: unsloth("Qwen3.5-4B"), tag: "Q4_K_M", licence: "Apache-2.0" },
  { id: "gemma4-e2b", name: "Gemma 4 E2B", org: "google", repo: unsloth("gemma-4-E2B-it"), tag: "Q4_K_M", licence: "Apache-2.0" },
  { id: "gemma4-e4b", name: "Gemma 4 E4B", org: "google", repo: unsloth("gemma-4-E4B-it"), tag: "Q4_K_M", licence: "Apache-2.0" },
  { id: "qwen35-9b", name: "Qwen3.5 9B", org: "alibaba", slug: "qwen3-5-9b", repo: unsloth("Qwen3.5-9B"), tag: "Q4_K_M", licence: "Apache-2.0" },
  { id: "gemma4-12b", name: "Gemma 4 12B", org: "google", repo: unsloth("gemma-4-12b-it"), tag: "Q4_K_M", licence: "Apache-2.0" },
  { id: "gpt-oss-20b", name: "gpt-oss 20B", org: "openai", exam: "gpt-oss-20b", repo: unsloth("gpt-oss-20b"), tag: "Q4_K_M", active: 36, licence: "Apache-2.0" },
  { id: "muse-glimmer", name: "Muse Glimmer 1.5", org: "meta", slug: "muse-glimmer-1-5-int4", repo: "meta-models/Muse-Glimmer-1.5-30B-GGUF", tag: "latest", licence: "Apache-2.0" },
  { id: "qwen38-27b", name: "Qwen3.8 27B", org: "alibaba", slug: "qwen3-8-27b", repo: unsloth("Qwen3.8-27B"), tag: "UD-Q4_K_M", licence: "Apache-2.0" },
  { id: "gemma4-26b", name: "Gemma 4 26B", org: "google", slug: "gemma-4-26b-a4b", repo: unsloth("gemma-4-26B-A4B-it"), tag: "UD-Q4_K_M", active: 40, licence: "Apache-2.0" },
  { id: "gemma4-31b", name: "Gemma 4 31B", org: "google", slug: "gemma-4-31b", repo: unsloth("gemma-4-31B-it"), tag: "Q4_K_M", licence: "Apache-2.0" },
  { id: "glm47-flash", name: "GLM-4.7 Flash", org: "zai", repo: unsloth("GLM-4.7-Flash"), tag: "Q4_K_M", active: 30, licence: "MIT" },
  { id: "qwen36-35b", name: "Qwen3.6 35B", org: "alibaba", slug: "qwen3-6-35b-a3b", repo: unsloth("Qwen3.6-35B-A3B"), tag: "UD-Q4_K_M", active: 30, licence: "Apache-2.0" },
  { id: "qwen4-35b", name: "Qwen4 35B", org: "alibaba", slug: "qwen4-35b-a3b", repo: unsloth("Qwen4-35B-A3B"), tag: "UD-Q4_K_M", split: true, active: 30, licence: "Apache-2.0" },
  { id: "gpt-oss-120b", name: "gpt-oss 120B", org: "openai", exam: "gpt-oss-120b", repo: "ggml-org/gpt-oss-120b-GGUF", tag: "latest", active: 51, licence: "Apache-2.0", foreignOnly: true },
  { id: "qwen35-122b", name: "Qwen3.5 122B", org: "alibaba", repo: unsloth("Qwen3.5-122B-A10B"), tag: "Q4_K_M", split: true, active: 100, licence: "Apache-2.0" },
  { id: "glm53-flash", name: "GLM-5.3 Flash", org: "zai", slug: "glm-5-3-flash", repo: unsloth("GLM-5.3-Flash"), tag: "UD-Q4_K_XL", split: true, licence: "MIT" },
  { id: "deepseek-v41-flash", name: "DeepSeek V4.1 Flash", org: "deepseek", slug: "deepseek-v4-1-flash-1017", repo: unsloth("DeepSeek-V4.1-Flash-1017"), tag: "UD-Q4_K_XL", split: true, licence: "MIT" },
];
