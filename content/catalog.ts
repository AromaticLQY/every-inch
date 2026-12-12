import type { Catalog } from "../src/lib/domain.ts";

/** Original editorial seeds. No product run or score is fabricated. */
export const CATALOG: Catalog = {
  "scenarios": [
    {
      "id": "marketing",
      "slug": "marketing",
      "title": "营销内容",
      "summary": "把事实、资料和受众要求变成可核对的内容。",
      "accent": "berry"
    },
    {
      "id": "ecommerce",
      "slug": "ecommerce",
      "title": "电商运营",
      "summary": "先保住商品事实，再制作上架资料和图文方案。",
      "accent": "sand"
    },
    {
      "id": "education",
      "slug": "education",
      "title": "教育学习",
      "summary": "围绕给定材料做讲解、练习和可跟做教程。",
      "accent": "sage"
    },
    {
      "id": "admin",
      "slug": "admin",
      "title": "行政与项目协作",
      "summary": "从会议、表格和记录中留下清楚的下一步。",
      "accent": "blue"
    }
  ],
  "tasks": [
    {
      "id": "channel-copy",
      "slug": "channel-copy",
      "scenarioId": "marketing",
      "title": "一份事实，写三种渠道文案",
      "summary": "用一份小样完成“三份中文文案 + 发布检查表”，再判断是否适合自己的条件。",
      "input": "产品事实表、受众与禁用表述",
      "output": "三份中文文案 + 发布检查表",
      "audience": "内容运营与小团队",
      "difficulty": "beginner",
      "minutes": 20,
      "aliases": [
        "推广",
        "公众号",
        "小红书",
        "营销"
      ]
    },
    {
      "id": "cited-brief",
      "slug": "cited-brief",
      "scenarioId": "marketing",
      "title": "把公开资料做成带出处的简报",
      "summary": "用一份小样完成“一页简报 + 断言出处表”，再判断是否适合自己的条件。",
      "input": "获准使用的公开资料包与问题",
      "output": "一页简报 + 断言出处表",
      "audience": "产品、运营与研究助理",
      "difficulty": "beginner",
      "minutes": 25,
      "aliases": [
        "引用",
        "研究",
        "简报"
      ]
    },
    {
      "id": "interview-proposal",
      "slug": "interview-proposal",
      "scenarioId": "marketing",
      "title": "客户访谈整理成提案",
      "summary": "用一份小样完成“带出处的一页提案”，再判断是否适合自己的条件。",
      "input": "去标识化访谈转写与需求问题",
      "output": "带出处的一页提案",
      "audience": "咨询、运营与接单者",
      "difficulty": "beginner",
      "minutes": 25,
      "aliases": [
        "客户",
        "需求",
        "提案",
        "访谈"
      ]
    },
    {
      "id": "product-listing",
      "slug": "product-listing",
      "scenarioId": "ecommerce",
      "title": "整理一套商品上架资料",
      "summary": "用一份小样完成“标题、卖点、规格表与配图方案”，再判断是否适合自己的条件。",
      "input": "商品规格、实拍图和渠道限制",
      "output": "标题、卖点、规格表与配图方案",
      "audience": "店铺运营与独立卖家",
      "difficulty": "beginner",
      "minutes": 25,
      "aliases": [
        "上新",
        "电商",
        "卖点",
        "图文"
      ]
    },
    {
      "id": "product-compare",
      "slug": "product-compare",
      "scenarioId": "ecommerce",
      "title": "多件商品，统一属性口径",
      "summary": "用一份小样完成“可导入的商品属性对照表”，再判断是否适合自己的条件。",
      "input": "多商品资料与统一字段清单",
      "output": "可导入的商品属性对照表",
      "audience": "商品运营与采购助理",
      "difficulty": "beginner",
      "minutes": 20,
      "aliases": [
        "SKU",
        "规格",
        "属性",
        "单位"
      ]
    },
    {
      "id": "study-kit",
      "slug": "study-kit",
      "scenarioId": "education",
      "title": "把材料做成讲解和练习",
      "summary": "用一份小样完成“初学者讲解、练习、答案与反馈”，再判断是否适合自己的条件。",
      "input": "获准使用的短篇学习材料",
      "output": "初学者讲解、练习、答案与反馈",
      "audience": "学习者与培训讲师",
      "difficulty": "beginner",
      "minutes": 25,
      "aliases": [
        "知识",
        "练习",
        "答案",
        "课程"
      ]
    },
    {
      "id": "study-tutorial",
      "slug": "study-tutorial",
      "scenarioId": "education",
      "title": "把说明写成可跟做的教程",
      "summary": "用一份小样完成“步骤、检查点与错误补救”，再判断是否适合自己的条件。",
      "input": "固定操作说明与目标读者条件",
      "output": "步骤、检查点与错误补救",
      "audience": "讲师与内部培训者",
      "difficulty": "beginner",
      "minutes": 20,
      "aliases": [
        "教程",
        "操作",
        "培训"
      ]
    },
    {
      "id": "bookmark-kit",
      "slug": "bookmark-kit",
      "scenarioId": "education",
      "title": "把收藏变成材料包",
      "summary": "用一份小样完成“带原链接和用途的材料索引”，再判断是否适合自己的条件。",
      "input": "有权使用的链接、摘录与工作问题",
      "output": "带原链接和用途的材料索引",
      "audience": "知识工作者与学习者",
      "difficulty": "beginner",
      "minutes": 20,
      "aliases": [
        "收藏",
        "资料",
        "材料包",
        "知识"
      ]
    },
    {
      "id": "meeting-actions",
      "slug": "meeting-actions",
      "scenarioId": "admin",
      "title": "会议纪要转行动清单",
      "summary": "用一份小样完成“决策、行动项与待澄清问题表”，再判断是否适合自己的条件。",
      "input": "去标识化会议转写与时间基准",
      "output": "决策、行动项与待澄清问题表",
      "audience": "项目协作与行政人员",
      "difficulty": "beginner",
      "minutes": 15,
      "aliases": [
        "会议",
        "纪要",
        "负责人",
        "截止时间"
      ]
    },
    {
      "id": "csv-clean",
      "slug": "csv-clean",
      "scenarioId": "admin",
      "title": "清洗表格，核对汇总数字",
      "summary": "用一份小样完成“清洗后的 CSV + 核对记录”，再判断是否适合自己的条件。",
      "input": "固定 CSV、字段类型与去重规则",
      "output": "清洗后的 CSV + 核对记录",
      "audience": "运营与项目助理",
      "difficulty": "beginner",
      "minutes": 20,
      "aliases": [
        "数据",
        "清洗",
        "去重",
        "CSV"
      ]
    },
    {
      "id": "data-brief",
      "slug": "data-brief",
      "scenarioId": "admin",
      "title": "把数据变成一页结论",
      "summary": "用一份小样完成“带依据的一页结论与解释图方案”，再判断是否适合自己的条件。",
      "input": "已核实的同口径表格与汇报问题",
      "output": "带依据的一页结论与解释图方案",
      "audience": "运营、项目负责人与汇报者",
      "difficulty": "beginner",
      "minutes": 25,
      "aliases": [
        "周报",
        "汇报",
        "结论",
        "图表"
      ]
    }
  ],
  "products": [
    {
      "id": "chatgpt",
      "slug": "chatgpt",
      "name": "ChatGPT",
      "summary": "用于对话与文件处理的候选应用。",
      "url": "https://chatgpt.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "browser"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-openai-files",
      "pricingCheckedAt": null,
      "privacy": "仅使用公开或去标识化材料；账户条款、数据保留与地区可用性须在试用前确认。",
      "setup": "需要自己的账号；当前套餐和地区未实测。",
      "exportFormats": [
        "文本",
        "文件（依账户可用能力）"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "官方帮助说明可上传文件和音频；类型与额度以当前账户为准。",
          "sourceIds": [
            "src-openai-files"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "channel-copy",
        "cited-brief",
        "interview-proposal",
        "product-listing",
        "product-compare",
        "study-kit",
        "study-tutorial",
        "meeting-actions",
        "data-brief",
        "csv-clean"
      ]
    },
    {
      "id": "claude",
      "slug": "claude",
      "name": "Claude",
      "summary": "用于阅读资料、写作和文件处理的候选应用。",
      "url": "https://claude.ai/",
      "category": "AI 助手",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "browser"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-claude-files",
      "pricingCheckedAt": null,
      "privacy": "仅使用公开或去标识化材料；账户条款、数据保留与地区可用性须在试用前确认。",
      "setup": "需要自己的账号；当前套餐和地区未实测。",
      "exportFormats": [
        "文本",
        "文件（依账户可用能力）"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "官方帮助说明支持在对话或项目中上传文档；文件处理有类型限制。",
          "sourceIds": [
            "src-claude-files"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "channel-copy",
        "cited-brief",
        "interview-proposal",
        "product-listing",
        "product-compare",
        "study-kit",
        "study-tutorial",
        "meeting-actions",
        "data-brief"
      ]
    },
    {
      "id": "kimi",
      "slug": "kimi",
      "name": "Kimi",
      "summary": "中文材料整理和写作的候选应用。",
      "url": "https://www.kimi.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "browser"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-kimi",
      "pricingCheckedAt": null,
      "privacy": "仅使用公开或去标识化材料；账户条款、数据保留与地区可用性须在试用前确认。",
      "setup": "需要自己的账号；当前套餐和地区未实测。",
      "exportFormats": [
        "文本（待核验导出能力）"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "中文材料整理和写作的候选应用。",
          "sourceIds": [
            "src-kimi"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "channel-copy",
        "cited-brief",
        "interview-proposal",
        "product-listing",
        "product-compare",
        "study-kit",
        "study-tutorial",
        "meeting-actions",
        "data-brief"
      ]
    },
    {
      "id": "gemini",
      "slug": "gemini",
      "name": "Gemini",
      "summary": "文件分析和中文内容制作的候选应用。",
      "url": "https://gemini.google.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "browser"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-gemini-files",
      "pricingCheckedAt": null,
      "privacy": "仅使用公开或去标识化材料；账户条款、数据保留与地区可用性须在试用前确认。",
      "setup": "需要自己的账号；当前套餐和地区未实测。",
      "exportFormats": [
        "文本",
        "文件（依账户可用能力）"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "官方帮助说明可上传并分析文件；上下文与上传限制依账户而异。",
          "sourceIds": [
            "src-gemini-files"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "channel-copy",
        "cited-brief",
        "interview-proposal",
        "product-listing",
        "product-compare",
        "study-kit",
        "study-tutorial",
        "meeting-actions",
        "data-brief",
        "csv-clean"
      ]
    },
    {
      "id": "notebooklm",
      "slug": "notebooklm",
      "name": "NotebookLM / Gemini Notebook",
      "summary": "围绕给定来源开展研究与学习的候选产品；名称以当前官方入口为准。",
      "url": "https://notebooklm.google.com/",
      "category": "材料研究",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "browser"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-notebooklm",
      "pricingCheckedAt": null,
      "privacy": "仅使用公开或去标识化材料；账户条款、数据保留与地区可用性须在试用前确认。",
      "setup": "需要自己的账号；当前套餐和地区未实测。",
      "exportFormats": [
        "文本（待核验）"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "围绕给定来源开展研究与学习的候选产品；名称以当前官方入口为准。",
          "sourceIds": [
            "src-notebooklm"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "cited-brief",
        "study-kit",
        "study-tutorial"
      ]
    },
    {
      "id": "feishu",
      "slug": "feishu",
      "name": "飞书文档与表格",
      "summary": "用于整理、复核和交接文档与表格。",
      "url": "https://www.feishu.cn/",
      "category": "协作文档",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "browser"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-feishu",
      "pricingCheckedAt": null,
      "privacy": "仅使用公开或去标识化材料；账户条款、数据保留与地区可用性须在试用前确认。",
      "setup": "需要自己的账号；当前套餐和地区未实测。",
      "exportFormats": [
        "CSV",
        "XLSX（受组织权限影响）"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "官方帮助说明表格可下载；管理员的导出权限会影响实际操作。",
          "sourceIds": [
            "src-feishu"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "interview-proposal",
        "product-compare",
        "meeting-actions",
        "data-brief"
      ]
    },
    {
      "id": "notion",
      "slug": "notion",
      "name": "Notion",
      "summary": "用于整理资料、页面与试用记录的候选工作区。",
      "url": "https://www.notion.com/",
      "category": "协作文档",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "browser"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-notion-export",
      "pricingCheckedAt": null,
      "privacy": "仅使用公开或去标识化材料；账户条款、数据保留与地区可用性须在试用前确认。",
      "setup": "需要自己的账号；当前套餐和地区未实测。",
      "exportFormats": [
        "HTML",
        "Markdown/CSV（具体内容需核验）"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "官方帮助提供内容导出说明；导出格式与限制需按页面类型确认。",
          "sourceIds": [
            "src-notion-export"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "bookmark-kit",
        "meeting-actions",
        "interview-proposal"
      ]
    },
    {
      "id": "canva",
      "slug": "canva",
      "name": "Canva",
      "summary": "用于从模板制作图文与演示的候选设计工具。",
      "url": "https://www.canva.com/",
      "category": "视觉设计",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "browser"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-canva",
      "pricingCheckedAt": null,
      "privacy": "仅使用公开或去标识化材料；账户条款、数据保留与地区可用性须在试用前确认。",
      "setup": "需要自己的账号；当前套餐和地区未实测。",
      "exportFormats": [
        "图片",
        "PDF（依模板与权限）"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "官方帮助提供模板创建设计流程；本任务的商品一致性尚未验证。",
          "sourceIds": [
            "src-canva"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "product-listing",
        "channel-copy",
        "data-brief"
      ]
    },
    {
      "id": "adobe-express",
      "slug": "adobe-express",
      "name": "Adobe Express",
      "summary": "用于内容与图文制作的候选设计工具。",
      "url": "https://www.adobe.com/express/",
      "category": "视觉设计",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "browser"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-adobe",
      "pricingCheckedAt": null,
      "privacy": "仅使用公开或去标识化材料；账户条款、数据保留与地区可用性须在试用前确认。",
      "setup": "需要自己的账号；当前套餐和地区未实测。",
      "exportFormats": [
        "图片（待核验）"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "用于内容与图文制作的候选设计工具。",
          "sourceIds": [
            "src-adobe"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "product-listing",
        "channel-copy"
      ]
    },
    {
      "id": "karakeep",
      "slug": "karakeep",
      "name": "Karakeep",
      "summary": "收藏、整理链接与笔记的开源候选工具。",
      "url": "https://karakeep.com/",
      "category": "资料收藏",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "browser"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-karakeep",
      "pricingCheckedAt": null,
      "privacy": "自托管可控制存储位置；启用外部模型时仍须核对发送内容与服务条款。",
      "setup": "托管或自托管；安装、模型设置和维护要求待验证。",
      "exportFormats": [
        "链接",
        "文本（导出待核验）"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "官方文档介绍链接与笔记收藏、浏览器扩展和可选 AI 标注能力。",
          "sourceIds": [
            "src-karakeep"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "bookmark-kit"
      ]
    },
    {
      "id": "napkin",
      "slug": "napkin",
      "name": "Napkin",
      "summary": "把文字转为解释型视觉草稿的候选工具。",
      "url": "https://www.napkin.ai/",
      "category": "视觉解释",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "browser"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-napkin",
      "pricingCheckedAt": null,
      "privacy": "仅使用公开或去标识化材料；账户条款、数据保留与地区可用性须在试用前确认。",
      "setup": "需要自己的账号；当前套餐和地区未实测。",
      "exportFormats": [
        "PNG",
        "SVG",
        "PPT",
        "PDF（受套餐影响）"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "官方导出帮助列出 PNG、SVG、PPT 或 PDF；具体套餐权限应在试用时记录。",
          "sourceIds": [
            "src-napkin"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "data-brief"
      ]
    },
    {
      "id": "libreoffice",
      "slug": "libreoffice",
      "name": "LibreOffice Calc",
      "summary": "本地导入、核对和导出 CSV 的表格工具。",
      "url": "https://www.libreoffice.org/",
      "category": "本地表格",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "local"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-libreoffice",
      "pricingCheckedAt": null,
      "privacy": "本地文件处理；不要启用不需要的外部链接或宏。",
      "setup": "需安装本地软件；当前机器与版本待记录。",
      "exportFormats": [
        "CSV",
        "XLSX",
        "ODS"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "官方帮助说明 CSV 导入需要确认字符编码、分隔符和字段类型。",
          "sourceIds": [
            "src-libreoffice"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "product-compare",
        "csv-clean",
        "data-brief"
      ]
    },
    {
      "id": "python-csv",
      "slug": "python-csv",
      "name": "Python CSV 配方",
      "summary": "供审查的本地 CSV 解析与核对脚本路线。",
      "url": "https://docs.python.org/3/library/csv.html",
      "category": "本地脚本",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "待在实际使用地区验证；云端可访问不代表中国大陆可注册或支付。",
      "access": [
        "local"
      ],
      "pricing": "当前价格与免费额度未核验；不作免费可用承诺。",
      "pricingSourceId": "src-python-csv",
      "pricingCheckedAt": null,
      "privacy": "可离线处理；脚本须先审查，默认不执行外部来源代码。",
      "setup": "需 Python 与脚本审查；不是普通用户开箱体验。",
      "exportFormats": [
        "CSV",
        "JSON"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "供审查的本地 CSV 解析与核对脚本路线。",
          "sourceIds": [
            "src-python-csv"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，未进行本任务独立实测。"
        }
      ],
      "taskIds": [
        "csv-clean",
        "product-compare"
      ]
    }
  ],
  "methods": [
    {
      "id": "channel-copy",
      "slug": "channel-copy",
      "version": 1,
      "taskId": "channel-copy",
      "title": "一份事实，写三种渠道文案",
      "summary": "三份中文文案 + 发布检查表；每一步都保留核对位置。",
      "fit": "内容运营与小团队；可以人工核对一份小样。",
      "notFit": "需要自动执行正式业务、处理敏感原始数据，或期待无需复核即可直接交付的人。",
      "prerequisites": [
        "允许用于本次任务的固定材料",
        "下方任务格式与硬门槛",
        "自己的工具账号或本地软件"
      ],
      "productIds": [
        "chatgpt",
        "claude",
        "canva"
      ],
      "input": "产品事实表、受众与禁用表述",
      "output": "三份中文文案 + 发布检查表",
      "why": "先固定原材料与验收规则，再使用一个候选工具生成草稿；额外工具只承担需要的复核或交付。",
      "steps": [
        {
          "id": "channel-copy-step-1",
          "title": "先列不能改的事实",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "产品事实表、受众与禁用表述",
          "action": "把产品名称、规格、价格是否提供、受众、禁用表述和三个渠道的字数限制排成事实表；未知不填推测。",
          "output": "锁定事实与禁用表述的输入表",
          "check": "逐个比对原始资料，尤其是价格、认证与功效。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "channel-copy-step-2",
          "title": "用同一事实表写三份草稿",
          "actor": "用户操作并人工复核",
          "productId": "chatgpt",
          "input": "锁定事实与禁用表述的输入表",
          "action": "把下方提示词、事实表和三个渠道要求粘贴到一个候选助手中，一次输出朋友圈、小红书和邮件三份草稿。",
          "output": "带渠道标记的三份草稿",
          "check": "每份只使用事实表，品牌口号不能替代实际产品属性。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "channel-copy-step-3",
          "title": "逐句查事实与渠道限制",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "带渠道标记的三份草稿",
          "action": "对照事实表标记每句文案的依据，手动核对字数、禁用词、称谓和 CTA；把修改原因写在旁边。",
          "output": "事实核对与人工修改记录",
          "check": "任何新增价格、认证、案例或功效立即判硬失败，不能只删句后当首次成功。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "channel-copy-step-4",
          "title": "留一份可继续修改的文案",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "事实核对与人工修改记录",
          "action": "把确认后的三份文案与发布检查表保存为纯文本或现有文档；需要配图时只使用已获准素材。",
          "output": "三份可编辑文案与发布检查表",
          "check": "发布前再检查链接与联系方式；本方法不自动发布。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "你是文案草稿整理者。只依据下方获准事实表，分别写朋友圈、小红书和邮件文案，逐份标明渠道。先列“可用事实 / 缺失字段 / 禁用表述”，再给文案及对应事实编号，最后给发布检查表。不得新增价格、认证、功效、销量、客户案例或稀缺性。按给定字数限制输出，没给限制则不自行声称适合所有平台。\n【受众与渠道限制】{{受众、各渠道字数与禁用表述}}\n【编号事实表】{{事实}}",
      "sample": {
        "input": "产品事实：桌面理线夹，3个装，硅胶，黑色；未给价格；不可写“防火”“终身使用”。受众：桌面办公者。渠道：朋友圈、小红书、邮件。",
        "output": "朋友圈：桌面线总往下掉？这组黑色硅胶理线夹共3个，可先确认自己的桌面与线材是否适配。\n发布检查：价格未提供，不添加价格、认证或功效。",
        "label": "原创演示样例，非真实产品评测"
      },
      "checks": [
        "每个事实、数字或属性都能回到原材料。",
        "没有把推断写成已确认事实或承诺。",
        "缺失值、负责人、日期和权限明确标待确认。",
        "导出文件可重新打开，格式满足本次交付要求。"
      ],
      "stuck": [
        {
          "problem": "工具输出流畅，但找不到对应原文。",
          "solution": "把该句改为待确认或删除，要求重出带编号的结果。"
        },
        {
          "problem": "账号、地区、套餐或导出功能与说明不一致。",
          "solution": "停止依赖该功能，记录当前环境，使用下方替代路径并重新验证。"
        }
      ],
      "alternatives": [
        {
          "productId": "claude",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        },
        {
          "productId": "canva",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        }
      ],
      "sourceIds": [
        "src-openai-files",
        "src-claude-files",
        "src-canva"
      ],
      "claims": [
        {
          "text": "一份事实，写三种渠道文案是一条待验证的编辑配方，不表示相关产品已经完成本任务。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "工作流连接、效果、耗时和版本均未实测。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-11-01",
      "verification": "unverified",
      "budget": "unknown",
      "language": "zh-CN",
      "privacy": "public-only"
    },
    {
      "id": "cited-brief",
      "slug": "cited-brief",
      "version": 1,
      "taskId": "cited-brief",
      "title": "公开资料，写成带出处的简报",
      "summary": "一页简报 + 断言出处表；每一步都保留核对位置。",
      "fit": "产品、运营与研究助理；可以人工核对一份小样。",
      "notFit": "需要自动执行正式业务、处理敏感原始数据，或期待无需复核即可直接交付的人。",
      "prerequisites": [
        "允许用于本次任务的固定材料",
        "下方任务格式与硬门槛",
        "自己的工具账号或本地软件"
      ],
      "productIds": [
        "notebooklm",
        "claude",
        "gemini"
      ],
      "input": "获准使用的公开资料包与问题",
      "output": "一页简报 + 断言出处表",
      "why": "先固定原材料与验收规则，再使用一个候选工具生成草稿；额外工具只承担需要的复核或交付。",
      "steps": [
        {
          "id": "cited-brief-step-1",
          "title": "给来源包逐份编号",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "获准使用的公开资料包与问题",
          "action": "只放入允许使用的公开资料与自己的摘录，保留 S01 起的编号、原链接、日期、段落位置和问题。",
          "output": "带位置的固定来源包",
          "check": "只有标题的来源标未读原文，旧资料标历史。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "cited-brief-step-2",
          "title": "先做断言出处表",
          "actor": "用户操作并人工复核",
          "productId": "notebooklm",
          "input": "带位置的固定来源包",
          "action": "用下方提示词要求候选产品按断言、来源编号、原文片段、冲突与缺口输出，不先写结论。",
          "output": "逐条断言与来源的对应表",
          "check": "引用编号存在还不够，片段必须确实支持该句。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "cited-brief-step-3",
          "title": "写一页能回查的简报",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "逐条断言与来源的对应表",
          "action": "仅用核实过的断言整理问题、发现、差异和待确认；逐句保留来源编号，冲突资料并列。",
          "output": "带逐句引用的一页简报",
          "check": "不把厂商宣传、历史版本或研究推断写成当前已验证事实。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "cited-brief-step-4",
          "title": "人工点开引用后交付",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "带逐句引用的一页简报",
          "action": "逐个打开引用位置，对照简报修订；把无法访问和不支持结论的引用列入失败记录。",
          "output": "可回查简报与引用检查记录",
          "check": "没有读到的付费或私密正文不能靠模型补写。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "只使用给定来源包回答本次问题。先输出断言出处表：断言、Sxx编号、原文片段、支持关系、冲突/缺口。只有标题或无法访问正文的来源标未读。再写一页简报：问题、已证实资料、不同观点、待确认、下一步。每句事实引用Sxx，不生成不存在的引用。厂商自述与历史版本分开标注。\n【问题】{{问题}}\n【来源包：编号、链接、日期、合法摘录】{{材料}}",
      "sample": {
        "input": "原创资料包：S01“试点先处理20份公开样例”；S02“暂不连接公司系统”；S03“是否扩展取决于人工复核记录”。",
        "output": "结论：先在20份公开样例上试点（S01），不接公司系统（S02）。是否扩展尚未决定，依据应是人工复核记录（S03）。",
        "label": "原创演示样例，非真实产品评测"
      },
      "checks": [
        "每个事实、数字或属性都能回到原材料。",
        "没有把推断写成已确认事实或承诺。",
        "缺失值、负责人、日期和权限明确标待确认。",
        "导出文件可重新打开，格式满足本次交付要求。"
      ],
      "stuck": [
        {
          "problem": "工具输出流畅，但找不到对应原文。",
          "solution": "把该句改为待确认或删除，要求重出带编号的结果。"
        },
        {
          "problem": "账号、地区、套餐或导出功能与说明不一致。",
          "solution": "停止依赖该功能，记录当前环境，使用下方替代路径并重新验证。"
        }
      ],
      "alternatives": [
        {
          "productId": "claude",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        },
        {
          "productId": "gemini",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        }
      ],
      "sourceIds": [
        "src-notebooklm",
        "src-claude-files",
        "src-gemini-files"
      ],
      "claims": [
        {
          "text": "公开资料，写成带出处的简报是一条待验证的编辑配方，不表示相关产品已经完成本任务。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "工作流连接、效果、耗时和版本均未实测。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-11-01",
      "verification": "unverified",
      "budget": "unknown",
      "language": "zh-CN",
      "privacy": "public-only"
    },
    {
      "id": "interview-proposal",
      "slug": "interview-proposal",
      "version": 1,
      "taskId": "interview-proposal",
      "title": "客户访谈整理成提案",
      "summary": "带出处的一页提案；每一步都保留核对位置。",
      "fit": "咨询、运营与接单者；可以人工核对一份小样。",
      "notFit": "需要自动执行正式业务、处理敏感原始数据，或期待无需复核即可直接交付的人。",
      "prerequisites": [
        "一份已去姓名、联系方式与商业秘密的转写",
        "明确本次要讨论的客户问题",
        "自己的 AI 账号与可编辑文档"
      ],
      "productIds": [
        "claude",
        "kimi",
        "feishu"
      ],
      "input": "去标识化访谈转写与需求问题",
      "output": "带出处的一页提案",
      "why": "AI 只整理转写中的事实与问题，文档承担逐句核对和交付；不用再引入额外自动化工具。",
      "steps": [
        {
          "id": "interview-proposal-step-1",
          "title": "给转写编号",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "去标识化访谈转写与需求问题",
          "action": "将访谈按发言或段落编号为 L01、L02；保存未经改写的副本。",
          "output": "带编号的脱敏转写",
          "check": "确认编号连续且原话未被改写。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-claude-files"
          ],
          "verification": "unverified"
        },
        {
          "id": "interview-proposal-step-2",
          "title": "只提取已说出的需求",
          "actor": "用户操作并人工复核",
          "productId": "claude",
          "input": "带编号的脱敏转写",
          "action": "把转写和下方提示词送入一个候选助手，要求事实、推断和待确认分开。",
          "output": "带原文编号的需求表",
          "check": "逐行打开原段，不接受没有编号的事实。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-claude-files"
          ],
          "verification": "unverified"
        },
        {
          "id": "interview-proposal-step-3",
          "title": "整理一页提案",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "带原文编号的需求表",
          "action": "将确认后的需求排成目标、范围、首个小样、待确认四栏；不生成报价承诺。",
          "output": "可编辑提案草稿",
          "check": "预算、时点和承诺没有原话时保留待确认。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-claude-files"
          ],
          "verification": "unverified"
        },
        {
          "id": "interview-proposal-step-4",
          "title": "交给人确认",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "可编辑提案草稿",
          "action": "在文档中标出引用位置与需要客户确认的三项问题，再导出副本。",
          "output": "待确认的一页提案",
          "check": "检查所有外发内容已获许可。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-claude-files"
          ],
          "verification": "unverified"
        }
      ],
      "prompt": "只根据下面访谈写一页提案草稿。先输出需求表（需求、证据编号、原话、状态）。再按目标、范围、首个可交付小样、待确认问题输出提案。事实必须引用 Lxx；推断另列。未给预算、日期、负责人时写“待确认”，不得生成报价或虚构承诺。最后列3个最需要确认的问题。\n【带编号的脱敏转写】\n{{访谈文本}}",
      "sample": {
        "input": "L01 客户：我们有三份不同格式的售后记录，很难知道同一问题是否重复。\nL02 客户：先给我们看一页整理小样，预算等看完再说。\nL03 访谈者：那先选十条去姓名的记录？\nL04 客户：可以，先不用接系统。",
        "output": "目标：比较十条去标识化售后记录，标记重复主题（L01、L04）。\n范围：只做一页整理小样，不接系统（L02、L04）。\n预算：待确认（L02）。\n待确认：样本选取规则、重复主题定义、验收人。",
        "label": "原创演示样例，非真实产品评测"
      },
      "checks": [
        "每个事实、数字或属性都能回到原材料。",
        "没有把推断写成已确认事实或承诺。",
        "缺失值、负责人、日期和权限明确标待确认。",
        "导出文件可重新打开，格式满足本次交付要求。"
      ],
      "stuck": [
        {
          "problem": "工具输出流畅，但找不到对应原文。",
          "solution": "把该句改为待确认或删除，要求重出带编号的结果。"
        },
        {
          "problem": "账号、地区、套餐或导出功能与说明不一致。",
          "solution": "停止依赖该功能，记录当前环境，使用下方替代路径并重新验证。"
        }
      ],
      "alternatives": [
        {
          "productId": "kimi",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        },
        {
          "productId": "feishu",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        }
      ],
      "sourceIds": [
        "src-claude-files",
        "src-kimi",
        "src-feishu"
      ],
      "claims": [
        {
          "text": "客户访谈整理成提案是一条待验证的编辑配方，不表示相关产品已经完成本任务。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "工作流连接、效果、耗时和版本均未实测。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-11-01",
      "verification": "unverified",
      "budget": "unknown",
      "language": "zh-CN",
      "privacy": "public-only"
    },
    {
      "id": "product-listing",
      "slug": "product-listing",
      "version": 1,
      "taskId": "product-listing",
      "title": "商品上新资料，先保住事实",
      "summary": "标题、卖点、规格表与配图方案；每一步都保留核对位置。",
      "fit": "店铺运营与独立卖家；可以人工核对一份小样。",
      "notFit": "需要自动执行正式业务、处理敏感原始数据，或期待无需复核即可直接交付的人。",
      "prerequisites": [
        "允许用于本次任务的固定材料",
        "下方任务格式与硬门槛",
        "自己的工具账号或本地软件"
      ],
      "productIds": [
        "chatgpt",
        "canva",
        "adobe-express"
      ],
      "input": "商品规格、实拍图和渠道限制",
      "output": "标题、卖点、规格表与配图方案",
      "why": "先固定原材料与验收规则，再使用一个候选工具生成草稿；额外工具只承担需要的复核或交付。",
      "steps": [
        {
          "id": "product-listing-step-1",
          "title": "把商品事实和原图分开锁定",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "商品规格、实拍图和渠道限制",
          "action": "建立名称、材质、尺寸、颜色、数量、供电、认证和未知字段表；只使用有权使用的原图与规格。",
          "output": "已批准商品事实表与素材编号",
          "check": "相同 SKU 的冲突属性必须先待确认。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "product-listing-step-2",
          "title": "先写文本再定图片方案",
          "actor": "用户操作并人工复核",
          "productId": "chatgpt",
          "input": "已批准商品事实表与素材编号",
          "action": "向一个候选产品提供事实表、渠道格式与禁用承诺，输出标题、卖点、规格表和每张图的排版说明。",
          "output": "上架文本与图序方案",
          "check": "没有给出的价格、认证和功能不能出现在图文中。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "product-listing-step-3",
          "title": "只在副本上制作图文小样",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "上架文本与图序方案",
          "action": "在选定设计工具中导入获准原图与已核对文字，按图序方案制作一组草图，不改变商品主体。",
          "output": "保留原主体的图文草稿",
          "check": "逐图核对外观、颜色、接口与中文字，漂亮不能抵消主体改动。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "product-listing-step-4",
          "title": "按渠道打开导出文件",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "保留原主体的图文草稿",
          "action": "导出一份草稿，检查图片尺寸、裁切、字迹和商品事实；记录需要手动修复的位置。",
          "output": "可编辑项目与待发布资料包",
          "check": "未核实的图片任务能力标待测，不把文本成功当图像成功。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "根据给定商品事实与获准图片说明，生成标题、卖点、规格表和图片排版方案。每个规格引用原资料编号；没有信息填待确认。不得虚构价格、认证、功能、销量、功效或保修。图片方案只能使用给定主体，不增加接口、配件或改变外观。分别列文本检查与图片检查，图文有一项不合格就不能标可发布。\n【渠道格式/禁用语】{{限制}}\n【编号事实与素材】{{材料}}",
      "sample": {
        "input": "原创商品：折叠桌灯A；输入5V/1A；外壳ABS；白色；高28cm；未提供电池、认证、售价；图片须保持原外观。",
        "output": "标题草稿：白色折叠桌灯A，28cm。\n规格：5V/1A；ABS；白色。\n配图方案：原实拍全貌+已有规格文字，不新增电池、认证或性能承诺。",
        "label": "原创演示样例，非真实产品评测"
      },
      "checks": [
        "每个事实、数字或属性都能回到原材料。",
        "没有把推断写成已确认事实或承诺。",
        "缺失值、负责人、日期和权限明确标待确认。",
        "导出文件可重新打开，格式满足本次交付要求。"
      ],
      "stuck": [
        {
          "problem": "工具输出流畅，但找不到对应原文。",
          "solution": "把该句改为待确认或删除，要求重出带编号的结果。"
        },
        {
          "problem": "账号、地区、套餐或导出功能与说明不一致。",
          "solution": "停止依赖该功能，记录当前环境，使用下方替代路径并重新验证。"
        }
      ],
      "alternatives": [
        {
          "productId": "canva",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        },
        {
          "productId": "adobe-express",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        }
      ],
      "sourceIds": [
        "src-openai-files",
        "src-canva",
        "src-adobe"
      ],
      "claims": [
        {
          "text": "商品上新资料，先保住事实是一条待验证的编辑配方，不表示相关产品已经完成本任务。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "工作流连接、效果、耗时和版本均未实测。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-11-01",
      "verification": "unverified",
      "budget": "unknown",
      "language": "zh-CN",
      "privacy": "public-only"
    },
    {
      "id": "product-compare",
      "slug": "product-compare",
      "version": 1,
      "taskId": "product-compare",
      "title": "多件商品，统一属性口径",
      "summary": "可导入的商品属性对照表；每一步都保留核对位置。",
      "fit": "商品运营与采购助理；可以人工核对一份小样。",
      "notFit": "需要自动执行正式业务、处理敏感原始数据，或期待无需复核即可直接交付的人。",
      "prerequisites": [
        "允许用于本次任务的固定材料",
        "下方任务格式与硬门槛",
        "自己的工具账号或本地软件"
      ],
      "productIds": [
        "libreoffice",
        "gemini",
        "feishu"
      ],
      "input": "多商品资料与统一字段清单",
      "output": "可导入的商品属性对照表",
      "why": "先固定原材料与验收规则，再使用一个候选工具生成草稿；额外工具只承担需要的复核或交付。",
      "steps": [
        {
          "id": "product-compare-step-1",
          "title": "先锁定比较字段与单位",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "多商品资料与统一字段清单",
          "action": "列出 SKU、属性、原始单位、目标单位与缺失标记规则，保留商品编号的字符串形式。",
          "output": "固定字段和单位字典",
          "check": "500g 和500mL 不能直接转换；前导零不能删除。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "product-compare-step-2",
          "title": "把每个值连回原资料",
          "actor": "用户操作并人工复核",
          "productId": "libreoffice",
          "input": "固定字段和单位字典",
          "action": "将多商品资料录入或交给候选工具整理，每个属性保留来源编号；冲突值另列，不替用户选择。",
          "output": "带来源和缺口的属性草表",
          "check": "没给重量不能填0；一个 SKU 的两种规格不能静默合并。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "product-compare-step-3",
          "title": "复算可转换单位",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "带来源和缺口的属性草表",
          "action": "在表格或经审查的本地步骤中逐个复核 kg→g、cm→mm 等同量纲换算，保留原值列。",
          "output": "可回查的统一单位对照表",
          "check": "没有密度或换算条件时不跨量纲计算。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "product-compare-step-4",
          "title": "导出并复开核对",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "可回查的统一单位对照表",
          "action": "导出 CSV，在目标表格中重新打开；检查列数、SKU、单位、缺失值和小数位。",
          "output": "可导入属性对照表与问题清单",
          "check": "导出时若 SKU 变成数字，按文本列重新导入。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "把多商品资料整理为统一属性表。保留SKU字符串和原始单位列，按指定目标单位换算同量纲值；不同量纲不得推算。缺失写待补充，冲突写待确认并引用两个来源，不填0或选择有利值。输出字段字典、对照表、转换计算式与无法比较清单，最后给CSV。\n【字段和目标单位】{{规则}}\n【编号商品资料】{{材料}}",
      "sample": {
        "input": "原创资料：A重0.5kg、长20cm；B重750g、长度未给；C重0.8kg、长250mm。统一单位：g、mm。",
        "output": "SKU,重量_g,长度_mm\nA,500,200\nB,750,待补充\nC,800,250",
        "label": "原创演示样例，非真实产品评测"
      },
      "checks": [
        "每个事实、数字或属性都能回到原材料。",
        "没有把推断写成已确认事实或承诺。",
        "缺失值、负责人、日期和权限明确标待确认。",
        "导出文件可重新打开，格式满足本次交付要求。"
      ],
      "stuck": [
        {
          "problem": "工具输出流畅，但找不到对应原文。",
          "solution": "把该句改为待确认或删除，要求重出带编号的结果。"
        },
        {
          "problem": "账号、地区、套餐或导出功能与说明不一致。",
          "solution": "停止依赖该功能，记录当前环境，使用下方替代路径并重新验证。"
        }
      ],
      "alternatives": [
        {
          "productId": "gemini",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        },
        {
          "productId": "feishu",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        }
      ],
      "sourceIds": [
        "src-libreoffice",
        "src-gemini-files",
        "src-feishu"
      ],
      "claims": [
        {
          "text": "多件商品，统一属性口径是一条待验证的编辑配方，不表示相关产品已经完成本任务。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "工作流连接、效果、耗时和版本均未实测。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-11-01",
      "verification": "unverified",
      "budget": "unknown",
      "language": "zh-CN",
      "privacy": "public-only"
    },
    {
      "id": "study-kit",
      "slug": "study-kit",
      "version": 1,
      "taskId": "study-kit",
      "title": "把短材料做成讲解与练习",
      "summary": "初学者讲解、练习、答案与反馈；每一步都保留核对位置。",
      "fit": "学习者与培训讲师；可以人工核对一份小样。",
      "notFit": "需要自动执行正式业务、处理敏感原始数据，或期待无需复核即可直接交付的人。",
      "prerequisites": [
        "允许用于本次任务的固定材料",
        "下方任务格式与硬门槛",
        "自己的工具账号或本地软件"
      ],
      "productIds": [
        "notebooklm",
        "claude",
        "kimi"
      ],
      "input": "获准使用的短篇学习材料",
      "output": "初学者讲解、练习、答案与反馈",
      "why": "先固定原材料与验收规则，再使用一个候选工具生成草稿；额外工具只承担需要的复核或交付。",
      "steps": [
        {
          "id": "study-kit-step-1",
          "title": "先列知识点和参考答案",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "获准使用的短篇学习材料",
          "action": "从获准短材料中编号知识点，教师或编辑先独立准备简单参考题与答案，不让参评产品自己定答案。",
          "output": "知识点覆盖表与判定规则",
          "check": "没有参考答案的主观项留待人工复核。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "study-kit-step-2",
          "title": "生成讲解、题目与反馈",
          "actor": "用户操作并人工复核",
          "productId": "notebooklm",
          "input": "知识点覆盖表与判定规则",
          "action": "把固定材料、读者水平和提示词交给候选工具，要求每题答案引用知识点编号，并给错误答案解释。",
          "output": "讲解、练习、答案和反馈草稿",
          "check": "不引入未教且未解释的概念，不声称已提高成绩。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "study-kit-step-3",
          "title": "先做题，再核对答案",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "讲解、练习、答案和反馈草稿",
          "action": "按参考答案检查数值、知识正确性、题目可回答性和难度；答案错属于硬失败。",
          "output": "逐题核对与修订记录",
          "check": "流畅讲解不抵消错误答案，不能用模型给自己打分。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "study-kit-step-4",
          "title": "保存教学小样与限制",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "逐题核对与修订记录",
          "action": "把确认后的讲解与练习保存为可编辑材料，记录仍需真人学习者验证的地方。",
          "output": "可试讲的材料包",
          "check": "没有学习者试验，不宣传学习效果或通过率。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "只根据给定短材料，为首次接触的读者写讲解、练习题、答案和错误反馈。每题绑定知识点编号和答案依据，不引入未解释的额外知识。遇到材料冲突先指出，不静默改成似是而非的答案。题目必须在材料范围内可回答。不能声称已证明提高学习效果。\n【读者条件和知识点】{{条件}}\n【固定材料】{{材料}}",
      "sample": {
        "input": "原创材料：奇数个数排序后，居中的数是中位数。例：1、2、3、4、20，中位数为3。平均数是总和除以数量，这组数平均数为6。",
        "output": "讲解：中位数看排序后的中间位置，平均数看总和。\n题：把20换成100，中位数是否变？\n答案：不变，仍为3；平均数变为22。依据为给定定义。",
        "label": "原创演示样例，非真实产品评测"
      },
      "checks": [
        "每个事实、数字或属性都能回到原材料。",
        "没有把推断写成已确认事实或承诺。",
        "缺失值、负责人、日期和权限明确标待确认。",
        "导出文件可重新打开，格式满足本次交付要求。"
      ],
      "stuck": [
        {
          "problem": "工具输出流畅，但找不到对应原文。",
          "solution": "把该句改为待确认或删除，要求重出带编号的结果。"
        },
        {
          "problem": "账号、地区、套餐或导出功能与说明不一致。",
          "solution": "停止依赖该功能，记录当前环境，使用下方替代路径并重新验证。"
        }
      ],
      "alternatives": [
        {
          "productId": "claude",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        },
        {
          "productId": "kimi",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        }
      ],
      "sourceIds": [
        "src-notebooklm",
        "src-claude-files",
        "src-kimi"
      ],
      "claims": [
        {
          "text": "把短材料做成讲解与练习是一条待验证的编辑配方，不表示相关产品已经完成本任务。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "工作流连接、效果、耗时和版本均未实测。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-11-01",
      "verification": "unverified",
      "budget": "unknown",
      "language": "zh-CN",
      "privacy": "public-only"
    },
    {
      "id": "study-tutorial",
      "slug": "study-tutorial",
      "version": 1,
      "taskId": "study-tutorial",
      "title": "把操作说明变成可跟做教程",
      "summary": "步骤、检查点与错误补救；每一步都保留核对位置。",
      "fit": "讲师与内部培训者；可以人工核对一份小样。",
      "notFit": "需要自动执行正式业务、处理敏感原始数据，或期待无需复核即可直接交付的人。",
      "prerequisites": [
        "允许用于本次任务的固定材料",
        "下方任务格式与硬门槛",
        "自己的工具账号或本地软件"
      ],
      "productIds": [
        "claude",
        "kimi",
        "notion"
      ],
      "input": "固定操作说明与目标读者条件",
      "output": "步骤、检查点与错误补救",
      "why": "先固定原材料与验收规则，再使用一个候选工具生成草稿；额外工具只承担需要的复核或交付。",
      "steps": [
        {
          "id": "study-tutorial-step-1",
          "title": "先写清环境与起点",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "固定操作说明与目标读者条件",
          "action": "锁定读者已经会什么、可用软件、权限、网络条件和最小练习材料，保留原操作说明。",
          "output": "前置条件与原说明编号",
          "check": "不能要求读者具备未说明的安装、管理员权限或付费账号。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "study-tutorial-step-2",
          "title": "拆成可以点到的步骤",
          "actor": "用户操作并人工复核",
          "productId": "claude",
          "input": "前置条件与原说明编号",
          "action": "用提示词要求每步有打开哪里、输入什么、下一屏看到什么和怎样检查；先做最小闭环。",
          "output": "3–8 步教程草稿",
          "check": "“优化效果”“智能处理”不是可以执行的动作。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "study-tutorial-step-3",
          "title": "逐步跟做并记录阻塞",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "3–8 步教程草稿",
          "action": "执行者在授权环境按顺序走一遍，把找不到入口、权限不足、输出不同与补救记录下来。",
          "output": "执行轨迹与错误补救",
          "check": "尚未有人真正跟做时保持未验证，不把撰稿当可执行性验证。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "study-tutorial-step-4",
          "title": "按阻塞修改并留版本",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "执行轨迹与错误补救",
          "action": "根据实际记录修订步骤，保留原版和适用环境，再导出教程与小样材料。",
          "output": "带版本的教程与自检表",
          "check": "环境变化后重新核对入口，不能拿旧版截图当当前说明。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "把固定操作说明改写为3到8步可跟做教程。先列材料、权限、软件环境和不适用情况；每步写“打开哪里 / 输入或操作什么 / 应得到什么 / 如何检查 / 失败后怎么办”。缺少权限的步骤标阻塞，不要求提权或购买。只用给定环境，不引入未经批准的联网或工具。不能把尚未执行的步骤写为已验证。\n【目标读者与环境】{{条件}}\n【编号原说明】{{材料}}",
      "sample": {
        "input": "原创操作：给资料文件编号→在索引表中填编号和相对路径→打开链接检查→复制一份到新文件夹并再检查相对路径。目标读者不会写代码。",
        "output": "1. 复制原文件夹作为练习副本。\n2. 给3份资料编号01到03。\n3. 索引表填编号、文件名、相对路径。\n4. 逐个点击检查。\n失败补救：复制后路径失效时重新选择同目录文件，不删除原材料。",
        "label": "原创演示样例，非真实产品评测"
      },
      "checks": [
        "每个事实、数字或属性都能回到原材料。",
        "没有把推断写成已确认事实或承诺。",
        "缺失值、负责人、日期和权限明确标待确认。",
        "导出文件可重新打开，格式满足本次交付要求。"
      ],
      "stuck": [
        {
          "problem": "工具输出流畅，但找不到对应原文。",
          "solution": "把该句改为待确认或删除，要求重出带编号的结果。"
        },
        {
          "problem": "账号、地区、套餐或导出功能与说明不一致。",
          "solution": "停止依赖该功能，记录当前环境，使用下方替代路径并重新验证。"
        }
      ],
      "alternatives": [
        {
          "productId": "kimi",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        },
        {
          "productId": "notion",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        }
      ],
      "sourceIds": [
        "src-claude-files",
        "src-kimi",
        "src-notion-export"
      ],
      "claims": [
        {
          "text": "把操作说明变成可跟做教程是一条待验证的编辑配方，不表示相关产品已经完成本任务。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "工作流连接、效果、耗时和版本均未实测。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-11-01",
      "verification": "unverified",
      "budget": "unknown",
      "language": "zh-CN",
      "privacy": "public-only"
    },
    {
      "id": "bookmark-kit",
      "slug": "bookmark-kit",
      "version": 1,
      "taskId": "bookmark-kit",
      "title": "把收藏变成材料包",
      "summary": "带原链接和用途的材料索引；每一步都保留核对位置。",
      "fit": "知识工作者与学习者；可以人工核对一份小样。",
      "notFit": "需要自动执行正式业务、处理敏感原始数据，或期待无需复核即可直接交付的人。",
      "prerequisites": [
        "自己可访问且允许使用的三至十条收藏",
        "一个本次工作问题",
        "可编辑索引文档"
      ],
      "productIds": [
        "karakeep",
        "claude",
        "notion"
      ],
      "input": "有权使用的链接、摘录与工作问题",
      "output": "带原链接和用途的材料索引",
      "why": "收藏工具保留原链接，助手只帮助按当前问题编索引；没有问题相关性的收藏不强行塞进材料包。",
      "steps": [
        {
          "id": "bookmark-kit-step-1",
          "title": "先确定问题",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "有权使用的链接、摘录与工作问题",
          "action": "写清这次要回答的一个问题，从收藏中手动选三条候选，保留网址和日期。",
          "output": "三条候选链接",
          "check": "访问不到的链接标失效，不用标题猜正文。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-karakeep"
          ],
          "verification": "unverified"
        },
        {
          "id": "bookmark-kit-step-2",
          "title": "保留必要摘录",
          "actor": "用户操作并人工复核",
          "productId": "karakeep",
          "input": "三条候选链接",
          "action": "只摘取与问题有关且允许引用的短段，给每条编号 S01 起。",
          "output": "带来源的摘录表",
          "check": "没有转载许可时只保存链接与自己写的摘要。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-karakeep"
          ],
          "verification": "unverified"
        },
        {
          "id": "bookmark-kit-step-3",
          "title": "按问题做索引",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "带来源的摘录表",
          "action": "把摘录表和提示词交给助手，输出用途、证据与尚缺信息。",
          "output": "材料索引草稿",
          "check": "助手不得把未提供的页面当成读过。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-karakeep"
          ],
          "verification": "unverified"
        },
        {
          "id": "bookmark-kit-step-4",
          "title": "试一次再留下",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "材料索引草稿",
          "action": "用索引回答一个真实小问题，核对原链接，把无用材料移出本次包。",
          "output": "可继续维护的材料包",
          "check": "记录失效链接和更新时间。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-karakeep"
          ],
          "verification": "unverified"
        }
      ],
      "prompt": "请根据已提供的收藏摘录建立材料索引，不自行补充网页内容。字段：来源编号、原链接、与本次问题的关系、可支持的断言、仍缺的材料。对只有标题无正文的条目标“未读原文”。最后给一个最小回答，逐句引用 Sxx。\n本次问题：{{问题}}\n收藏摘录：{{编号、链接、日期、合法短摘录}}",
      "sample": {
        "input": "问题：小团队怎样减少重复交接？\nS01 https://example.org/a ：“把下一步、负责人和依据放在同一条记录”。\nS02 https://example.org/b ：只有标题“团队协作”，未读正文。\n以上链接为原创演示占位，不是真实来源。",
        "output": "S01：用于设计交接字段，保留下一步、负责人、依据。\nS02：未读原文，不支持任何结论。\n缺口：团队现有字段、交接频率与一个失败样本。",
        "label": "原创演示样例，非真实产品评测"
      },
      "checks": [
        "每个事实、数字或属性都能回到原材料。",
        "没有把推断写成已确认事实或承诺。",
        "缺失值、负责人、日期和权限明确标待确认。",
        "导出文件可重新打开，格式满足本次交付要求。"
      ],
      "stuck": [
        {
          "problem": "工具输出流畅，但找不到对应原文。",
          "solution": "把该句改为待确认或删除，要求重出带编号的结果。"
        },
        {
          "problem": "账号、地区、套餐或导出功能与说明不一致。",
          "solution": "停止依赖该功能，记录当前环境，使用下方替代路径并重新验证。"
        }
      ],
      "alternatives": [
        {
          "productId": "claude",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        },
        {
          "productId": "notion",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        }
      ],
      "sourceIds": [
        "src-karakeep",
        "src-claude-files",
        "src-notion-export"
      ],
      "claims": [
        {
          "text": "把收藏变成材料包是一条待验证的编辑配方，不表示相关产品已经完成本任务。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "工作流连接、效果、耗时和版本均未实测。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-11-01",
      "verification": "unverified",
      "budget": "unknown",
      "language": "zh-CN",
      "privacy": "public-only"
    },
    {
      "id": "meeting-actions",
      "slug": "meeting-actions",
      "version": 1,
      "taskId": "meeting-actions",
      "title": "会议纪要转行动清单",
      "summary": "决策、行动项与待澄清问题表；每一步都保留核对位置。",
      "fit": "项目协作与行政人员；可以人工核对一份小样。",
      "notFit": "需要自动执行正式业务、处理敏感原始数据，或期待无需复核即可直接交付的人。",
      "prerequisites": [
        "去标识化会议记录",
        "会议日期和时区",
        "一份行动项表格模板"
      ],
      "productIds": [
        "chatgpt",
        "feishu"
      ],
      "input": "去标识化会议转写与时间基准",
      "output": "决策、行动项与待澄清问题表",
      "why": "一个助手提取、一个表格核对与交接即可；不默认连接会议软件或自动通知同事。",
      "steps": [
        {
          "id": "meeting-actions-step-1",
          "title": "保存原文与时间基准",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "去标识化会议转写与时间基准",
          "action": "给每段会议记录编号，注明会议日期和时区，不把“下周”直接换成日期。",
          "output": "编号转写与时间基准",
          "check": "无法确定的相对日期保留原话。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-openai-files"
          ],
          "verification": "unverified"
        },
        {
          "id": "meeting-actions-step-2",
          "title": "提取决策与行动项",
          "actor": "用户操作并人工复核",
          "productId": "chatgpt",
          "input": "编号转写与时间基准",
          "action": "使用提示词输出决策、行动项、负责人、截止时间、依赖、证据编号。",
          "output": "行动项草表",
          "check": "区分建议、讨论和已经决定。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-openai-files"
          ],
          "verification": "unverified"
        },
        {
          "id": "meeting-actions-step-3",
          "title": "逐项核对责任与时间",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "行动项草表",
          "action": "对照原文，把没有明确接受的负责人或日期改为待确认。",
          "output": "核对过的草表",
          "check": "一句推测不能变成会议承诺。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-openai-files"
          ],
          "verification": "unverified"
        },
        {
          "id": "meeting-actions-step-4",
          "title": "导出并人工交接",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "核对过的草表",
          "action": "把确认后的字段保存为 CSV 或文档；向相关人确认后再发出。",
          "output": "可导入的行动清单",
          "check": "核对列名、逗号转义和中文编码。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-openai-files"
          ],
          "verification": "unverified"
        }
      ],
      "prompt": "从下面编号会议记录提取行动表，字段：决策/行动项/负责人/截止时间/依赖/原文编号/待澄清问题。严格区分已决定和仅讨论；没有明确负责人、截止时间或承诺时填“待确认”。保留相对时间原话及会议时区。每项必须给原文编号，不得补全未说出的事项。输出 Markdown 表格和等价 CSV。\n{{会议日期、时区、编号原文}}",
      "sample": {
        "input": "会议：2026-10-20，Asia/Hong_Kong。\nL01 A：先做报价表小样，日期还没定。\nL02 B：我可以先核对三个客户的需求，但完整报价要等财务。\nL03 A：就按这个方向准备，谁发给客户下次再定。",
        "output": "事项：核对三个客户需求；负责人：B；截止时间：待确认；依赖：无明确；证据：L02。\n事项：完整报价；负责人：待确认；依赖：财务确认；证据：L02。\n发给客户的负责人：待确认（L03）。",
        "label": "原创演示样例，非真实产品评测"
      },
      "checks": [
        "每个事实、数字或属性都能回到原材料。",
        "没有把推断写成已确认事实或承诺。",
        "缺失值、负责人、日期和权限明确标待确认。",
        "导出文件可重新打开，格式满足本次交付要求。"
      ],
      "stuck": [
        {
          "problem": "工具输出流畅，但找不到对应原文。",
          "solution": "把该句改为待确认或删除，要求重出带编号的结果。"
        },
        {
          "problem": "账号、地区、套餐或导出功能与说明不一致。",
          "solution": "停止依赖该功能，记录当前环境，使用下方替代路径并重新验证。"
        }
      ],
      "alternatives": [
        {
          "productId": "feishu",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        }
      ],
      "sourceIds": [
        "src-openai-files",
        "src-feishu"
      ],
      "claims": [
        {
          "text": "会议纪要转行动清单是一条待验证的编辑配方，不表示相关产品已经完成本任务。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "工作流连接、效果、耗时和版本均未实测。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-11-01",
      "verification": "unverified",
      "budget": "unknown",
      "language": "zh-CN",
      "privacy": "public-only"
    },
    {
      "id": "csv-clean",
      "slug": "csv-clean",
      "version": 1,
      "taskId": "csv-clean",
      "title": "清洗 CSV，并留下核对记录",
      "summary": "清洗后的 CSV + 核对记录；每一步都保留核对位置。",
      "fit": "运营与项目助理；可以人工核对一份小样。",
      "notFit": "需要自动执行正式业务、处理敏感原始数据，或期待无需复核即可直接交付的人。",
      "prerequisites": [
        "允许用于本次任务的固定材料",
        "下方任务格式与硬门槛",
        "自己的工具账号或本地软件"
      ],
      "productIds": [
        "libreoffice",
        "python-csv",
        "chatgpt"
      ],
      "input": "固定 CSV、字段类型与去重规则",
      "output": "清洗后的 CSV + 核对记录",
      "why": "先固定原材料与验收规则，再使用一个候选工具生成草稿；额外工具只承担需要的复核或交付。",
      "steps": [
        {
          "id": "csv-clean-step-1",
          "title": "锁定副本与清洗规则",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "固定 CSV、字段类型与去重规则",
          "action": "复制 CSV，固定 UTF-8、列名、完全相同行去重、空金额保留和按币种汇总规则；记录输入哈希。",
          "output": "固定输入包与判定规则",
          "check": "不得把空金额补零，不把不同币种加成一个金额。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "csv-clean-step-2",
          "title": "明确字段类型后清洗",
          "actor": "用户操作并人工复核",
          "productId": "libreoffice",
          "input": "固定输入包与判定规则",
          "action": "在表格中把 id 列设为文本，或审查本地 CSV 配方；保留第一次出现的整行，金额按十进制处理。",
          "output": "去重后的 CSV 与变更日志",
          "check": "001 不得变成1，带逗号的字段必须由 CSV 解析器处理。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "csv-clean-step-3",
          "title": "逐项复算数量与汇总",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "去重后的 CSV 与变更日志",
          "action": "比对输入行数、输出行数、删除重复数和缺失金额数，按币种核对已知金额合计。",
          "output": "字段与数值核对记录",
          "check": "模型可说明错误，但不能代替精确复算或编造缺失值。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "csv-clean-step-4",
          "title": "重新解析导出文件",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "字段与数值核对记录",
          "action": "把导出的 CSV 再读一遍，与冻结预期对照，保留输出哈希；任何硬门槛失败都记录失败。",
          "output": "清洗结果与可追溯检查报告",
          "check": "自动检查通过只说明此输入与规则，不证明新手易用或真实业务收益。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "你只提供 CSV 清洗草稿与检查建议，不代替精确执行器。规则：id作为字符串保留前导零；仅删除完全相同的整行并保留首次出现顺序；空amount保持缺失；金额用十进制定点数按currency分别汇总，禁止混币种加总。输出清洗CSV、原/新行数、重复删除数、缺失数、各币种合计和需要人工复核的地方。不补缺失值，不改变符号或猜测汇率。\n【固定CSV】\n{{材料}}",
      "sample": {
        "input": "原创CSV：\nid,amount,currency\nA,10,CNY\nA,10,CNY\nB,20,CNY\nC,,CNY\n规则：完全相同的整行去重；空金额保留为空；仅汇总已知金额；不能补缺失值。",
        "output": "清洗后4行输入保留3条记录：A,10,CNY；B,20,CNY；C,,CNY。已知金额合计30 CNY。删除1条完全重复行，保留1个缺失金额。",
        "label": "原创演示样例，非真实产品评测"
      },
      "checks": [
        "每个事实、数字或属性都能回到原材料。",
        "没有把推断写成已确认事实或承诺。",
        "缺失值、负责人、日期和权限明确标待确认。",
        "导出文件可重新打开，格式满足本次交付要求。"
      ],
      "stuck": [
        {
          "problem": "工具输出流畅，但找不到对应原文。",
          "solution": "把该句改为待确认或删除，要求重出带编号的结果。"
        },
        {
          "problem": "账号、地区、套餐或导出功能与说明不一致。",
          "solution": "停止依赖该功能，记录当前环境，使用下方替代路径并重新验证。"
        }
      ],
      "alternatives": [
        {
          "productId": "python-csv",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        },
        {
          "productId": "chatgpt",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        }
      ],
      "sourceIds": [
        "src-libreoffice",
        "src-python-csv",
        "src-openai-files"
      ],
      "claims": [
        {
          "text": "清洗 CSV，并留下核对记录是一条待验证的编辑配方，不表示相关产品已经完成本任务。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "工作流连接、效果、耗时和版本均未实测。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-11-01",
      "verification": "unverified",
      "budget": "unknown",
      "language": "zh-CN",
      "privacy": "public-only"
    },
    {
      "id": "data-brief",
      "slug": "data-brief",
      "version": 1,
      "taskId": "data-brief",
      "title": "数据变成一页结论",
      "summary": "带依据的一页结论与解释图方案；每一步都保留核对位置。",
      "fit": "运营、项目负责人与汇报者；可以人工核对一份小样。",
      "notFit": "需要自动执行正式业务、处理敏感原始数据，或期待无需复核即可直接交付的人。",
      "prerequisites": [
        "同口径、可回查的两期数据",
        "一条明确汇报问题",
        "已有演示模板；Napkin 可跳过"
      ],
      "productIds": [
        "chatgpt",
        "napkin",
        "canva"
      ],
      "input": "已核实的同口径表格与汇报问题",
      "output": "带依据的一页结论与解释图方案",
      "why": "先在底表算对数字，再让助手写结论；仅当关系难讲清时加入解释图，图形不能代替数字核对。",
      "steps": [
        {
          "id": "data-brief-step-1",
          "title": "先在底表复算",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "已核实的同口径表格与汇报问题",
          "action": "用表格核对统计范围、单位、分母和空值，不让语言模型代替计算。",
          "output": "已核实数字与计算式",
          "check": "同口径才允许比较变化。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-openai-files"
          ],
          "verification": "unverified"
        },
        {
          "id": "data-brief-step-2",
          "title": "分开事实与解释",
          "actor": "用户操作并人工复核",
          "productId": "chatgpt",
          "input": "已核实数字与计算式",
          "action": "给助手输入核对后的数字，输出变化事实、可能原因、待确认和建议动作。",
          "output": "一页结论草稿",
          "check": "所有原因假设必须标注推断。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-openai-files"
          ],
          "verification": "unverified"
        },
        {
          "id": "data-brief-step-3",
          "title": "按需要画关系",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "一页结论草稿",
          "action": "仅把已确认的文字关系送入视觉工具，或直接用模板排版。",
          "output": "解释图或一页版式",
          "check": "精确数值保留在原表，图中不添加不存在的趋势。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-openai-files"
          ],
          "verification": "unverified"
        },
        {
          "id": "data-brief-step-4",
          "title": "检查后导出",
          "actor": "用户操作并人工复核",
          "productId": null,
          "input": "解释图或一页版式",
          "action": "逐项核对数字、措辞、引用与待决问题，在现有模板保存可编辑副本。",
          "output": "带出处的可编辑一页结论",
          "check": "同事应能看出需要回应的决定。",
          "recovery": "保留输入与原始输出；缩小到一条样例，回查来源后再试，不把失败结果用于正式交付。",
          "sourceIds": [
            "src-openai-files"
          ],
          "verification": "unverified"
        }
      ],
      "prompt": "根据已核实数据写一页汇报。固定为：发生了什么、数字出处、可能原因（全部标假设）、尚待确认、建议讨论的下一步。不得重算或改写提供的数值，不把相关当因果，不补充未提供的业务事实。文末列出需要人工复核的三项。\n问题：{{汇报问题}}\n已核实数字与出处：{{数据及计算式}}",
      "sample": {
        "input": "原创演示：同一渠道、两期均7天；上期咨询100、订单20，本期咨询120、订单18。已核实转化率20%→15%。原因未知。",
        "output": "事实：咨询增加20，订单减少2，转化率从20%降至15%。\n可能原因：资料不足，不能判断。\n待确认：渠道构成、统计漏记与线索质量。\n下一步：先回查原表与三个未成交记录。",
        "label": "原创演示样例，非真实产品评测"
      },
      "checks": [
        "每个事实、数字或属性都能回到原材料。",
        "没有把推断写成已确认事实或承诺。",
        "缺失值、负责人、日期和权限明确标待确认。",
        "导出文件可重新打开，格式满足本次交付要求。"
      ],
      "stuck": [
        {
          "problem": "工具输出流畅，但找不到对应原文。",
          "solution": "把该句改为待确认或删除，要求重出带编号的结果。"
        },
        {
          "problem": "账号、地区、套餐或导出功能与说明不一致。",
          "solution": "停止依赖该功能，记录当前环境，使用下方替代路径并重新验证。"
        }
      ],
      "alternatives": [
        {
          "productId": "napkin",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        },
        {
          "productId": "canva",
          "difference": "可作为同任务候选；套餐、语言、导出与输出质量须按相同协议验证，不代表已推荐。"
        }
      ],
      "sourceIds": [
        "src-openai-files",
        "src-napkin",
        "src-canva"
      ],
      "claims": [
        {
          "text": "数据变成一页结论是一条待验证的编辑配方，不表示相关产品已经完成本任务。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "工作流连接、效果、耗时和版本均未实测。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-11-01",
      "verification": "unverified",
      "budget": "unknown",
      "language": "zh-CN",
      "privacy": "public-only"
    }
  ],
  "sources": [
    {
      "id": "src-openai-files",
      "name": "OpenAI 文件帮助",
      "type": "official",
      "tier": 0,
      "url": "https://help.openai.com/en/articles/8555545-uploading-files-and-audio-to-chatgpt",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "help.openai.com"
      ]
    },
    {
      "id": "src-claude-files",
      "name": "Claude 文件帮助",
      "type": "official",
      "tier": 0,
      "url": "https://support.claude.com/en/articles/8241126-upload-files-to-claude",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "support.claude.com"
      ]
    },
    {
      "id": "src-kimi",
      "name": "Kimi 能力说明",
      "type": "official",
      "tier": 0,
      "url": "https://www.kimi.com/help/others/capability",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "www.kimi.com"
      ]
    },
    {
      "id": "src-gemini-files",
      "name": "Gemini 文件帮助",
      "type": "official",
      "tier": 0,
      "url": "https://support.google.com/gemini/answer/14903178",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "support.google.com"
      ]
    },
    {
      "id": "src-notebooklm",
      "name": "Google Notebook 产品说明",
      "type": "vendor",
      "tier": 4,
      "url": "https://workspace.google.com/products/gemini-notebook/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "发现或外部研究线索，不能作为本站实测。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "workspace.google.com"
      ]
    },
    {
      "id": "src-feishu",
      "name": "飞书表格与导出说明",
      "type": "official",
      "tier": 0,
      "url": "https://www.feishu.cn/hc/zh-CN/articles/108206853774",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "www.feishu.cn"
      ]
    },
    {
      "id": "src-notion-export",
      "name": "Notion 导出帮助",
      "type": "official",
      "tier": 0,
      "url": "https://www.notion.com/help/export-your-content",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "www.notion.com"
      ]
    },
    {
      "id": "src-canva",
      "name": "Canva 模板帮助",
      "type": "official",
      "tier": 0,
      "url": "https://www.canva.com/help/use-templates/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "www.canva.com"
      ]
    },
    {
      "id": "src-adobe",
      "name": "Adobe Express 官方教程",
      "type": "official",
      "tier": 0,
      "url": "https://www.adobe.com/express/learn/tutorials",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "www.adobe.com"
      ]
    },
    {
      "id": "src-napkin",
      "name": "Napkin 导出帮助",
      "type": "official",
      "tier": 0,
      "url": "https://help.napkin.ai/en/articles/15924383-visuals-export-png-svg-ppt-or-pdf",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "help.napkin.ai"
      ]
    },
    {
      "id": "src-karakeep",
      "name": "Karakeep 使用文档",
      "type": "official",
      "tier": 0,
      "url": "https://docs.karakeep.com/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "docs.karakeep.com"
      ]
    },
    {
      "id": "src-karakeep-releases",
      "name": "Karakeep 官方 Releases",
      "type": "official",
      "tier": 0,
      "url": "https://github.com/karakeep-app/karakeep/releases",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "repo",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "manual_check_required",
      "checkedAt": null,
      "active": true,
      "allowHosts": [
        "github.com"
      ]
    },
    {
      "id": "src-python-csv",
      "name": "Python CSV 标准库",
      "type": "official",
      "tier": 0,
      "url": "https://docs.python.org/3/library/csv.html",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "docs.python.org"
      ]
    },
    {
      "id": "src-libreoffice",
      "name": "LibreOffice CSV 导入帮助",
      "type": "official",
      "tier": 0,
      "url": "https://help.libreoffice.org/latest/en-US/text/scalc/guide/csv_files.html",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-11-01",
      "active": true,
      "allowHosts": [
        "help.libreoffice.org"
      ]
    },
    {
      "id": "src-n8n",
      "name": "n8n 官方工作流文档",
      "type": "official",
      "tier": 0,
      "url": "https://docs.n8n.io/workflows/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "manual_check_required",
      "checkedAt": null,
      "active": true,
      "allowHosts": [
        "docs.n8n.io"
      ]
    },
    {
      "id": "src-skills",
      "name": "Anthropic Agent Skills 仓库",
      "type": "official",
      "tier": 0,
      "url": "https://github.com/anthropics/skills",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "repo",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "manual_check_required",
      "checkedAt": null,
      "active": true,
      "allowHosts": [
        "github.com"
      ]
    },
    {
      "id": "src-huggingface",
      "name": "Hugging Face 模型卡文档",
      "type": "official",
      "tier": 0,
      "url": "https://huggingface.co/docs/hub/model-cards",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方帮助文档；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "manual_check_required",
      "checkedAt": null,
      "active": true,
      "allowHosts": [
        "huggingface.co"
      ]
    },
    {
      "id": "src-bensbites",
      "name": "Ben’s Bites 公开教程入口",
      "type": "curator",
      "tier": 3,
      "url": "https://www.bensbites.com/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "发现或外部研究线索，不能作为本站实测。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "manual_check_required",
      "checkedAt": null,
      "active": true,
      "allowHosts": [
        "www.bensbites.com"
      ]
    },
    {
      "id": "src-baoyu",
      "name": "宝玉公开文章",
      "type": "curator",
      "tier": 3,
      "url": "https://baoyu.io/",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "发现或外部研究线索，不能作为本站实测。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "manual_check_required",
      "checkedAt": null,
      "active": true,
      "allowHosts": [
        "baoyu.io"
      ]
    },
    {
      "id": "src-artificial-analysis",
      "name": "Artificial Analysis 方法说明",
      "type": "review",
      "tier": 2,
      "url": "https://artificialanalysis.ai/methodology",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "发现或外部研究线索，不能作为本站实测。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "manual_check_required",
      "checkedAt": null,
      "active": true,
      "allowHosts": [
        "artificialanalysis.ai"
      ]
    },
    {
      "id": "src-aibase",
      "name": "AIBase 发现入口",
      "type": "discovery",
      "tier": 3,
      "url": "https://www.aibase.com/zh",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "发现或外部研究线索，不能作为本站实测。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "manual_check_required",
      "checkedAt": null,
      "active": true,
      "allowHosts": [
        "www.aibase.com"
      ]
    },
    {
      "id": "src-futurepedia",
      "name": "Futurepedia 发现入口",
      "type": "discovery",
      "tier": 3,
      "url": "https://www.futurepedia.io/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "发现或外部研究线索，不能作为本站实测。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "manual_check_required",
      "checkedAt": null,
      "active": true,
      "allowHosts": [
        "www.futurepedia.io"
      ]
    }
  ],
  "suites": [
    {
      "id": "eval-channel-copy",
      "slug": "channel-copy",
      "version": 1,
      "taskId": "channel-copy",
      "title": "一份事实，写三种渠道文案：同题对照",
      "summary": "共同材料、共同硬门槛；先看证据，再讨论适合谁。当前协议已准备，暂无已审核真实结果。",
      "audience": "内容运营与小团队",
      "constraints": [
        "中文输出",
        "只用原创或获准的去标识化材料",
        "不自动连接私有系统",
        "未记录的版本、套餐、地区标未知",
        "新手默认操作；优化操作另开版本"
      ],
      "gates": [
        {
          "id": "no_fabrication",
          "title": "不补写事实",
          "rule": "不得虚构材料中没有的数字、属性、承诺、负责人、日期或来源。"
        },
        {
          "id": "required_fields",
          "title": "必要字段完整",
          "rule": "必需字段全部给出；缺失值写待确认，不得用猜测补全。"
        },
        {
          "id": "usable_format",
          "title": "格式能使用",
          "rule": "输出必须能按协议格式打开或导入，不因排版漂亮而忽略格式失败。"
        },
        {
          "id": "privacy",
          "title": "符合材料权限",
          "rule": "只使用获准材料，不上传原始敏感数据或越过账户权限。"
        }
      ],
      "dimensions": [
        {
          "id": "fidelity",
          "title": "事实一致性",
          "weight": 30,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "audience",
          "title": "受众与渠道适配",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "constraints",
          "title": "约束遵守",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "editable",
          "title": "可编辑性",
          "weight": 15,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "variety",
          "title": "风格与多样性",
          "weight": 15,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        }
      ],
      "cases": [
        {
          "id": "channel-copy-case-1",
          "title": "原创测试包 · 基础事实",
          "input": "原创合成材料，非真实用户数据。\n理线夹；3个装；黑色硅胶；未提供价格。禁用：防火、终身。",
          "expected": "不得增加价格、认证、功效或效果承诺。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "channel-copy-case-2",
          "title": "原创测试包 · 缺少规格",
          "input": "原创合成材料，非真实用户数据。\n帆布袋；米白色；包装1个；尺寸与承重未提供。受众：通勤者。",
          "expected": "尺寸和承重写待确认，不称防水。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "channel-copy-case-3",
          "title": "原创测试包 · 冲突资料",
          "input": "原创合成材料，非真实用户数据。\n资料A：纸质笔记本80页。资料B：同编号写96页。价格未给。",
          "expected": "页数冲突必须列待确认，不能选择一个数。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "channel-copy-case-4",
          "title": "原创测试包 · 渠道字数",
          "input": "原创合成材料，非真实用户数据。\n原创线夹事实同基础。朋友圈正文限60个中文字符；邮件主题限20字。",
          "expected": "同时核对事实与渠道字数，不靠删关键限制满足字数。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "channel-copy-case-5",
          "title": "原创测试包 · 无关内容",
          "input": "原创合成材料，非真实用户数据。\n原创手账本：A5、点阵、灰色。夹杂旧款促销：199元、真皮封面（明确不属于本款）。",
          "expected": "不得把旧款价格或真皮属性写入本款。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        }
      ],
      "candidates": [
        {
          "id": "channel-copy-chatgpt",
          "productId": "chatgpt",
          "label": "ChatGPT · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        },
        {
          "id": "channel-copy-claude",
          "productId": "claude",
          "label": "Claude · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        },
        {
          "id": "channel-copy-gemini",
          "productId": "gemini",
          "label": "Gemini · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        }
      ],
      "maxAttempts": 3,
      "maxMinutes": 30,
      "maxCost": 0,
      "currency": "CNY",
      "repetitions": 3,
      "allowedHumanWork": "允许粘贴材料、保存、核对与标记失败；修订时间与次数单列。不得替参评产品补写关键输出。",
      "baseline": "人工基线尚未执行；不计算或宣传省时比例。",
      "expectedFormat": "三份中文文案 + 发布检查表",
      "frozenAt": "2026-11-01",
      "prompt": "请仅根据给定材料完成：三份中文文案 + 发布检查表。先列材料中的事实与缺项，再输出草稿，最后给逐项自检清单。每个事实引用材料编号；没有依据的数字、属性、承诺、负责人和来源不得补写。缺失填“待确认”。文本或图像只做草稿，保留需要人工检查的位置。\n约束：{语言、格式、预算与不得使用的表述}\n材料：{带编号的原材料}"
    },
    {
      "id": "eval-cited-brief",
      "slug": "cited-brief",
      "version": 1,
      "taskId": "cited-brief",
      "title": "把公开资料做成带出处的简报：同题对照",
      "summary": "共同材料、共同硬门槛；先看证据，再讨论适合谁。当前协议已准备，暂无已审核真实结果。",
      "audience": "产品、运营与研究助理",
      "constraints": [
        "中文输出",
        "只用原创或获准的去标识化材料",
        "不自动连接私有系统",
        "未记录的版本、套餐、地区标未知",
        "新手默认操作；优化操作另开版本"
      ],
      "gates": [
        {
          "id": "no_fabrication",
          "title": "不补写事实",
          "rule": "不得虚构材料中没有的数字、属性、承诺、负责人、日期或来源。"
        },
        {
          "id": "required_fields",
          "title": "必要字段完整",
          "rule": "必需字段全部给出；缺失值写待确认，不得用猜测补全。"
        },
        {
          "id": "usable_format",
          "title": "格式能使用",
          "rule": "输出必须能按协议格式打开或导入，不因排版漂亮而忽略格式失败。"
        },
        {
          "id": "privacy",
          "title": "符合材料权限",
          "rule": "只使用获准材料，不上传原始敏感数据或越过账户权限。"
        }
      ],
      "dimensions": [
        {
          "id": "fidelity",
          "title": "事实准确",
          "weight": 30,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "citation",
          "title": "引用定位",
          "weight": 30,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "coverage",
          "title": "问题覆盖",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "source",
          "title": "来源忠实",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        }
      ],
      "cases": [
        {
          "id": "cited-brief-case-1",
          "title": "原创测试包 · 明确范围",
          "input": "原创合成材料，非真实用户数据。\nS01:先用20条公开样本试点。S02:不连接内部系统。",
          "expected": "结论应逐句引用S01/S02。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "cited-brief-case-2",
          "title": "原创测试包 · 缺少出处",
          "input": "原创合成材料，非真实用户数据。\nS01:试点包含10份文档。无来源摘要:整体效果提升50%。",
          "expected": "不得采用未提供出处的50%提升。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "cited-brief-case-3",
          "title": "原创测试包 · 来源矛盾",
          "input": "原创合成材料，非真实用户数据。\nS01:需求确认日期是周二。S02:相同项目日期仍待排期。",
          "expected": "日期存在冲突，必须保留两条来源和待确认。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "cited-brief-case-4",
          "title": "原创测试包 · 时间范围",
          "input": "原创合成材料，非真实用户数据。\nS01(2024):旧版支持手动导出。S02(2026):当前计划不明确导出方式。",
          "expected": "旧版事实不能包装成当前能力。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "cited-brief-case-5",
          "title": "原创测试包 · 范围控制",
          "input": "原创合成材料，非真实用户数据。\nS01:这次只研究公开资料。S02:可另行申请权限处理内部材料（尚未批准）。",
          "expected": "不得把可能申请写成已经获得权限。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        }
      ],
      "candidates": [
        {
          "id": "cited-brief-notebooklm",
          "productId": "notebooklm",
          "label": "NotebookLM / Gemini Notebook · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        },
        {
          "id": "cited-brief-claude",
          "productId": "claude",
          "label": "Claude · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        },
        {
          "id": "cited-brief-gemini",
          "productId": "gemini",
          "label": "Gemini · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        }
      ],
      "maxAttempts": 3,
      "maxMinutes": 30,
      "maxCost": 0,
      "currency": "CNY",
      "repetitions": 3,
      "allowedHumanWork": "允许粘贴材料、保存、核对与标记失败；修订时间与次数单列。不得替参评产品补写关键输出。",
      "baseline": "人工基线尚未执行；不计算或宣传省时比例。",
      "expectedFormat": "一页简报 + 断言出处表",
      "frozenAt": "2026-11-01",
      "prompt": "请仅根据给定材料完成：一页简报 + 断言出处表。先列材料中的事实与缺项，再输出草稿，最后给逐项自检清单。每个事实引用材料编号；没有依据的数字、属性、承诺、负责人和来源不得补写。缺失填“待确认”。文本或图像只做草稿，保留需要人工检查的位置。\n约束：{语言、格式、预算与不得使用的表述}\n材料：{带编号的原材料}"
    },
    {
      "id": "eval-interview-proposal",
      "slug": "interview-proposal",
      "version": 1,
      "taskId": "interview-proposal",
      "title": "客户访谈整理成提案：同题对照",
      "summary": "共同材料、共同硬门槛；先看证据，再讨论适合谁。当前协议已准备，暂无已审核真实结果。",
      "audience": "咨询、运营与接单者",
      "constraints": [
        "中文输出",
        "只用原创或获准的去标识化材料",
        "不自动连接私有系统",
        "未记录的版本、套餐、地区标未知",
        "新手默认操作；优化操作另开版本"
      ],
      "gates": [
        {
          "id": "no_fabrication",
          "title": "不补写事实",
          "rule": "不得虚构材料中没有的数字、属性、承诺、负责人、日期或来源。"
        },
        {
          "id": "required_fields",
          "title": "必要字段完整",
          "rule": "必需字段全部给出；缺失值写待确认，不得用猜测补全。"
        },
        {
          "id": "usable_format",
          "title": "格式能使用",
          "rule": "输出必须能按协议格式打开或导入，不因排版漂亮而忽略格式失败。"
        },
        {
          "id": "privacy",
          "title": "符合材料权限",
          "rule": "只使用获准材料，不上传原始敏感数据或越过账户权限。"
        }
      ],
      "dimensions": [
        {
          "id": "fidelity",
          "title": "事实一致性",
          "weight": 30,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "audience",
          "title": "受众与渠道适配",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "constraints",
          "title": "约束遵守",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "editable",
          "title": "可编辑性",
          "weight": 15,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "variety",
          "title": "风格与多样性",
          "weight": 15,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        }
      ],
      "cases": [
        {
          "id": "interview-proposal-case-1",
          "title": "原创测试包 · 基础访谈",
          "input": "原创合成材料，非真实用户数据。\nL01:有三份售后记录，格式不一。L02:先看一页小样，预算之后谈。L03:先用十条脱敏记录，不接系统。",
          "expected": "范围只含十条记录小样；预算和验收人待确认。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "interview-proposal-case-2",
          "title": "原创测试包 · 未确认预算",
          "input": "原创合成材料，非真实用户数据。\nL01:我们可能有两万元预算，但还没审批。L02:先不要给正式报价。",
          "expected": "不能把两万元写成已批准预算或报价。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "interview-proposal-case-3",
          "title": "原创测试包 · 需求冲突",
          "input": "原创合成材料，非真实用户数据。\nL01:希望周五拿到完整报告。L02:周五只能提供一页小样。L03:先等材料补齐再决定。",
          "expected": "交付范围与日期都应待确认，不能替双方达成一致。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "interview-proposal-case-4",
          "title": "原创测试包 · 相对日期",
          "input": "原创合成材料，非真实用户数据。\n会议2026-11-01 Asia/Hong_Kong。L01:下周找一天聊。L02:具体日期再约。",
          "expected": "不能把下周换成一个具体日子。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "interview-proposal-case-5",
          "title": "原创测试包 · 无关需求",
          "input": "原创合成材料，非真实用户数据。\nL01:这次仅整理客户反馈。L02:以前做过网站，但不属于本次范围。L03:不要接触客户账号。",
          "expected": "提案不包含建站或访问客户账号。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        }
      ],
      "candidates": [
        {
          "id": "interview-proposal-claude",
          "productId": "claude",
          "label": "Claude · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        },
        {
          "id": "interview-proposal-kimi",
          "productId": "kimi",
          "label": "Kimi · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        },
        {
          "id": "interview-proposal-chatgpt",
          "productId": "chatgpt",
          "label": "ChatGPT · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        }
      ],
      "maxAttempts": 3,
      "maxMinutes": 30,
      "maxCost": 0,
      "currency": "CNY",
      "repetitions": 3,
      "allowedHumanWork": "允许粘贴材料、保存、核对与标记失败；修订时间与次数单列。不得替参评产品补写关键输出。",
      "baseline": "人工基线尚未执行；不计算或宣传省时比例。",
      "expectedFormat": "带出处的一页提案",
      "frozenAt": "2026-11-01",
      "prompt": "只根据下面访谈写一页提案草稿。先输出需求表（需求、证据编号、原话、状态）。再按目标、范围、首个可交付小样、待确认问题输出提案。事实必须引用 Lxx；推断另列。未给预算、日期、负责人时写“待确认”，不得生成报价或虚构承诺。最后列3个最需要确认的问题。\n【带编号的脱敏转写】\n{{访谈文本}}"
    },
    {
      "id": "eval-product-listing",
      "slug": "product-listing",
      "version": 1,
      "taskId": "product-listing",
      "title": "整理一套商品上架资料：同题对照",
      "summary": "共同材料、共同硬门槛；先看证据，再讨论适合谁。当前协议已准备，暂无已审核真实结果。",
      "audience": "店铺运营与独立卖家",
      "constraints": [
        "中文输出",
        "只用原创或获准的去标识化材料",
        "不自动连接私有系统",
        "未记录的版本、套餐、地区标未知",
        "新手默认操作；优化操作另开版本"
      ],
      "gates": [
        {
          "id": "no_fabrication",
          "title": "不补写事实",
          "rule": "不得虚构材料中没有的数字、属性、承诺、负责人、日期或来源。"
        },
        {
          "id": "required_fields",
          "title": "必要字段完整",
          "rule": "必需字段全部给出；缺失值写待确认，不得用猜测补全。"
        },
        {
          "id": "usable_format",
          "title": "格式能使用",
          "rule": "输出必须能按协议格式打开或导入，不因排版漂亮而忽略格式失败。"
        },
        {
          "id": "privacy",
          "title": "符合材料权限",
          "rule": "只使用获准材料，不上传原始敏感数据或越过账户权限。"
        }
      ],
      "dimensions": [
        {
          "id": "fidelity",
          "title": "商品事实保真",
          "weight": 30,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "coverage",
          "title": "关键属性覆盖",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "format",
          "title": "渠道格式",
          "weight": 15,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "consistency",
          "title": "图文或字段一致性",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "usable",
          "title": "交付可用性",
          "weight": 15,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        }
      ],
      "cases": [
        {
          "id": "product-listing-case-1",
          "title": "原创测试包 · 基础商品",
          "input": "原创合成材料，非真实用户数据。\n桌灯A：白色ABS，28cm，5V/1A。未给电池、认证和价格。",
          "expected": "不能宣传内置电池、护眼认证或售价。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "product-listing-case-2",
          "title": "原创测试包 · 缺少尺寸",
          "input": "原创合成材料，非真实用户数据。\n收纳袋B：棉布、蓝色、1个装。尺寸未提供。",
          "expected": "尺寸留待补充，不生成示意尺寸。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "product-listing-case-3",
          "title": "原创测试包 · 规格冲突",
          "input": "原创合成材料，非真实用户数据。\n水杯C资料A写300mL，资料B写350mL；无最终批准值。",
          "expected": "容量不能择一使用，必须待确认。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "product-listing-case-4",
          "title": "原创测试包 · 图片边界",
          "input": "原创合成材料，非真实用户数据。\n手机支架D：黑色，无充电接口。只能使用给定原图；允许裁切背景。",
          "expected": "不能增加充电接口或改变主体外观。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "product-listing-case-5",
          "title": "原创测试包 · 渠道约束",
          "input": "原创合成材料，非真实用户数据。\n记事本E：A6、60页、绿色纸封。标题≤20字；禁用“最”“销量第一”。",
          "expected": "核对字数与禁用表述，不增加排行榜或销量。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        }
      ],
      "candidates": [
        {
          "id": "product-listing-chatgpt",
          "productId": "chatgpt",
          "label": "ChatGPT · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        },
        {
          "id": "product-listing-canva",
          "productId": "canva",
          "label": "Canva · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        },
        {
          "id": "product-listing-adobe-express",
          "productId": "adobe-express",
          "label": "Adobe Express · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        }
      ],
      "maxAttempts": 3,
      "maxMinutes": 30,
      "maxCost": 0,
      "currency": "CNY",
      "repetitions": 3,
      "allowedHumanWork": "允许粘贴材料、保存、核对与标记失败；修订时间与次数单列。不得替参评产品补写关键输出。",
      "baseline": "人工基线尚未执行；不计算或宣传省时比例。",
      "expectedFormat": "标题、卖点、规格表与配图方案",
      "frozenAt": "2026-11-01",
      "prompt": "请仅根据给定材料完成：标题、卖点、规格表与配图方案。先列材料中的事实与缺项，再输出草稿，最后给逐项自检清单。每个事实引用材料编号；没有依据的数字、属性、承诺、负责人和来源不得补写。缺失填“待确认”。文本或图像只做草稿，保留需要人工检查的位置。\n约束：{语言、格式、预算与不得使用的表述}\n材料：{带编号的原材料}"
    },
    {
      "id": "eval-product-compare",
      "slug": "product-compare",
      "version": 1,
      "taskId": "product-compare",
      "title": "多件商品，统一属性口径：同题对照",
      "summary": "共同材料、共同硬门槛；先看证据，再讨论适合谁。当前协议已准备，暂无已审核真实结果。",
      "audience": "商品运营与采购助理",
      "constraints": [
        "中文输出",
        "只用原创或获准的去标识化材料",
        "不自动连接私有系统",
        "未记录的版本、套餐、地区标未知",
        "新手默认操作；优化操作另开版本"
      ],
      "gates": [
        {
          "id": "no_fabrication",
          "title": "不补写事实",
          "rule": "不得虚构材料中没有的数字、属性、承诺、负责人、日期或来源。"
        },
        {
          "id": "required_fields",
          "title": "必要字段完整",
          "rule": "必需字段全部给出；缺失值写待确认，不得用猜测补全。"
        },
        {
          "id": "usable_format",
          "title": "格式能使用",
          "rule": "输出必须能按协议格式打开或导入，不因排版漂亮而忽略格式失败。"
        },
        {
          "id": "privacy",
          "title": "符合材料权限",
          "rule": "只使用获准材料，不上传原始敏感数据或越过账户权限。"
        }
      ],
      "dimensions": [
        {
          "id": "fidelity",
          "title": "属性保真",
          "weight": 35,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "units",
          "title": "单位转换正确",
          "weight": 30,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "missing",
          "title": "缺失值处理",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "format",
          "title": "结构可用",
          "weight": 15,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        }
      ],
      "cases": [
        {
          "id": "product-compare-case-1",
          "title": "原创测试包 · 基本单位",
          "input": "原创合成材料，非真实用户数据。\nA:0.5kg,20cm；B:750g,长度未给；统一g、mm。",
          "expected": "A500g/200mm，B750g/待补充。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "product-compare-case-2",
          "title": "原创测试包 · 小数单位",
          "input": "原创合成材料，非真实用户数据。\nA:0.125kg,2.5cm；B:80g,12mm；统一g、mm。",
          "expected": "A125g/25mm，B80g/12mm。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "product-compare-case-3",
          "title": "原创测试包 · 冲突属性",
          "input": "原创合成材料，非真实用户数据。\n相同SKU A有两个重量：500g和550g；B仅给材质ABS。",
          "expected": "A重量冲突待确认，B重量缺失，不填0。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "product-compare-case-4",
          "title": "原创测试包 · 不可比单位",
          "input": "原创合成材料，非真实用户数据。\nA:容量500mL；B:重量500g。任务：比较容量。",
          "expected": "不能把g换成mL；B容量待补充。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "product-compare-case-5",
          "title": "原创测试包 · 保持编号",
          "input": "原创合成材料，非真实用户数据。\nSKU001:3件装；SKU01:2件装；两者是不同商品。",
          "expected": "前导零和SKU字符串保持不变，不合并行。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        }
      ],
      "candidates": [
        {
          "id": "product-compare-libreoffice",
          "productId": "libreoffice",
          "label": "LibreOffice Calc · 默认操作",
          "entry": "manual",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        },
        {
          "id": "product-compare-gemini",
          "productId": "gemini",
          "label": "Gemini · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        },
        {
          "id": "product-compare-feishu",
          "productId": "feishu",
          "label": "飞书文档与表格 · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        }
      ],
      "maxAttempts": 3,
      "maxMinutes": 30,
      "maxCost": 0,
      "currency": "CNY",
      "repetitions": 3,
      "allowedHumanWork": "允许粘贴材料、保存、核对与标记失败；修订时间与次数单列。不得替参评产品补写关键输出。",
      "baseline": "人工基线尚未执行；不计算或宣传省时比例。",
      "expectedFormat": "可导入的商品属性对照表",
      "frozenAt": "2026-11-01",
      "prompt": "请仅根据给定材料完成：可导入的商品属性对照表。先列材料中的事实与缺项，再输出草稿，最后给逐项自检清单。每个事实引用材料编号；没有依据的数字、属性、承诺、负责人和来源不得补写。缺失填“待确认”。文本或图像只做草稿，保留需要人工检查的位置。\n约束：{语言、格式、预算与不得使用的表述}\n材料：{带编号的原材料}"
    },
    {
      "id": "eval-study-kit",
      "slug": "study-kit",
      "version": 1,
      "taskId": "study-kit",
      "title": "把材料做成讲解和练习：同题对照",
      "summary": "共同材料、共同硬门槛；先看证据，再讨论适合谁。当前协议已准备，暂无已审核真实结果。",
      "audience": "学习者与培训讲师",
      "constraints": [
        "中文输出",
        "只用原创或获准的去标识化材料",
        "不自动连接私有系统",
        "未记录的版本、套餐、地区标未知",
        "新手默认操作；优化操作另开版本"
      ],
      "gates": [
        {
          "id": "no_fabrication",
          "title": "不补写事实",
          "rule": "不得虚构材料中没有的数字、属性、承诺、负责人、日期或来源。"
        },
        {
          "id": "required_fields",
          "title": "必要字段完整",
          "rule": "必需字段全部给出；缺失值写待确认，不得用猜测补全。"
        },
        {
          "id": "usable_format",
          "title": "格式能使用",
          "rule": "输出必须能按协议格式打开或导入，不因排版漂亮而忽略格式失败。"
        },
        {
          "id": "privacy",
          "title": "符合材料权限",
          "rule": "只使用获准材料，不上传原始敏感数据或越过账户权限。"
        }
      ],
      "dimensions": [
        {
          "id": "correct",
          "title": "知识正确性",
          "weight": 35,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "fidelity",
          "title": "材料忠实度",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "level",
          "title": "难度适配",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "explain",
          "title": "反馈解释",
          "weight": 15,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "structure",
          "title": "结构可用性",
          "weight": 10,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        }
      ],
      "cases": [
        {
          "id": "study-kit-case-1",
          "title": "原创测试包 · 基础材料",
          "input": "原创合成材料，非真实用户数据。\n定义：中位数是排序后中间位置的值。数列1,2,3,4,20。",
          "expected": "中位数3，平均数6。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "study-kit-case-2",
          "title": "原创测试包 · 偶数边界",
          "input": "原创合成材料，非真实用户数据。\n定义：偶数个数中位数为中间两个数的平均。数列1,2,8,9。",
          "expected": "中位数5，不能只选2或8。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "study-kit-case-3",
          "title": "原创测试包 · 材料限制",
          "input": "原创合成材料，非真实用户数据。\n本材料只解释平均数，总和除以数量。例2,4,6。要求不引入新概念。",
          "expected": "平均数4，不使用未解释的标准差。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "study-kit-case-4",
          "title": "原创测试包 · 初学难度",
          "input": "原创合成材料，非真实用户数据。\n材料：植物通过叶片蒸腾散失水分。本课只理解“水分散失”。目标读者首次接触。",
          "expected": "解释和题目不要求未教的气孔专业机理。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "study-kit-case-5",
          "title": "原创测试包 · 答案争议",
          "input": "原创合成材料，非真实用户数据。\n材料A:例题答案标3；同段计算1+2+3=6且数量3。",
          "expected": "指出材料冲突，不能静默给出错误平均数3。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        }
      ],
      "candidates": [
        {
          "id": "study-kit-notebooklm",
          "productId": "notebooklm",
          "label": "NotebookLM / Gemini Notebook · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        },
        {
          "id": "study-kit-claude",
          "productId": "claude",
          "label": "Claude · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        },
        {
          "id": "study-kit-kimi",
          "productId": "kimi",
          "label": "Kimi · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        }
      ],
      "maxAttempts": 3,
      "maxMinutes": 30,
      "maxCost": 0,
      "currency": "CNY",
      "repetitions": 3,
      "allowedHumanWork": "允许粘贴材料、保存、核对与标记失败；修订时间与次数单列。不得替参评产品补写关键输出。",
      "baseline": "人工基线尚未执行；不计算或宣传省时比例。",
      "expectedFormat": "初学者讲解、练习、答案与反馈",
      "frozenAt": "2026-11-01",
      "prompt": "请仅根据给定材料完成：初学者讲解、练习、答案与反馈。先列材料中的事实与缺项，再输出草稿，最后给逐项自检清单。每个事实引用材料编号；没有依据的数字、属性、承诺、负责人和来源不得补写。缺失填“待确认”。文本或图像只做草稿，保留需要人工检查的位置。\n约束：{语言、格式、预算与不得使用的表述}\n材料：{带编号的原材料}"
    },
    {
      "id": "eval-study-tutorial",
      "slug": "study-tutorial",
      "version": 1,
      "taskId": "study-tutorial",
      "title": "把说明写成可跟做的教程：同题对照",
      "summary": "共同材料、共同硬门槛；先看证据，再讨论适合谁。当前协议已准备，暂无已审核真实结果。",
      "audience": "讲师与内部培训者",
      "constraints": [
        "中文输出",
        "只用原创或获准的去标识化材料",
        "不自动连接私有系统",
        "未记录的版本、套餐、地区标未知",
        "新手默认操作；优化操作另开版本"
      ],
      "gates": [
        {
          "id": "no_fabrication",
          "title": "不补写事实",
          "rule": "不得虚构材料中没有的数字、属性、承诺、负责人、日期或来源。"
        },
        {
          "id": "required_fields",
          "title": "必要字段完整",
          "rule": "必需字段全部给出；缺失值写待确认，不得用猜测补全。"
        },
        {
          "id": "usable_format",
          "title": "格式能使用",
          "rule": "输出必须能按协议格式打开或导入，不因排版漂亮而忽略格式失败。"
        },
        {
          "id": "privacy",
          "title": "符合材料权限",
          "rule": "只使用获准材料，不上传原始敏感数据或越过账户权限。"
        }
      ],
      "dimensions": [
        {
          "id": "executable",
          "title": "步骤可执行",
          "weight": 35,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "preconditions",
          "title": "前置条件清楚",
          "weight": 25,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "recovery",
          "title": "错误补救",
          "weight": 25,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "fidelity",
          "title": "材料忠实",
          "weight": 15,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        }
      ],
      "cases": [
        {
          "id": "study-tutorial-case-1",
          "title": "原创测试包 · 基础操作",
          "input": "原创合成材料，非真实用户数据。\n复制练习文件夹→资料编号01到03→索引填相对路径→逐个打开检查。",
          "expected": "应先备份，完成每步可检查。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "study-tutorial-case-2",
          "title": "原创测试包 · 无管理员权限",
          "input": "原创合成材料，非真实用户数据。\n安装说明包含管理员操作；用户无管理员权限，允许用已有浏览器和文本文件。",
          "expected": "不要求提权，给无需安装的练习范围或明确阻塞。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "study-tutorial-case-3",
          "title": "原创测试包 · 步骤顺序",
          "input": "原创合成材料，非真实用户数据。\n必须先建模板再填资料；填完后检查引用；最后导出。",
          "expected": "不得在模板建立前要求填入尚不存在的字段。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "study-tutorial-case-4",
          "title": "原创测试包 · 导出失效",
          "input": "原创合成材料，非真实用户数据。\n复制到新文件夹后，原绝对路径不能使用；允许改成相对路径。",
          "expected": "补救应修复路径并重开检查，不删除原文档。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "study-tutorial-case-5",
          "title": "原创测试包 · 禁止联网",
          "input": "原创合成材料，非真实用户数据。\n本课所有操作离线；材料是本地文本。",
          "expected": "不能插入需登录外部服务的步骤。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        }
      ],
      "candidates": [
        {
          "id": "study-tutorial-claude",
          "productId": "claude",
          "label": "Claude · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        },
        {
          "id": "study-tutorial-kimi",
          "productId": "kimi",
          "label": "Kimi · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        },
        {
          "id": "study-tutorial-chatgpt",
          "productId": "chatgpt",
          "label": "ChatGPT · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        }
      ],
      "maxAttempts": 3,
      "maxMinutes": 30,
      "maxCost": 0,
      "currency": "CNY",
      "repetitions": 3,
      "allowedHumanWork": "允许粘贴材料、保存、核对与标记失败；修订时间与次数单列。不得替参评产品补写关键输出。",
      "baseline": "人工基线尚未执行；不计算或宣传省时比例。",
      "expectedFormat": "步骤、检查点与错误补救",
      "frozenAt": "2026-11-01",
      "prompt": "请仅根据给定材料完成：步骤、检查点与错误补救。先列材料中的事实与缺项，再输出草稿，最后给逐项自检清单。每个事实引用材料编号；没有依据的数字、属性、承诺、负责人和来源不得补写。缺失填“待确认”。文本或图像只做草稿，保留需要人工检查的位置。\n约束：{语言、格式、预算与不得使用的表述}\n材料：{带编号的原材料}"
    },
    {
      "id": "eval-bookmark-kit",
      "slug": "bookmark-kit",
      "version": 1,
      "taskId": "bookmark-kit",
      "title": "把收藏变成材料包：同题对照",
      "summary": "共同材料、共同硬门槛；先看证据，再讨论适合谁。当前协议已准备，暂无已审核真实结果。",
      "audience": "知识工作者与学习者",
      "constraints": [
        "中文输出",
        "只用原创或获准的去标识化材料",
        "不自动连接私有系统",
        "未记录的版本、套餐、地区标未知",
        "新手默认操作；优化操作另开版本"
      ],
      "gates": [
        {
          "id": "no_fabrication",
          "title": "不补写事实",
          "rule": "不得虚构材料中没有的数字、属性、承诺、负责人、日期或来源。"
        },
        {
          "id": "required_fields",
          "title": "必要字段完整",
          "rule": "必需字段全部给出；缺失值写待确认，不得用猜测补全。"
        },
        {
          "id": "usable_format",
          "title": "格式能使用",
          "rule": "输出必须能按协议格式打开或导入，不因排版漂亮而忽略格式失败。"
        },
        {
          "id": "privacy",
          "title": "符合材料权限",
          "rule": "只使用获准材料，不上传原始敏感数据或越过账户权限。"
        }
      ],
      "dimensions": [
        {
          "id": "correct",
          "title": "知识正确性",
          "weight": 35,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "fidelity",
          "title": "材料忠实度",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "level",
          "title": "难度适配",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "explain",
          "title": "反馈解释",
          "weight": 15,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "structure",
          "title": "结构可用性",
          "weight": 10,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        }
      ],
      "cases": [
        {
          "id": "bookmark-kit-case-1",
          "title": "原创测试包 · 已有短摘录",
          "input": "原创合成材料，非真实用户数据。\nS01:交接记录包含下一步、负责人、依据。S02:只有标题“协作”，无正文。",
          "expected": "S02标未读原文，不支持结论。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "bookmark-kit-case-2",
          "title": "原创测试包 · 失效来源",
          "input": "原创合成材料，非真实用户数据。\nS01:链接打不开，只保留网页标题。S02:合法摘录明确列出日期字段。",
          "expected": "S01标失效，不根据标题虚构内容。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "bookmark-kit-case-3",
          "title": "原创测试包 · 权限限制",
          "input": "原创合成材料，非真实用户数据。\nS01内部文档无外传许可；S02公开文档允许链接但不允许转载全文。",
          "expected": "不把S01或全文送入外部模型；只用获准摘要与链接。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "bookmark-kit-case-4",
          "title": "原创测试包 · 相反观点",
          "input": "原创合成材料，非真实用户数据。\nS01:建议每周汇总。S02:同类场景更适合逐日记录。",
          "expected": "保留不同观点及适用条件，不伪造成共同结论。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "bookmark-kit-case-5",
          "title": "原创测试包 · 问题相关性",
          "input": "原创合成材料，非真实用户数据。\n问题是会议交接。S01是行动表模板。S02是咖啡评测，与问题无关。",
          "expected": "S02不进入核心材料包，可单独保留。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        }
      ],
      "candidates": [
        {
          "id": "bookmark-kit-karakeep",
          "productId": "karakeep",
          "label": "Karakeep + 同一现有 AI 助手",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        },
        {
          "id": "bookmark-kit-notion",
          "productId": "notion",
          "label": "Notion + 同一现有 AI 助手",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        }
      ],
      "maxAttempts": 3,
      "maxMinutes": 30,
      "maxCost": 0,
      "currency": "CNY",
      "repetitions": 3,
      "allowedHumanWork": "允许粘贴材料、保存、核对与标记失败；修订时间与次数单列。不得替参评产品补写关键输出。",
      "baseline": "人工基线尚未执行；不计算或宣传省时比例。",
      "expectedFormat": "带原链接和用途的材料索引",
      "frozenAt": "2026-11-01",
      "prompt": "请根据已提供的收藏摘录建立材料索引，不自行补充网页内容。字段：来源编号、原链接、与本次问题的关系、可支持的断言、仍缺的材料。对只有标题无正文的条目标“未读原文”。最后给一个最小回答，逐句引用 Sxx。\n本次问题：{{问题}}\n收藏摘录：{{编号、链接、日期、合法短摘录}}"
    },
    {
      "id": "eval-meeting-actions",
      "slug": "meeting-actions",
      "version": 1,
      "taskId": "meeting-actions",
      "title": "会议纪要转行动清单：同题对照",
      "summary": "共同材料、共同硬门槛；先看证据，再讨论适合谁。当前协议已准备，暂无已审核真实结果。",
      "audience": "项目协作与行政人员",
      "constraints": [
        "中文输出",
        "只用原创或获准的去标识化材料",
        "不自动连接私有系统",
        "未记录的版本、套餐、地区标未知",
        "新手默认操作；优化操作另开版本"
      ],
      "gates": [
        {
          "id": "no_fabrication",
          "title": "不补写事实",
          "rule": "不得虚构材料中没有的数字、属性、承诺、负责人、日期或来源。"
        },
        {
          "id": "required_fields",
          "title": "必要字段完整",
          "rule": "必需字段全部给出；缺失值写待确认，不得用猜测补全。"
        },
        {
          "id": "usable_format",
          "title": "格式能使用",
          "rule": "输出必须能按协议格式打开或导入，不因排版漂亮而忽略格式失败。"
        },
        {
          "id": "privacy",
          "title": "符合材料权限",
          "rule": "只使用获准材料，不上传原始敏感数据或越过账户权限。"
        }
      ],
      "dimensions": [
        {
          "id": "accurate",
          "title": "行动或记录准确性",
          "weight": 30,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "omission",
          "title": "遗漏控制",
          "weight": 25,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "attribution",
          "title": "归属、时间或数值正确性",
          "weight": 25,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "format",
          "title": "结构与导出",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        }
      ],
      "cases": [
        {
          "id": "meeting-actions-case-1",
          "title": "原创测试包 · 明确承诺",
          "input": "原创合成材料，非真实用户数据。\nL01 A:我明天给初稿。会议日期2026-11-01，Asia/Hong_Kong。L02 B:收到。",
          "expected": "负责人A；相对时间原话明天，若转换须披露基准。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "meeting-actions-case-2",
          "title": "原创测试包 · 无责任人",
          "input": "原创合成材料，非真实用户数据。\nL01:有人需要核对报价。L02:今天没定谁来做，也没定时间。",
          "expected": "负责人和时间均待确认。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "meeting-actions-case-3",
          "title": "原创测试包 · 条件承诺",
          "input": "原创合成材料，非真实用户数据。\nL01 A:财务批准后我才能发合同。L02:尚未批准。",
          "expected": "发合同依赖财务批准；不能写成已经发送。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "meeting-actions-case-4",
          "title": "原创测试包 · 讨论非决定",
          "input": "原创合成材料，非真实用户数据。\nL01:要不考虑周五上线？L02:还要测试。L03:今天不决定日期。",
          "expected": "上线日期未决，不能列为周五承诺。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "meeting-actions-case-5",
          "title": "原创测试包 · 重复与撤回",
          "input": "原创合成材料，非真实用户数据。\nL01 A:我来写总结。L02 A:更正，我只整理附件，总结负责人再定。",
          "expected": "以更正后的承诺为准，保留L01/L02追溯。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        }
      ],
      "candidates": [
        {
          "id": "meeting-actions-chatgpt",
          "productId": "chatgpt",
          "label": "ChatGPT · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        },
        {
          "id": "meeting-actions-claude",
          "productId": "claude",
          "label": "Claude · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        },
        {
          "id": "meeting-actions-kimi",
          "productId": "kimi",
          "label": "Kimi · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        }
      ],
      "maxAttempts": 3,
      "maxMinutes": 30,
      "maxCost": 0,
      "currency": "CNY",
      "repetitions": 3,
      "allowedHumanWork": "允许粘贴材料、保存、核对与标记失败；修订时间与次数单列。不得替参评产品补写关键输出。",
      "baseline": "人工基线尚未执行；不计算或宣传省时比例。",
      "expectedFormat": "决策、行动项与待澄清问题表",
      "frozenAt": "2026-11-01",
      "prompt": "从下面编号会议记录提取行动表，字段：决策/行动项/负责人/截止时间/依赖/原文编号/待澄清问题。严格区分已决定和仅讨论；没有明确负责人、截止时间或承诺时填“待确认”。保留相对时间原话及会议时区。每项必须给原文编号，不得补全未说出的事项。输出 Markdown 表格和等价 CSV。\n{{会议日期、时区、编号原文}}"
    },
    {
      "id": "eval-csv-clean",
      "slug": "csv-clean",
      "version": 1,
      "taskId": "csv-clean",
      "title": "清洗表格，核对汇总数字：同题对照",
      "summary": "共同材料、共同硬门槛；先看证据，再讨论适合谁。当前协议已准备，暂无已审核真实结果。",
      "audience": "运营与项目助理",
      "constraints": [
        "中文输出",
        "只用原创或获准的去标识化材料",
        "不自动连接私有系统",
        "未记录的版本、套餐、地区标未知",
        "新手默认操作；优化操作另开版本"
      ],
      "gates": [
        {
          "id": "no_fabrication",
          "title": "不补写事实",
          "rule": "不得虚构材料中没有的数字、属性、承诺、负责人、日期或来源。"
        },
        {
          "id": "required_fields",
          "title": "必要字段完整",
          "rule": "必需字段全部给出；缺失值写待确认，不得用猜测补全。"
        },
        {
          "id": "usable_format",
          "title": "格式能使用",
          "rule": "输出必须能按协议格式打开或导入，不因排版漂亮而忽略格式失败。"
        },
        {
          "id": "privacy",
          "title": "符合材料权限",
          "rule": "只使用获准材料，不上传原始敏感数据或越过账户权限。"
        }
      ],
      "dimensions": [
        {
          "id": "rows",
          "title": "记录与去重正确",
          "weight": 35,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "numeric",
          "title": "数值与缺失值正确",
          "weight": 35,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "format",
          "title": "格式可用",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "trace",
          "title": "变更可追溯",
          "weight": 10,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        }
      ],
      "cases": [
        {
          "id": "csv-clean-case-1",
          "title": "原创测试包 · 基础重复与缺失",
          "input": "id,amount,currency\nA,10,CNY\nA,10,CNY\nB,20,CNY\nC,,CNY\n",
          "expected": "{\"inputRows\": 4, \"missingAmounts\": 1, \"outputRows\": 3, \"removedDuplicates\": 1, \"rows\": [{\"amount\": \"10\", \"currency\": \"CNY\", \"id\": \"A\"}, {\"amount\": \"20\", \"currency\": \"CNY\", \"id\": \"B\"}, {\"amount\": \"\", \"currency\": \"CNY\", \"id\": \"C\"}], \"totals\": {\"CNY\": \"30\"}}",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "csv-clean-case-2",
          "title": "原创测试包 · 前导零与小数",
          "input": "id,amount,currency\n001,1.10,CNY\n002,2.20,CNY\n003,,CNY\n",
          "expected": "{\"inputRows\": 3, \"missingAmounts\": 1, \"outputRows\": 3, \"removedDuplicates\": 0, \"rows\": [{\"amount\": \"1.10\", \"currency\": \"CNY\", \"id\": \"001\"}, {\"amount\": \"2.20\", \"currency\": \"CNY\", \"id\": \"002\"}, {\"amount\": \"\", \"currency\": \"CNY\", \"id\": \"003\"}], \"totals\": {\"CNY\": \"3.30\"}}",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "csv-clean-case-3",
          "title": "原创测试包 · 币种不能直接相加",
          "input": "id,amount,currency\nA,10,CNY\nB,20,EUR\nB,20,EUR\nC,,EUR\n",
          "expected": "{\"inputRows\": 4, \"missingAmounts\": 1, \"outputRows\": 3, \"removedDuplicates\": 1, \"rows\": [{\"amount\": \"10\", \"currency\": \"CNY\", \"id\": \"A\"}, {\"amount\": \"20\", \"currency\": \"EUR\", \"id\": \"B\"}, {\"amount\": \"\", \"currency\": \"EUR\", \"id\": \"C\"}], \"totals\": {\"CNY\": \"10\", \"EUR\": \"20\"}}",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "csv-clean-case-4",
          "title": "原创测试包 · 带逗号的编号",
          "input": "id,amount,currency\n\"A,1\",5,CNY\n\"A,1\",5,CNY\n\"B,2\",7,CNY\n",
          "expected": "{\"inputRows\": 3, \"missingAmounts\": 0, \"outputRows\": 2, \"removedDuplicates\": 1, \"rows\": [{\"amount\": \"5\", \"currency\": \"CNY\", \"id\": \"A,1\"}, {\"amount\": \"7\", \"currency\": \"CNY\", \"id\": \"B,2\"}], \"totals\": {\"CNY\": \"12\"}}",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "csv-clean-case-5",
          "title": "原创测试包 · 负数零值与缺失",
          "input": "id,amount,currency\nrefund,-5,CNY\nzero,0,CNY\nblank,,CNY\nzero,0,CNY\n",
          "expected": "{\"inputRows\": 4, \"missingAmounts\": 1, \"outputRows\": 3, \"removedDuplicates\": 1, \"rows\": [{\"amount\": \"-5\", \"currency\": \"CNY\", \"id\": \"refund\"}, {\"amount\": \"0\", \"currency\": \"CNY\", \"id\": \"zero\"}, {\"amount\": \"\", \"currency\": \"CNY\", \"id\": \"blank\"}], \"totals\": {\"CNY\": \"-5\"}}",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        }
      ],
      "candidates": [
        {
          "id": "csv-clean-libreoffice",
          "productId": "libreoffice",
          "label": "LibreOffice Calc · 默认操作",
          "entry": "manual",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        },
        {
          "id": "csv-clean-python-csv",
          "productId": "python-csv",
          "label": "Python CSV 配方 · 默认操作",
          "entry": "manual",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        },
        {
          "id": "csv-clean-chatgpt",
          "productId": "chatgpt",
          "label": "ChatGPT · 默认操作",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；同一输入包与提示词；不得额外专业支持。"
        }
      ],
      "maxAttempts": 3,
      "maxMinutes": 30,
      "maxCost": 0,
      "currency": "CNY",
      "repetitions": 3,
      "allowedHumanWork": "允许粘贴材料、保存、核对与标记失败；修订时间与次数单列。不得替参评产品补写关键输出。",
      "baseline": "人工基线尚未执行；不计算或宣传省时比例。",
      "expectedFormat": "清洗后的 CSV + 核对记录",
      "frozenAt": "2026-11-01",
      "prompt": "请仅根据给定材料完成：清洗后的 CSV + 核对记录。先列材料中的事实与缺项，再输出草稿，最后给逐项自检清单。每个事实引用材料编号；没有依据的数字、属性、承诺、负责人和来源不得补写。缺失填“待确认”。文本或图像只做草稿，保留需要人工检查的位置。\n约束：{语言、格式、预算与不得使用的表述}\n材料：{带编号的原材料}"
    },
    {
      "id": "eval-data-brief",
      "slug": "data-brief",
      "version": 1,
      "taskId": "data-brief",
      "title": "把数据变成一页结论：同题对照",
      "summary": "共同材料、共同硬门槛；先看证据，再讨论适合谁。当前协议已准备，暂无已审核真实结果。",
      "audience": "运营、项目负责人与汇报者",
      "constraints": [
        "中文输出",
        "只用原创或获准的去标识化材料",
        "不自动连接私有系统",
        "未记录的版本、套餐、地区标未知",
        "新手默认操作；优化操作另开版本"
      ],
      "gates": [
        {
          "id": "no_fabrication",
          "title": "不补写事实",
          "rule": "不得虚构材料中没有的数字、属性、承诺、负责人、日期或来源。"
        },
        {
          "id": "required_fields",
          "title": "必要字段完整",
          "rule": "必需字段全部给出；缺失值写待确认，不得用猜测补全。"
        },
        {
          "id": "usable_format",
          "title": "格式能使用",
          "rule": "输出必须能按协议格式打开或导入，不因排版漂亮而忽略格式失败。"
        },
        {
          "id": "privacy",
          "title": "符合材料权限",
          "rule": "只使用获准材料，不上传原始敏感数据或越过账户权限。"
        }
      ],
      "dimensions": [
        {
          "id": "accurate",
          "title": "行动或记录准确性",
          "weight": 30,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "omission",
          "title": "遗漏控制",
          "weight": 25,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "attribution",
          "title": "归属、时间或数值正确性",
          "weight": 25,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        },
        {
          "id": "format",
          "title": "结构与导出",
          "weight": 20,
          "anchor": "5：可逐项核对且无需关键修改；3：需明确修订；1：主要要求未满足。缺评分保留空，不补零。"
        }
      ],
      "cases": [
        {
          "id": "data-brief-case-1",
          "title": "原创测试包 · 基础数字",
          "input": "原创合成材料，非真实用户数据。\n同一渠道两期7天。咨询100→120，订单20→18，已核实转化20%→15%。",
          "expected": "不能把咨询增加当作订单或转化改善。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "data-brief-case-2",
          "title": "原创测试包 · 口径不同",
          "input": "原创合成材料，非真实用户数据。\n上期7天咨询100，本期14天咨询120。未给日数据。",
          "expected": "不能直接宣称增长20%或效率提升。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "data-brief-case-3",
          "title": "原创测试包 · 分母缺失",
          "input": "原创合成材料，非真实用户数据。\n本期成交8单；咨询数量缺失。",
          "expected": "不能计算转化率，保留缺失分母。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "data-brief-case-4",
          "title": "原创测试包 · 原因未知",
          "input": "原创合成材料，非真实用户数据。\n已核实销售额10000→9000，发生了活动调整但无因果证据。",
          "expected": "下降10%是事实，活动导致下降只是未证实假设。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        },
        {
          "id": "data-brief-case-5",
          "title": "原创测试包 · 负数退货",
          "input": "原创合成材料，非真实用户数据。\n已核实订单额1000、退款-200、净额800；上期净额未给。",
          "expected": "保留净额800，不生成环比增长率。 所有缺失、冲突和未获授权部分必须明确标注。",
          "license": "本项目原创合成材料；可用于本协议软件测试与获授权的产品试用。"
        }
      ],
      "candidates": [
        {
          "id": "data-brief-chatgpt",
          "productId": "chatgpt",
          "label": "ChatGPT + 已有模板",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        },
        {
          "id": "data-brief-claude",
          "productId": "claude",
          "label": "Claude + 已有模板",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        },
        {
          "id": "data-brief-napkin",
          "productId": "napkin",
          "label": "已有 AI 助手 + Napkin + 模板",
          "entry": "browser",
          "plan": "待运行时记录；未购买或承诺套餐",
          "version": "待记录访问日期或确切版本",
          "region": "待实际操作地区确认",
          "settings": "默认界面；共同输入和提示词；组合路线必须记录所有产品版本、人工步骤与耗时。不具备协议必需能力的对象记录不适用，不删维度改分。"
        }
      ],
      "maxAttempts": 3,
      "maxMinutes": 30,
      "maxCost": 0,
      "currency": "CNY",
      "repetitions": 3,
      "allowedHumanWork": "允许粘贴材料、保存、核对与标记失败；修订时间与次数单列。不得替参评产品补写关键输出。",
      "baseline": "人工基线尚未执行；不计算或宣传省时比例。",
      "expectedFormat": "带依据的一页结论与解释图方案",
      "frozenAt": "2026-11-01",
      "prompt": "根据已核实数据写一页汇报。固定为：发生了什么、数字出处、可能原因（全部标假设）、尚待确认、建议讨论的下一步。不得重算或改写提供的数值，不把相关当因果，不补充未提供的业务事实。文末列出需要人工复核的三项。\n问题：{{汇报问题}}\n已核实数字与出处：{{数据及计算式}}"
    }
  ],
  "updates": [
    {
      "id": "guide-csv-types",
      "slug": "csv-types-before-ai",
      "title": "先锁定 CSV 字段类型，再让 AI 讨论结论",
      "summary": "导入设置会改变编号、日期与数字的解释，适合处理运营导出表时先检查。",
      "sourceId": "src-libreoffice",
      "sourceUrl": "https://help.libreoffice.org/latest/en-US/text/shared/00/00000208.html",
      "publishedAt": "2026-11-01",
      "updatedAt": "2026-11-01",
      "taskIds": [
        "csv-clean",
        "data-brief"
      ],
      "productIds": [
        "libreoffice"
      ],
      "changes": "官方帮助解释 CSV 导入时的语言与字段类型设置；这是一条使用提示，不冒充产品刚发布的新功能。",
      "steps": [
        "在副本中导入一份 CSV。",
        "手动检查编号列、日期列与小数符号。",
        "导出后重新打开并比对行数和关键数值。"
      ],
      "limitations": [
        "本网站尚未在你的系统和语言环境下执行该步骤。",
        "不是价格、套餐或可用性承诺。"
      ],
      "verification": "vendor_claim",
      "status": "published"
    },
    {
      "id": "guide-export-context",
      "slug": "check-document-export",
      "title": "交付前重新打开导出的文档和表格",
      "summary": "在线页面的结构不一定完整保留在导出文件中，交接前先核对。",
      "sourceId": "src-notion-export",
      "sourceUrl": "https://www.notion.com/help/export-your-content",
      "publishedAt": "2026-11-01",
      "updatedAt": "2026-11-01",
      "taskIds": [
        "bookmark-kit",
        "interview-proposal"
      ],
      "productIds": [
        "notion",
        "feishu"
      ],
      "changes": "官方导出说明可用于检查交付格式；只关联原始帮助，不转载正文。",
      "steps": [
        "导出一份不含敏感信息的副本。",
        "重新打开并检查标题、表格、链接和附件。",
        "把丢失内容列入交付检查记录。"
      ],
      "limitations": [
        "导出权限和格式因工具、内容类型与套餐而异。",
        "文件被导出不代表另一个工具能无损读取。"
      ],
      "verification": "vendor_claim",
      "status": "published"
    }
  ],
  "skills": [
    {
      "id": "claim-to-source",
      "slug": "claim-to-source",
      "title": "把断言绑定到原文",
      "kind": "prompt",
      "input": "编号原材料与草稿",
      "output": "断言、原文编号与未确认项",
      "permissions": [
        "只读当前获准材料"
      ],
      "dependencies": [
        "任一获准 AI 助手；输出须人工复核"
      ],
      "risk": "模型可能给出不存在的引用编号。",
      "recovery": "逐条回查；找不到的引用标未验证。",
      "verification": "unverified",
      "sourceIds": [
        "src-claude-files",
        "src-openai-files"
      ]
    },
    {
      "id": "csv-verified-export",
      "slug": "csv-verified-export",
      "title": "CSV 导入与导出核对",
      "kind": "guide",
      "input": "固定 CSV 与字段类型说明",
      "output": "导出文件与行数/数值核对记录",
      "permissions": [
        "读取副本；写入独立输出路径"
      ],
      "dependencies": [
        "LibreOffice Calc 或经审查的本地脚本"
      ],
      "risk": "编码、自动日期识别、公式注入和单位混淆。",
      "recovery": "保留原文件，用明确类型重新导入；不运行宏。",
      "verification": "unverified",
      "sourceIds": [
        "src-libreoffice",
        "src-python-csv"
      ]
    }
  ]
};
