import type { Catalog } from "../src/lib/domain.ts";

/** Original editorial seeds. No product run or score is fabricated. */
export const CATALOG: Catalog = {
  "scenarios": [
    {
      "id": "marketing",
      "slug": "marketing",
      "title": "营销内容",
      "summary": "写给别人看的东西，先保证没写错",
      "accent": "berry"
    },
    {
      "id": "ecommerce",
      "slug": "ecommerce",
      "title": "电商运营",
      "summary": "规格写对，比写得漂亮要紧",
      "accent": "sand"
    },
    {
      "id": "education",
      "slug": "education",
      "title": "学习与培训",
      "summary": "让别人看得懂、做得出来",
      "accent": "sage"
    },
    {
      "id": "admin",
      "slug": "admin",
      "title": "办公协作",
      "summary": "会议、表格、汇报，收尾要干净",
      "accent": "blue"
    }
  ],
  "tasks": [
    {
      "id": "channel-copy",
      "slug": "channel-copy",
      "scenarioId": "marketing",
      "title": "写三种渠道的文案",
      "summary": "同一份产品资料，发朋友圈、小红书和邮件",
      "input": "产品事实表、禁用词、字数",
      "output": "三份文案和缺漏清单",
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
      "title": "写带出处的简报",
      "summary": "老板问“这数哪来的”，你能点给他看",
      "input": "公开资料的摘录和链接",
      "output": "一页简报和说法出处表",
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
      "title": "把客户访谈写成提案",
      "summary": "聊完当天，回一页对方看得懂的方案",
      "input": "去掉姓名的访谈文字",
      "output": "带原话出处的一页提案",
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
      "title": "备齐商品上架资料",
      "summary": "标题、卖点、规格、配图一次写完",
      "input": "商品规格、自己拍的图",
      "output": "标题、卖点、规格表和配图说明",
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
      "title": "把商品规格对成一张表",
      "summary": "不同供应商、不同单位，放到一起比",
      "input": "多家商品资料",
      "output": "统一单位的规格对照表",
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
      "title": "把材料做成练习",
      "summary": "讲一遍、练三题、知道错在哪",
      "input": "一页以内的学习材料",
      "output": "讲解、练习和带过程的答案",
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
      "title": "把说明写成教程",
      "summary": "同一个问题，不用再讲第二遍",
      "input": "老手写的操作步骤",
      "output": "新手能照做的步骤和补救",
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
      "title": "整理收藏夹",
      "summary": "几百条收藏，挑出这次用得上的",
      "input": "链接和你读到的内容",
      "output": "按用途分好的材料索引",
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
      "title": "把会议变成待办",
      "summary": "谁做、做什么、什么时候，散会就发",
      "input": "去掉真名的会议记录",
      "output": "待办表和没定的事",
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
      "title": "表格去重、核对合计",
      "summary": "删对了没有，拿行数和合计说话",
      "input": "CSV 表格和去重规则",
      "output": "干净的表格和对账单",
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
      "title": "用数据讲清一件事",
      "summary": "不止报数字，说清楚“所以呢”",
      "input": "核对过的两期数据",
      "output": "一页结论和一张图",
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
      "summary": "通用 AI 助手。写作、读文件、做表格都能上手。",
      "url": "https://chatgpt.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "官方的支持地区名单里没有中国大陆和香港，在名单外登录，账号可能被停",
      "regionSourceId": "src-openai-regions",
      "access": [
        "browser"
      ],
      "pricing": "有免费版：日常文字聊天不限次，传文件、画图有次数限制。付费分 Go、Plus、Pro 三档，价格按所在地区显示。",
      "pricingSourceId": "src-price-chatgpt",
      "pricingCheckedAt": "2026-12-13",
      "privacy": "免费版、Plus 和 Pro 的对话默认会拿去训练模型。在设置的 Data controls 里，关掉 Improve the model for everyone 就不用了。",
      "commercial": "yours",
      "rights": "协议说生成的内容归你，没找到限制商用的条款。",
      "policySourceIds": [
        "src-openai-terms",
        "src-openai-data"
      ],
      "setup": "注册账号后在网页或客户端使用。",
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
          "note": "官方说明，本站还没有单独测过。"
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
      "summary": "通用 AI 助手。适合读长资料、改文字，也能直接生成文档和表格文件。",
      "url": "https://claude.ai/",
      "category": "AI 助手",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "官方的支持地区名单里没有中国大陆和香港，总部设在那里的公司也不能用",
      "regionSourceId": "src-claude-regions",
      "access": [
        "browser"
      ],
      "pricing": "有免费版，用量按 5 小时和每周限制。Pro 按月付 22 美元（查看时含 10% 税），按年更低。",
      "pricingSourceId": "src-price-claude",
      "pricingCheckedAt": "2026-12-13",
      "privacy": "对话可能拿去训练模型，在账号设置里能退出。退出以后，你提交的反馈和被安全审查标出来的对话，还是可能用到。",
      "commercial": "yours",
      "rights": "协议说生成的内容归你，没找到限制商用的条款。官方给的试用资格只能自己用。",
      "policySourceIds": [
        "src-claude-terms"
      ],
      "setup": "注册账号后在网页或客户端使用。",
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
          "note": "官方说明，本站还没有单独测过。"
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
        "bookmark-kit"
      ]
    },
    {
      "id": "kimi",
      "slug": "kimi",
      "name": "Kimi",
      "summary": "中文 AI 助手，适合读中文长材料。",
      "url": "https://www.kimi.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser"
      ],
      "pricing": "有免费版。Plus 月付 19 美元，按年付每月 15 美元，国内看到的可能是人民币价。",
      "pricingSourceId": "src-kimi-price",
      "pricingCheckedAt": "2026-12-13",
      "privacy": "去掉身份信息后，对话会拿去优化模型。不愿意的话，要联系客服提出来。",
      "commercial": "yours",
      "rights": "协议说输入和输出的权利都归你，没找到限制商用的条款。",
      "policySourceIds": [
        "src-kimi-terms",
        "src-kimi-privacy"
      ],
      "setup": "注册账号后在网页或客户端使用。",
      "exportFormats": [
        "文本，别的格式还没核对"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "中文材料整理和写作的候选应用。",
          "sourceIds": [
            "src-kimi"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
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
      "summary": "Google 的 AI 助手，资料本来就在 Google 文档里时更顺手。",
      "url": "https://gemini.google.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "官方名单里，中国大陆只支持企业版（Workspace），香港可以用",
      "regionSourceId": "src-gemini-regions",
      "access": [
        "browser"
      ],
      "pricing": "有免费版。美国区标价：Plus 每月 4.99 美元，Pro 19.99 美元，Ultra 99.99 美元起。学生另有优惠。",
      "pricingSourceId": "src-google-plans",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "对话可能拿去训练模型，有一部分会有人看，别写机密。在 Gemini 的历史记录设置（Gemini History）里能关。",
      "commercial": "yours",
      "rights": "谷歌说，生成的原创内容它不主张所有权。条款里没找到限制商用的地方。",
      "policySourceIds": [
        "src-google-terms",
        "src-gemini-privacy"
      ],
      "setup": "注册账号后在网页或客户端使用。",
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
          "note": "官方说明，本站还没有单独测过。"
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
      "name": "Gemini Notebook（原 NotebookLM）",
      "summary": "只根据你上传的资料回答，并标出来自哪一段。",
      "url": "https://notebooklm.google.com/",
      "category": "材料研究",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "大陆能不能直接注册和付款，本站没有试过",
      "access": [
        "browser"
      ],
      "pricing": "用谷歌账号登录就能免费用，能建 100 个笔记本，每个放 50 份资料。想要更多，要买 Google AI 套餐，美国区每月 4.99 美元起。",
      "pricingSourceId": "src-notebook-plans",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "官方说，除非你主动提交反馈，上传的资料和提问不会拿去训练。提交反馈时，整段对话可能有人看。",
      "commercial": "yours",
      "rights": "谷歌说，生成的原创内容它不主张所有权。条款里没找到限制商用的地方。",
      "policySourceIds": [
        "src-notebook-plans",
        "src-google-terms"
      ],
      "setup": "注册账号后在网页或客户端使用。",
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
          "note": "官方说明，本站还没有单独测过。"
        },
        {
          "text": "Google AI 套餐在美国区每月 4.99 美元起。",
          "sourceIds": [
            "src-google-plans"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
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
      "summary": "文档、表格、会议在一处。适合把结果发给同事批注和确认。",
      "url": "https://www.feishu.cn/",
      "category": "协作文档",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser"
      ],
      "pricing": "免费版支持 100 人以内。商业标准版每人每月 50 元，按年付。",
      "pricingSourceId": "src-price-feishu",
      "pricingCheckedAt": "2026-12-13",
      "privacy": "隐私政策里没提到拿内容训练模型。你给 AI 的回答点赞或点踩，那段对话会被收去改进功能。",
      "commercial": "no",
      "rights": "AI 输出的内容不该拿去商用，条款只说了 AI 写的部分。",
      "policySourceIds": [
        "src-feishu-terms",
        "src-feishu-privacy"
      ],
      "setup": "注册账号后在网页或客户端使用。",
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
          "note": "官方说明，本站还没有单独测过。"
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
      "summary": "文档加数据库。适合把材料和试用记录长期放在一处。",
      "url": "https://www.notion.com/",
      "category": "协作文档",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "大陆能不能直接注册和付款，本站没有试过",
      "access": [
        "browser"
      ],
      "pricing": "个人有免费版，AI 只能试用。Plus、Business 按人按月付费，价格按地区显示。",
      "pricingSourceId": "src-price-notion",
      "pricingCheckedAt": "2026-12-13",
      "privacy": "官方说，默认不拿你的内容训练模型，合作的模型公司也不许。",
      "commercial": "yours",
      "rights": "Notion 不主张你内容的所有权，AI 写的也算你的。个人条款只管个人使用，公司用要走公司套餐的协议。",
      "policySourceIds": [
        "src-notion-terms",
        "src-notion-ai"
      ],
      "setup": "注册账号后在网页或客户端使用。",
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
          "note": "官方说明，本站还没有单独测过。"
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
      "summary": "在线设计工具，套模板做图。文案定稿后再用它排版。",
      "url": "https://www.canva.com/",
      "category": "视觉设计",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "大陆能不能直接注册和付款，本站没有试过",
      "access": [
        "browser"
      ],
      "pricing": "有免费版，含 5GB 空间和有限的 AI 额度。高级版按人按月付费，价格按地区显示。",
      "pricingSourceId": "src-price-canva",
      "pricingCheckedAt": "2026-12-13",
      "privacy": "能不能拿你的内容改进 AI，在隐私设置里自己选。",
      "commercial": "yes",
      "rights": "协议说 AI 生成的内容归你，合法的用途都可以。里面用到的素材库照片和元素，按素材自己的授权来。",
      "policySourceIds": [
        "src-canva-ai-terms"
      ],
      "setup": "注册账号后在网页或客户端使用。",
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
          "note": "官方说明，本站还没有单独测过。"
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
      "summary": "Adobe 的轻量做图工具，适合已经在用 Adobe 素材的人。",
      "url": "https://www.adobe.com/express/",
      "category": "视觉设计",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "大陆能不能直接注册和付款，本站没有试过",
      "access": [
        "browser"
      ],
      "pricing": "有免费版，含基础编辑和 5GB 空间，不用绑卡。Premium 按月付费，每月 250 点 AI 额度，价格按地区显示。",
      "pricingSourceId": "src-price-adobe-express",
      "pricingCheckedAt": "2026-12-13",
      "privacy": "官方说，不拿用户的个人内容训练 Firefly。",
      "commercial": "yes",
      "rights": "官方说，用 Firefly 生成的都行，测试版功能也算，除非产品里写了不行。",
      "policySourceIds": [
        "src-adobe-firefly"
      ],
      "setup": "注册账号后在网页或客户端使用。",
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
          "note": "官方说明，本站还没有单独测过。"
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
      "summary": "开源的收藏工具，网页、笔记、图片都能存，支持全文搜索。",
      "url": "https://karakeep.com/",
      "category": "资料收藏",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "大陆能不能直接注册和付款，本站没有试过",
      "access": [
        "browser"
      ],
      "pricing": "自己部署免费。官方云版免费存 50 条，Pro 每月 4 美元，可存 5 万条。",
      "pricingSourceId": "src-price-karakeep",
      "pricingCheckedAt": "2026-12-13",
      "privacy": "官方云版说，你的内容只用来提供服务，不卖，也不拿去投广告。自动打标签会交给外面的 AI 处理。自己部署的，内容在自己机器上。",
      "commercial": "yours",
      "rights": "存进去的内容还是你的。别人的文章，版权还是别人的。",
      "policySourceIds": [
        "src-karakeep-terms"
      ],
      "setup": "注册账号后在网页或客户端使用。",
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
          "note": "官方说明，本站还没有单独测过。"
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
      "summary": "把一段文字变成示意图，适合给结论配图。",
      "url": "https://www.napkin.ai/",
      "category": "视觉解释",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "大陆能不能直接注册和付款，本站没有试过",
      "access": [
        "browser"
      ],
      "pricing": "免费版每周 500 点额度，可导出 PNG 和 PDF，图上带水印。导出 PPT、SVG 要 Plus，每人每月 9 美元（年付价）。",
      "pricingSourceId": "src-price-napkin",
      "pricingCheckedAt": "2026-12-13",
      "privacy": "官方说不拿你的图训练模型。你选了哪张图会匿名收集，用来改进模型，账号设置里能关。",
      "commercial": "yes",
      "rights": "协议里写明，做宣传、做汇报、转卖都行。图里的图标和插画不能单独抠出来用。",
      "policySourceIds": [
        "src-napkin-terms"
      ],
      "setup": "注册账号后在网页或客户端使用。",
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
          "note": "官方说明，本站还没有单独测过。"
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
      "summary": "免费的本地表格软件，文件不用上传到任何地方。",
      "url": "https://www.libreoffice.org/",
      "category": "本地表格",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "下载后离线使用",
      "access": [
        "local"
      ],
      "pricing": "免费，官网直接下载。",
      "pricingSourceId": "src-libreoffice-about",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "文件留在自己电脑上，不上传。",
      "commercial": "yes",
      "rights": "官方说，公司里也能免费用，不用付授权费。",
      "policySourceIds": [
        "src-libreoffice-faq"
      ],
      "setup": "下载安装即可，不用注册。",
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
          "note": "官方说明，本站还没有单独测过。"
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
      "summary": "本站自带的去重脚本，在你自己电脑上跑，不经过 AI。",
      "url": "https://docs.python.org/3/library/csv.html",
      "category": "本地脚本",
      "languages": [
        "zh-CN",
        "en"
      ],
      "region": "下载后离线使用",
      "access": [
        "local"
      ],
      "pricing": "免费。脚本随本站源码提供，需要自己装 Python，Python 也免费。",
      "pricingSourceId": "src-python-about",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "文件留在自己电脑上，不上传。",
      "commercial": "yes",
      "rights": "Python 官方说，商用也免费。",
      "policySourceIds": [
        "src-python-about"
      ],
      "setup": "需要装 Python，会用命令行。",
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
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "csv-clean",
        "product-compare"
      ]
    },
    {
      "id": "doubao",
      "slug": "doubao",
      "name": "豆包",
      "summary": "写短文案、赶 PPT 常被测评推荐。电脑版能直接处理文档和表格。",
      "url": "https://www.doubao.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品；人在国外时，官网要先登录才让用",
      "access": [
        "browser",
        "desktop",
        "mobile"
      ],
      "pricing": "基础版免费。连续包月：标准 68 元，加强 200 元，专业 500 元。按年付：标准 688 元，加强 2048 元，专业 5088 元。",
      "pricingSourceId": "src-doubao-store",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "个人版的对话可能拿去训练模型，在“设置 → 隐私与权限 → 帮助模型改进效果”里能关掉。",
      "commercial": "no",
      "rights": "有一条说，生成的内容不能用于商业用途；另一条又说，公司不主张这些内容的所有权。拿去做生意前先问清楚。",
      "policySourceIds": [
        "src-doubao-privacy",
        "src-doubao-terms"
      ],
      "setup": "注册账号后在网页、手机或电脑版使用。",
      "exportFormats": [
        "还没核对"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "办公任务模式能操作电脑、浏览器和内置的办公套件；付费买的是更多额度。",
          "sourceIds": [
            "src-doubao-price"
          ],
          "verification": "vendor_claim",
          "note": "媒体转述的官方说法，本站还没有单独测过。"
        },
        {
          "text": "协议写着，不得把输出的内容用于商业用途。",
          "sourceIds": [
            "src-doubao-terms"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        },
        {
          "text": "个人版可以关掉“帮助模型改进效果”，关了就不拿对话训练。",
          "sourceIds": [
            "src-doubao-privacy"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "channel-copy",
        "product-listing",
        "data-brief",
        "meeting-actions",
        "interview-proposal"
      ]
    },
    {
      "id": "deepseek",
      "slug": "deepseek",
      "name": "DeepSeek",
      "summary": "讲道理、拆问题常被测评推荐。网页和手机都能用。",
      "url": "https://chat.deepseek.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser",
        "mobile"
      ],
      "pricing": "免费。应用商店页没有付费项目，官方介绍写的也是免费。开发者接口另外按用量收费。",
      "pricingSourceId": "src-deepseek-store",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "对话可能拿去训练模型，在“设置 → 数据管理 → 数据用于优化体验”里能关掉。",
      "commercial": "yours",
      "rights": "协议说生成的内容归你，自己用、做研究、做衍生产品都可以。",
      "policySourceIds": [
        "src-deepseek-terms"
      ],
      "setup": "注册账号后在网页或手机使用。",
      "exportFormats": [
        "文本，别的格式还没核对"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "官方更新日志说，网页版和手机版能联网搜索、读文件、读链接。",
          "sourceIds": [
            "src-deepseek"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        },
        {
          "text": "关掉“数据用于优化体验”以后，输入和输出不再用来训练模型。",
          "sourceIds": [
            "src-deepseek-terms"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "channel-copy",
        "cited-brief",
        "product-compare",
        "study-tutorial",
        "data-brief"
      ]
    },
    {
      "id": "qianwen",
      "slug": "qianwen",
      "name": "千问",
      "summary": "写周报、通知和查资料常被测评推荐。",
      "url": "https://www.qianwen.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser",
        "desktop",
        "mobile"
      ],
      "pricing": "下载免费，深度研究也免费。会员“千问 Go”连续包月 19、49、128 元三档。画图做视频的创作会员另算，应用商店里每月标 48 元和 58 元两种。",
      "pricingSourceId": "src-qianwen-store",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "去掉身份信息后，会随机抽少量对话改进模型，不愿意可以联系他们。语音和视频通话的数据，在“设置 → 权限管理”里能关。",
      "commercial": "yours",
      "rights": "协议说生成的内容归你，没找到限制商用的条款。",
      "policySourceIds": [
        "src-qianwen-privacy",
        "src-qianwen-terms"
      ],
      "setup": "打开网页就能问，登录后能存下对话。",
      "exportFormats": [
        "Word",
        "PDF"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "深度研究的报告能导出 Word 和 PDF，关键数据标明出处。",
          "sourceIds": [
            "src-qianwen"
          ],
          "verification": "vendor_claim",
          "note": "媒体转述的官方说法，本站还没有单独测过。"
        },
        {
          "text": "协议说，输出内容的权利归用户。",
          "sourceIds": [
            "src-qianwen-terms"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        },
        {
          "text": "隐私政策说，可能随机抽取少部分去标识的输入，用来评测和优化模型。",
          "sourceIds": [
            "src-qianwen-privacy"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "cited-brief",
        "product-compare",
        "channel-copy",
        "meeting-actions",
        "interview-proposal"
      ]
    },
    {
      "id": "workbuddy",
      "slug": "workbuddy",
      "name": "WorkBuddy",
      "summary": "腾讯出的办公助手，装在电脑上，能直接改你的文件。",
      "url": "https://www.workbuddy.cn/",
      "category": "办公助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "desktop",
        "mobile"
      ],
      "pricing": "体验版限时免费，每月 500 积分。标准版月付 99 元，连续包月 70 元。",
      "pricingSourceId": "src-workbuddy",
      "pricingCheckedAt": "2026-12-13",
      "privacy": "去掉身份信息后，输入和输出会拿去优化模型，在“设置 → 系统设置 → 体验优化计划”里能关掉。",
      "commercial": "no",
      "rights": "生成的内容归你，可软件只许“为非商业目的”使用。公司要用，先看企业版的协议。",
      "policySourceIds": [
        "src-workbuddy-terms",
        "src-workbuddy-privacy"
      ],
      "setup": "下载电脑版，登录后选一个文件夹给它。",
      "exportFormats": [
        "文档、表格、PPT"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "授权后能读取和处理本地文件，交付文档、表格和 PPT。",
          "sourceIds": [
            "src-workbuddy"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "data-brief",
        "csv-clean",
        "meeting-actions",
        "interview-proposal"
      ]
    },
    {
      "id": "yuanbao",
      "slug": "yuanbao",
      "name": "元宝",
      "summary": "腾讯出的聊天助手，网页、电脑和手机都能用。",
      "url": "https://yuanbao.tencent.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser",
        "desktop",
        "mobile"
      ],
      "pricing": "下载免费，应用商店页没有付费项目。网页版没找到写价格的地方。",
      "pricingSourceId": "src-yuanbao-store",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "内容可能拿去训练模型，在“设置 → 体验优化计划”里能关掉。",
      "commercial": "yours",
      "rights": "协议说上传的和生成的内容都归你，没找到限制商用的条款。",
      "policySourceIds": [
        "src-yuanbao-terms"
      ],
      "setup": "打开网页，或在下载中心装电脑版和手机版。",
      "exportFormats": [
        "文本，别的格式还没核对"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "官网下载中心提供 Mac、Windows、iOS、Android、网页版和浏览器插件。",
          "sourceIds": [
            "src-yuanbao"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "channel-copy",
        "meeting-actions",
        "study-tutorial"
      ]
    },
    {
      "id": "kling",
      "slug": "kling",
      "name": "可灵",
      "summary": "快手出的。一句话或一张图就能做视频，也能画图。",
      "url": "https://klingai.com/app",
      "category": "画图和视频",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser",
        "mobile"
      ],
      "pricing": "连续包月：黄金 58 元（每月 660 灵感值），铂金 234 元（3000），钻石 586 元（8000），首月有折扣。不开会员，每月登录能领一次免费灵感值。",
      "pricingSourceId": "src-kling-price",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "隐私政策说，去掉身份信息后的素材和作品可能拿去优化模型，发邮件可以撤回。人脸照片、没公开的产品图先别传。",
      "commercial": "paid",
      "rights": "水印也要会员才能去。没开会员的作品要留着水印，协议写明不该商用。",
      "policySourceIds": [
        "src-kling-privacy",
        "src-kling-terms"
      ],
      "setup": "登录网页或手机应用就能用。在苹果手机里开会员更贵，黄金是 66 元。",
      "exportFormats": [
        "图片",
        "视频"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "1080p 和 4K 视频要开会员才能做。",
          "sourceIds": [
            "src-kling-price"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        },
        {
          "text": "协议和会员页都写着，会员才能去水印、拿去商用。",
          "sourceIds": [
            "src-kling-price",
            "src-kling-terms"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": []
    },
    {
      "id": "jimeng",
      "slug": "jimeng",
      "name": "即梦",
      "summary": "字节出的。画图、做视频、做短剧都在一个网页里，每天登录送积分。",
      "url": "https://jimeng.jianying.com/ai-tool/home",
      "category": "画图和视频",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser",
        "mobile"
      ],
      "pricing": "连续包月：基础 69 元（每月 725 积分），标准 199 元（2210 积分），高级 998 元（12320 积分），首月有折扣。只买一个月：79、239、649 元，649 元那档是 6160 积分。",
      "pricingSourceId": "src-jimeng-price",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "协议说，输入和生成的内容可能拿去优化模型，不愿意可以发邮件退出。人脸照片、没公开的产品图先别传。",
      "commercial": "yours",
      "rights": "协议说生成的内容归你，没找到明说能不能商用的条款。你在即梦里公开发布的作品，平台也能拿去宣传。",
      "policySourceIds": [
        "src-jimeng-terms"
      ],
      "setup": "要用手机号注册，网页和手机都能用。",
      "exportFormats": [
        "图片",
        "视频"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "去品牌水印、对口型、补帧和超清，都要开会员。",
          "sourceIds": [
            "src-jimeng-price"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        },
        {
          "text": "协议说，生成内容的权利归用户。",
          "sourceIds": [
            "src-jimeng-terms"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": []
    },
    {
      "id": "hailuo",
      "slug": "hailuo",
      "name": "海螺",
      "summary": "MiniMax 出的做视频工具，也能画图。",
      "url": "https://hailuoai.com/",
      "category": "画图和视频",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser",
        "mobile"
      ],
      "pricing": "连续包月：基础 65 元（每月 1000 贝壳），标准 245 元（4500 贝壳），大师 578 元（10500 贝壳），尊享 1399 元（27000 贝壳）。不开会员只有一次性的试用额度。",
      "pricingSourceId": "src-hailuo-price",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "隐私政策说，去掉身份信息后的内容可能拿去训练模型，可以联系他们撤回。人脸照片、没公开的产品图先别传。",
      "commercial": "no",
      "rights": "生成的内容归你，可平台给的是“非商业”的使用许可，商用前先问清楚。平台能长期免费用你的内容，包括拿去宣传。",
      "policySourceIds": [
        "src-hailuo-privacy",
        "src-hailuo-terms"
      ],
      "setup": "登录网页或手机应用就能用。",
      "exportFormats": [
        "图片",
        "视频"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "1000 贝壳最多能做 84 秒 2K 视频。",
          "sourceIds": [
            "src-hailuo-price"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        },
        {
          "text": "协议说，生成内容的权利归用户，平台可以长期免费使用。",
          "sourceIds": [
            "src-hailuo-terms"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": []
    },
    {
      "id": "minimax",
      "slug": "minimax",
      "name": "MiniMax",
      "summary": "能自己分好几步干活的助手，写报告、做 PPT、做网页都行。手机应用现在叫 MiniMax Code。",
      "url": "https://www.minimaxi.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品；价格看的是应用商店",
      "access": [
        "browser",
        "desktop",
        "mobile"
      ],
      "pricing": "下载免费。连续包月四档：Go 49 元，Explore 119 元，Build 469 元，Scale 1299 元。",
      "pricingSourceId": "src-minimax-store",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "先用公开或去掉真名的材料，上传前看一眼它的数据使用条款。",
      "commercial": "unread",
      "rights": "用户协议那一页在我们的网络里打不开，没读到。拿去商用前，自己看一眼。",
      "setup": "下载手机或电脑版，登录后用。",
      "exportFormats": [
        "PPT、网页，别的格式还没核对"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "任务在电脑上跑，手机上能看进度、补要求。",
          "sourceIds": [
            "src-minimax-store"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "cited-brief",
        "data-brief",
        "product-compare"
      ]
    },
    {
      "id": "zai",
      "slug": "zai",
      "name": "智谱清言",
      "summary": "智谱出的聊天助手，能查资料、读文件、画图和生成视频。",
      "url": "https://chatglm.cn/",
      "category": "AI 助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品；官网在我们的网络里打不开，价格看的是应用商店",
      "access": [
        "browser",
        "mobile"
      ],
      "pricing": "下载免费。应用商店的标价是连续包月 79 元、连续包年 859 元，SVIP 连续包月 229 元。同一页的介绍文字写的却是包月 19 元，两处对不上，以付款页为准。",
      "pricingSourceId": "src-zai-store",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "先用公开或去掉真名的材料，上传前看一眼它的数据使用条款。",
      "commercial": "unread",
      "rights": "官网在我们的网络里打不开，协议没读到。拿去商用前，自己看一眼。",
      "setup": "注册账号后在网页或手机使用。",
      "exportFormats": [
        "文本，别的格式还没核对"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "能联网搜索，能读文件，能写代码并运行，也能出图表。",
          "sourceIds": [
            "src-zai-store"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "cited-brief",
        "channel-copy",
        "study-tutorial"
      ]
    },
    {
      "id": "stepfun",
      "slug": "stepfun",
      "name": "阶跃 AI",
      "summary": "阶跃星辰出的聊天助手，网页和手机都能用。",
      "url": "https://chat.stepfun.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser",
        "mobile"
      ],
      "pricing": "下载免费。应用商店标着入门 39 元、进阶 199 元、专业 499 元，另有 9.9 元的一周卡。前三档没写管多久，付款前看清楚。",
      "pricingSourceId": "src-stepfun-store",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "对话可能拿去训练模型。在“设置 → 关于阶跃 AI → 用户体验计划”里能关掉；用临时会话聊的，不会被拿去训练。",
      "commercial": "no",
      "rights": "生成的内容归你，可条款又说不该用于商业用途。拿去做生意前先问清楚。",
      "policySourceIds": [
        "src-stepfun-privacy",
        "src-stepfun-terms"
      ],
      "setup": "注册账号后在网页或手机使用。",
      "exportFormats": [
        "文本，别的格式还没核对"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "临时会话不保存历史，也不用来训练模型。",
          "sourceIds": [
            "src-stepfun-privacy"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        },
        {
          "text": "协议写着，输出的内容不应用于商业用途。",
          "sourceIds": [
            "src-stepfun-terms"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "cited-brief",
        "channel-copy",
        "study-tutorial"
      ]
    },
    {
      "id": "baidu",
      "slug": "baidu",
      "name": "文心一言",
      "summary": "百度出的聊天助手，官网现在叫“文心助手”。打开网页就能问。",
      "url": "https://wenxin.baidu.com/",
      "category": "AI 助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser",
        "mobile"
      ],
      "pricing": "下载免费，应用商店里没有会员，只卖 1 元到 500 元的“能量值”。能量值花在哪些功能上，页面没写。",
      "pricingSourceId": "src-baidu-store",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "规则说，没经你同意，不会拿“记忆簿”里的内容训练模型。用户协议又说，你的输入和输出，百度可以存储、展示和编辑。",
      "commercial": "no",
      "rights": "给你的只是“非商业的”使用权，还写明不许以商业化目的使用。拿去做生意前先问清楚。",
      "policySourceIds": [
        "src-baidu-privacy",
        "src-baidu-terms"
      ],
      "setup": "打开网页就能问，登录后能同步历史对话。",
      "exportFormats": [
        "文本，别的格式还没核对"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "没经用户许可，不把记忆簿里的内容用来训练大模型。",
          "sourceIds": [
            "src-baidu-privacy"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "channel-copy",
        "cited-brief",
        "study-tutorial"
      ]
    },
    {
      "id": "wenku",
      "slug": "wenku",
      "name": "百度文库",
      "summary": "百度的文档库。能一句话出 PPT、写长文，也能下载现成的文档。",
      "url": "https://wenku.baidu.com/",
      "category": "办公助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser",
        "desktop",
        "mobile"
      ],
      "pricing": "单月 39 元，连续包季每季 48 元，全年 138 元。7 天体验卡 2 元，到期自动按每月 30 元续费，不想续记得关。",
      "pricingSourceId": "src-wenku-price",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "先用公开或去掉真名的材料，上传前看一眼它的数据使用条款。",
      "commercial": "no",
      "rights": "除非文库另有约定，AI 生成的文字、图片和 PPT 模板都不许商用，也不许转给别人用。拿它给客户交稿前，先问清楚。",
      "policySourceIds": [
        "src-wenku-terms"
      ],
      "setup": "打开网页，登录后用。",
      "exportFormats": [
        "PPT、Word，导出效果还没核对"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "1000 点大约能做 25 份 PPT，或者 167 篇文档。",
          "sourceIds": [
            "src-wenku-price"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "data-brief",
        "study-tutorial",
        "cited-brief"
      ]
    },
    {
      "id": "wps-ai",
      "slug": "wps-ai",
      "name": "WPS AI",
      "summary": "装在 WPS 里的 AI，能排版、写公式、读文档，改的就是手上那份文件。",
      "url": "https://www.wps.cn/",
      "category": "办公助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "desktop",
        "mobile"
      ],
      "pricing": "WPS 本身免费。AI 排版和 AI 阅读问答（每 31 天 1000 次）列在大会员里，一年 268 元。超级会员一年 138 元，价格页上没列 AI 功能。",
      "pricingSourceId": "src-wps-price",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "先用公开或去掉真名的材料，上传前看一眼它的数据使用条款。",
      "commercial": "unclear",
      "rights": "大会员带“个人商用授权”，超级会员没有。这个授权管不管 AI 写的内容，页面没说。",
      "policySourceIds": [
        "src-wps-price"
      ],
      "setup": "装好 WPS，登录后在文档里打开 WPS AI。",
      "exportFormats": [
        "Word、Excel、PPT、PDF"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "大会员里有 AI 排版，还有每 31 天 1000 次的 AI 阅读问答。",
          "sourceIds": [
            "src-wps-price",
            "src-wps-home"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "csv-clean",
        "data-brief",
        "meeting-actions"
      ]
    },
    {
      "id": "gamma",
      "slug": "gamma",
      "name": "Gamma",
      "summary": "把笔记或一句话变成 PPT、文档和社交图文。",
      "url": "https://gamma.app/",
      "category": "视觉设计",
      "languages": [
        "en"
      ],
      "region": "大陆能不能直接注册和付款，本站没有试过",
      "access": [
        "browser",
        "mobile"
      ],
      "pricing": "免费版一次给 400 点，用完不再补。Plus 在美国区应用商店标的是每月 12 美元、全年约 108 美元，每月给 1500 点。更高档的价格页要过人机验证，我们没看到。",
      "pricingSourceId": "src-gamma-store",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "个人版默认会拿你的内容训练它的 AI，在设置的 Data Controls 里能关掉。团队版和企业版默认不用。",
      "commercial": "unread",
      "rights": "用户协议那一页要过人机验证，我们没读到。拿去商用前，自己看一眼。",
      "policySourceIds": [
        "src-gamma-training"
      ],
      "setup": "打开官网注册账号后使用。",
      "exportFormats": [
        "PPTX",
        "PDF",
        "PNG",
        "Google Slides"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "免费版导出的 PDF 和 PPT 带 Gamma 的标记，付费后新导出的才没有。",
          "sourceIds": [
            "src-gamma-export"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        },
        {
          "text": "免费版的点数用完不会再补。",
          "sourceIds": [
            "src-gamma-credits"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "data-brief",
        "interview-proposal",
        "channel-copy"
      ]
    },
    {
      "id": "midjourney",
      "slug": "midjourney",
      "name": "Midjourney",
      "summary": "国外的画图工具，也能把图变成短视频。",
      "url": "https://www.midjourney.com/",
      "category": "画图和视频",
      "languages": [
        "en"
      ],
      "region": "大陆能不能直接注册和付款，本站没有试过",
      "access": [
        "browser"
      ],
      "pricing": "没有免费版。每月 10、30、60、120 美元四档，按年付便宜两成。10 美元那档每月约 200 分钟快速出图，30 美元起慢速出图不限量。",
      "pricingSourceId": "src-midjourney-plans",
      "pricingCheckedAt": "2026-12-15",
      "privacy": "作品默认公开，别人可能在官网看到。想藏起来，得买 60 或 120 美元的档。没公开的产品图先别传。",
      "commercial": "paid",
      "rights": "订过的人基本都可以。公司一年收入超过 100 万美元的，要买 60 或 120 美元的档。",
      "policySourceIds": [
        "src-midjourney-private",
        "src-midjourney-plans"
      ],
      "setup": "打开官网注册并付费后使用。",
      "exportFormats": [
        "图片",
        "视频"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "网页版没有免费试用。",
          "sourceIds": [
            "src-midjourney-trial"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        },
        {
          "text": "隐藏作品的功能只在 60 美元和 120 美元两档里有。",
          "sourceIds": [
            "src-midjourney-private"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": []
    },
    {
      "id": "aippt",
      "slug": "aippt",
      "name": "AiPPT",
      "summary": "专门做 PPT 的网站，一句话或一份文档变成整套，模板多。",
      "url": "https://www.aippt.cn/",
      "category": "办公助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser",
        "desktop",
        "mobile"
      ],
      "pricing": "只有一次性的试用：注册送 1000 积分，经典生成一共 6 次，做出来的不能下载。会员分标准和专业两档，价钱要登录才显示，我们没看到。",
      "pricingSourceId": "src-aippt-plans",
      "pricingCheckedAt": "2026-12-28",
      "privacy": "隐私政策说，存你上传的内容只为了让你再次使用，不作别的用途。",
      "commercial": "paid",
      "rights": "会员做的 PPT 可以以个人名义商用，到期前做好的，到期后还能接着用。这份授权只给个人，公司拿去用不算在内。免费用户做的，只能用在非商业的地方。",
      "policySourceIds": [
        "src-aippt-terms",
        "src-aippt-privacy"
      ],
      "setup": "打开网页注册。应用商店里有好几款重名的，开发者不是这一家，从官网进最稳。",
      "exportFormats": [
        "PPTX",
        "PDF",
        "图片，都要会员"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "导入 Word、PDF、长文本，下载源文件，都要标准会员。专业模式标准会员能下载，创意模式和小方同学要专业版会员才能下载。",
          "sourceIds": [
            "src-aippt-plans"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "data-brief",
        "interview-proposal"
      ]
    },
    {
      "id": "quark-ppt",
      "slug": "quark-ppt",
      "name": "夸克 PPT",
      "summary": "装在夸克浏览器里，一句话、文档、图片都能变成 PPT，页面能接着改。",
      "url": "https://www.quark.cn/documents/help/ai-ppt",
      "category": "办公助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser",
        "desktop",
        "mobile"
      ],
      "pricing": "官方手册没写做 PPT 收不收费，我们也没查到单独的标价。",
      "pricingSourceId": "src-quark-ppt",
      "pricingCheckedAt": "2026-12-28",
      "privacy": "用户协议写明，你输入的内容会拿去优化和训练模型，我们没看到能关掉的地方。",
      "commercial": "no",
      "rights": "《夸克智能服务协议》单独写了 AI PPT：只能用在非商业的学习和交流，点名不许拿去销售、做广告、做营销。",
      "policySourceIds": [
        "src-quark-ai-terms",
        "src-quark-terms"
      ],
      "setup": "装好夸克浏览器，登录后打开夸克 PPT。",
      "exportFormats": [
        "PPTX",
        "PDF",
        "长图"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "能上传 Word、PDF 和图片生成，也能把现成的 PPT 交给它美化，还能存自己的模板。",
          "sourceIds": [
            "src-quark-ppt"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "data-brief",
        "study-tutorial"
      ]
    },
    {
      "id": "liveppt",
      "slug": "liveppt",
      "name": "美图 LivePPT",
      "summary": "美图设计室里做 PPT 的那一块，偏视觉，带动画效果。",
      "url": "https://www.designkit.cn/ppt/",
      "category": "办公助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "browser",
        "mobile"
      ],
      "pricing": "会员连续包月 30 元，包季 68 元，包年 218 元，看的是应用商店。这个会员管不管下载 PPT 没写清楚，网页上只说生成大纲不要钱。",
      "pricingSourceId": "src-liveppt-store",
      "pricingCheckedAt": "2026-12-28",
      "privacy": "隐私政策里没提会不会拿你的内容训练 AI。先用公开或去掉真名的材料。",
      "commercial": "unclear",
      "rights": "协议只管到海报：用它的模板和素材做的，仅限个人学习、交流这类非商业用途。AI 生成的 PPT 能不能商用，没有单独写。",
      "policySourceIds": [
        "src-liveppt-terms",
        "src-liveppt-privacy"
      ],
      "setup": "打开网页，登录后用。",
      "exportFormats": [
        "还没核对"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "一句话、粘贴文字、导入 Word、PDF、XMind 都能生成，页数和大纲可以自己改。",
          "sourceIds": [
            "src-liveppt-home"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "data-brief",
        "interview-proposal"
      ]
    },
    {
      "id": "islide",
      "slug": "islide",
      "name": "iSlide",
      "summary": "装在 PowerPoint 和 WPS 里的插件，不用换地方，就在手上那份里找模板、排版、让 AI 写。",
      "url": "https://www.islide.cc/",
      "category": "办公助手",
      "languages": [
        "zh-CN"
      ],
      "region": "中国大陆产品",
      "access": [
        "desktop",
        "browser"
      ],
      "pricing": "有一部分模板登录就能下，不收钱。AI 功能先送几次，用完要开会员。会员多少钱，我们没找到公开的标价。",
      "pricingSourceId": "src-islide-ai-terms",
      "pricingCheckedAt": "2026-12-28",
      "privacy": "你输入的内容会传给第三方的大模型，境内境外都有，协议说对方可能拿去训练。机密材料别往里放。",
      "commercial": "unclear",
      "rights": "模板写得清楚：不收钱的能商用，但要写明出处；会员模板能以个人名义商用，公司要用得买企业会员。AI 写的内容归谁，协议没写。",
      "policySourceIds": [
        "src-islide-rights",
        "src-islide-ai-terms"
      ],
      "setup": "在官网下载插件，装好后打开 PowerPoint 或 WPS。",
      "exportFormats": [
        "PPTX，就在 PowerPoint 或 WPS 里"
      ],
      "modelRelation": "unknown",
      "claims": [
        {
          "text": "会员期内下载过的模板，过期以后还能接着用，不用写出处。",
          "sourceIds": [
            "src-islide-rights"
          ],
          "verification": "vendor_claim",
          "note": "官方说明，本站还没有单独测过。"
        }
      ],
      "taskIds": [
        "data-brief",
        "interview-proposal"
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
      "summary": "朋友圈、小红书、邮件各一份，附一张“还缺什么信息”的清单",
      "fit": "手上有产品资料，每次上新都要改三遍文案的人",
      "notFit": "要写功效、医疗、金融类文案的人，这些得先过合规",
      "prerequisites": [
        "一张产品事实表，没定的也写上“未定”",
        "每个渠道的字数上限",
        "三五个你绝不想看到的词"
      ],
      "productIds": [
        "chatgpt",
        "claude",
        "canva"
      ],
      "input": "产品事实表、禁用词、字数",
      "output": "三份文案和缺漏清单",
      "why": "三份文案共用一张事实表，改一处就能三处一起改；先列禁用词，比事后一句句删省事。",
      "steps": [
        {
          "id": "channel-copy-step-1",
          "title": "把事实写成一行一条",
          "actor": "你自己做",
          "productId": null,
          "input": "产品事实表、禁用词、字数",
          "action": "名称、规格、材质、价格各占一行。价格没定就写“未定”，别留空。",
          "output": "一张带编号的事实表",
          "check": "找个同事看一眼：有没有只有你知道、没写上去的事？",
          "recovery": "写不满 5 条，说明资料不够，先去要资料，别让 AI 凑。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "channel-copy-step-2",
          "title": "一次要齐三份",
          "actor": "AI 出稿，你来看",
          "productId": "chatgpt",
          "input": "一张带编号的事实表",
          "action": "把提示词发给任意一个 AI 助手。三份放在一次对话里写，口径才不会跑。",
          "output": "三份带渠道标记的草稿",
          "check": "三份都在吗？每份末尾有没有标用了哪几条事实？",
          "recovery": "它只写了一份，就回一句“继续，按同样格式写小红书和邮件”。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "channel-copy-step-3",
          "title": "贴回来，用红笔查一遍",
          "actor": "你自己做",
          "productId": null,
          "input": "三份带渠道标记的草稿",
          "action": "重点看冒出来的数字和形容词。价格、限时、认证，最容易是编的。",
          "output": "圈出问题的草稿",
          "check": "每个圈都处理了：删掉、改对，或者补上真实依据。",
          "recovery": "同一处改两次还错，就别让它改了，自己写那一句。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "channel-copy-step-4",
          "title": "读出声，改成你的口气",
          "actor": "你自己做",
          "productId": null,
          "input": "圈出问题的草稿",
          "action": "念一遍，拗口的地方直接改。AI 爱用的“集合”“赶紧冲”，不像你就删。",
          "output": "三份能直接发的文案",
          "check": "发给一个熟人：像不像你写的？",
          "recovery": "整篇都不像你，就贴两条你以前发过的，让它照着那个语气重写。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "你帮我写产品文案。只能用我给的事实，一条都不许自己加。\n\n要发的渠道和字数上限：\n{{渠道和字数}}\n\n不能出现的词：{{禁用词}}\n\n产品事实（每条前面有编号）：\n{{产品事实}}\n\n请这样输出：\n1. 每个渠道一份，用【渠道名】开头，写完在末尾用括号标出用了哪几条事实，例如（F01 F03）。\n2. 价格、优惠、认证、功效，事实里没有就不要写。\n3. 最后单独写【还缺的信息】，列出写“未定”或没提供的内容。",
      "sample": {
        "input": "【发到哪、最多几个字】\n朋友圈 60\n小红书 160\n邮件 120\n\n【不能出现的词】\n防火、终身使用、买一送一\n\n【产品事实】\nF01 桌面理线夹，3 个装\nF02 硅胶材质，黑色\nF03 背面带胶，贴在桌沿用\nF04 适合直径 6 毫米以内的线\nF05 价格未定",
        "output": "【朋友圈】\n充电线总往桌底掉？黑色硅胶理线夹，3 个装，贴在桌沿，线就待在手边。（F01 F02 F03）\n\n【小红书】\n桌上的线，终于有地方待了。黑色硅胶的小夹子，背面带胶，贴在桌沿用。直径 6 毫米以内的线都能放，充电线、耳机线各占一个。一盒 3 个。（F01 F02 F03 F04）\n\n【邮件】\n主题：把桌上的线收好\n您好，这款桌面理线夹为黑色硅胶材质，3 个装，背面带胶，贴在桌沿使用，适合直径 6 毫米以内的线材。价格确定后再通知您。（F01 F02 F03 F04 F05）\n\n【还缺的信息】\n价格待确认（F05）",
        "label": "原创演示样例，人名和数据都是虚构的"
      },
      "checks": [
        "三份文案里的规格完全一致",
        "没有出现任何没定下来的价格和优惠",
        "每个渠道都没超字数"
      ],
      "stuck": [
        {
          "problem": "它写了“限时 19.9 元”，可价格根本没定",
          "solution": "在事实表里明确写“价格未定”。留空的格子，它会当成可以发挥。"
        },
        {
          "problem": "三份读起来一模一样",
          "solution": "给每个渠道加一句读者是谁：朋友圈是熟人，小红书是陌生人，邮件是老客户。"
        }
      ],
      "alternatives": [
        {
          "productId": "claude",
          "difference": "长一点的邮件可以换它写，提示词不用改。"
        },
        {
          "productId": "canva",
          "difference": "文案定稿后拿它排图。别在里面临时改字，容易和定稿对不上。"
        }
      ],
      "sourceIds": [
        "src-openai-files",
        "src-claude-files",
        "src-canva"
      ],
      "claims": [
        {
          "text": "步骤和提示词由编辑整理，还没有拿具体产品跑过完整对照。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "用时是估计，不是计时结果。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-12-13",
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
      "summary": "一页纸的结论，每句话都能点回原文",
      "fit": "要给老板或客户交调研结论，怕被追问“这数哪来的”的人",
      "notFit": "资料还没找齐的人。这一步只整理，不替你搜",
      "prerequisites": [
        "3 到 10 份你读过的资料",
        "每份的链接和日期",
        "一个具体的问题"
      ],
      "productIds": [
        "notebooklm",
        "claude",
        "gemini"
      ],
      "input": "公开资料的摘录和链接",
      "output": "一页简报和说法出处表",
      "why": "先让它列“每句话的证据”，再写结论。顺序反过来，它会先编一个漂亮结论再找理由。",
      "steps": [
        {
          "id": "cited-brief-step-1",
          "title": "给每份资料编号",
          "actor": "你自己做",
          "productId": null,
          "input": "公开资料的摘录和链接",
          "action": "一份一行，写上日期、链接，再摘两三句关键的话。没读完的注明“没读完”。",
          "output": "带编号的资料摘录",
          "check": "随便挑一条，能不能在一分钟内翻回原文？",
          "recovery": "链接打不开就截图存档，写清打开的日期。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "cited-brief-step-2",
          "title": "先要证据，再要结论",
          "actor": "AI 出稿，你来看",
          "productId": "notebooklm",
          "input": "带编号的资料摘录",
          "action": "把提示词发给它。它会先给一张“说法和出处”的对照，再写简报。",
          "output": "一张对照表和一页草稿",
          "check": "有没有哪条结论，只靠一份资料撑着？",
          "recovery": "它跳过对照表直接写结论，就回“先给我对照表，简报下一步再写”。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "cited-brief-step-3",
          "title": "贴回来查编号和数字",
          "actor": "你自己做",
          "productId": null,
          "input": "一张对照表和一页草稿",
          "action": "红笔会圈出编的编号、对不上的数、改过的引号。",
          "output": "标好问题的草稿",
          "check": "每个编号都点开看一眼：原文真的是这个意思吗？",
          "recovery": "编号对、意思反，是最隐蔽的错。这种句子自己重写。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "cited-brief-step-4",
          "title": "把“不知道”写上去",
          "actor": "你自己做",
          "productId": null,
          "input": "标好问题的草稿",
          "action": "结论下面留一栏，写清样本多小、哪些说法没来源。",
          "output": "能经得起追问的一页纸",
          "check": "老板问“你确定吗”，你能答上来哪几句？",
          "recovery": "答不上来的句子，从结论挪到“还没弄清”。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "只用我给的资料回答问题，不要用你自己知道的内容。\n\n问题：{{要回答的问题}}\n\n资料（每条前面有编号）：\n{{资料摘录}}\n\n分两步输出：\n第一步，列对照表，三列：说法、出处编号、这份资料可不可靠（写清理由，例如没有作者、样本太小）。\n第二步，写一页简报：一句话结论、依据、不同的说法、还没弄清的。每条依据后面标编号，例如（S01）。\n\n没有作者或日期的资料，不能用来支撑结论。引号里的话必须一字不差。算出来的数写出算式。",
      "sample": {
        "input": "【这份简报要回答什么】\n要不要把客服记录的整理工作交给 AI 先试一轮？\n\n【资料摘录】\nS01 内部试点记录（2026-10-12）：抽了 20 份公开样例，人工复核后 17 份可用，3 份漏了关键信息。\nS02 工具帮助页（2026-09-30）https://example.com/help/export ：支持导出为表格，单次最多 50 份。\nS03 同事访谈（2026-10-15）：“省的是打字时间，核对一点没少。”\nS04 论坛帖子，未注明作者：整体效率提升 50%。",
        "output": "一句话：可以再小范围试一轮，现在还不能说效率提高了多少。\n\n依据\n- 试点抽了 20 份公开样例，17 份可用，3 份漏了关键信息（S01）。\n- 工具可以导出为表格，单次最多 50 份（S02）。\n- 同事的说法是“省的是打字时间，核对一点没少。”（S03）\n\n没采用的说法\n- “整体效率提升 50%”没有作者，也没有算法（S04）。\n\n还没弄清的\n- 漏掉信息的那 3 份有什么共同点，待确认（S01）。\n- 没有记录人工做同样的事要多久，待确认。",
        "label": "原创演示样例，人名和数据都是虚构的"
      },
      "checks": [
        "每条依据都带编号，点回去意思一致",
        "没有作者的资料没进结论",
        "样本有多小，写在看得见的地方"
      ],
      "stuck": [
        {
          "problem": "编号都对，可点回去原文说的是另一回事",
          "solution": "让它把支撑那句话的原句抄在旁边，你只对照这两句。"
        },
        {
          "problem": "资料太多，它只看了前几份",
          "solution": "一次最多放 10 条，分批出对照表，最后再合并写简报。"
        }
      ],
      "alternatives": [
        {
          "productId": "claude",
          "difference": "资料不多时直接粘贴就行，不用先建资料库。"
        },
        {
          "productId": "gemini",
          "difference": "资料本来就在 Google 文档里，用它少一步复制。"
        }
      ],
      "sourceIds": [
        "src-notebooklm",
        "src-claude-files",
        "src-gemini-files"
      ],
      "claims": [
        {
          "text": "步骤和提示词由编辑整理，还没有拿具体产品跑过完整对照。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "用时是估计，不是计时结果。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-12-13",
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
      "title": "客户访谈，整理成一页提案",
      "summary": "客户要什么、这次做什么、还要问什么，一页写清",
      "fit": "聊完客户要马上回一份方案的顾问、运营、接单的人",
      "notFit": "要出正式报价和合同的时候，这一页只是草稿",
      "prerequisites": [
        "一份去掉姓名和公司名的访谈文字",
        "这次最想确认的三个问题",
        "能让客户直接批注的文档"
      ],
      "productIds": [
        "claude",
        "kimi",
        "feishu"
      ],
      "input": "去掉姓名的访谈文字",
      "output": "带原话出处的一页提案",
      "why": "提案最伤信任的是写了客户没答应的事。给每段话编号，每条需求都能指回他说的那一句。",
      "steps": [
        {
          "id": "interview-proposal-step-1",
          "title": "去掉名字，给每段编号",
          "actor": "你自己做",
          "productId": null,
          "input": "去掉姓名的访谈文字",
          "action": "姓名、公司、电话换成“客户”“我”。一段一行，贴进材料框，编号可以一键补上。",
          "output": "带编号的访谈文字",
          "check": "原话一个字没改，口头禅也留着。",
          "recovery": "录音转写错得离谱，先把关键的几句自己听写一遍。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "interview-proposal-step-2",
          "title": "让它只挑客户说过的",
          "actor": "AI 出稿，你来看",
          "productId": "claude",
          "input": "带编号的访谈文字",
          "action": "把提示词发给它，先出需求清单，再出提案。",
          "output": "需求清单和提案草稿",
          "check": "有没有哪条写着需求，却指不出是哪一句？",
          "recovery": "它开始替客户想需求了，就回“只留能标出 L 编号的”。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "interview-proposal-step-3",
          "title": "贴回来，盯三样东西",
          "actor": "你自己做",
          "productId": null,
          "input": "需求清单和提案草稿",
          "action": "钱、时间、谁拍板。这三样客户往往没说死，AI 却爱写死。",
          "output": "圈好问题的提案",
          "check": "“可以考虑”“看完再说”，有没有被写成“已确认”？",
          "recovery": "写反意思的整条删掉，按原话自己写。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "interview-proposal-step-4",
          "title": "留三个问题给客户",
          "actor": "你自己做",
          "productId": null,
          "input": "圈好问题的提案",
          "action": "提案最后一栏写待确认。发出去时请客户直接在上面改。",
          "output": "一页可以发的提案",
          "check": "客户三分钟能看完吗？",
          "recovery": "超过一页就先砍背景介绍，客户比你清楚自己的背景。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "下面是一段客户访谈，每段前面有编号。请整理成一页提案草稿。\n\n{{访谈记录}}\n\n先列需求清单：客户要什么、对应编号、是他明确说的还是你推断的。\n再写提案，固定四块：\n目标：他想解决什么\n范围：这次做什么、明确不做什么\n第一份小样：先交什么给他看\n待确认：还没说定的，列成问题\n\n每条后面标编号，例如（L02）。预算、日期、验收人，客户没说死就写“待确认”。不要写报价，不要替客户答应任何事。引号里只放原话。",
      "sample": {
        "input": "【访谈记录】\nL01 客户：售后记录有三种格式，同一个问题记了三遍都看不出来。\nL02 客户：你先整理一页给我看看，钱的事看完再说。\nL03 我：那先拿 10 条去掉姓名的记录试？\nL04 客户：可以，先别接我们系统。\nL05 客户：最好下周能看到。\nL06 我：验收谁来看？\nL07 客户：这个我回去问问。",
        "output": "需求清单\n- 看出售后记录里的重复问题，现在有三种格式，明确说的（L01）\n- 先看一页整理好的样子，再谈钱，明确说的（L02）\n\n目标：让同一个售后问题能被一眼认出来（L01）。\n\n范围\n- 这次做：整理 10 条去掉姓名的记录（L03 L04）\n- 这次不做：不接客户的系统（L04）\n\n第一份小样：一页整理结果，客户希望“最好下周能看到”（L02 L05）。\n\n待确认\n- 预算：看完小样再谈（L02）\n- 具体哪天交（L05）\n- 谁来验收，客户回去问（L06 L07）",
        "label": "原创演示样例，人名和数据都是虚构的"
      },
      "checks": [
        "每条需求都能指回客户说的某一句",
        "没有出现客户没答应的价格、日期和范围",
        "待确认的问题不超过五个"
      ],
      "stuck": [
        {
          "problem": "客户说“先别接系统”，它写成“第二阶段接系统”",
          "solution": "提示词里要求写出“明确不做什么”，把这条单独列出来。"
        },
        {
          "problem": "写得像标书，客户懒得看",
          "solution": "让它用客户自己的说法重写。他说“记了三遍”，就别写“数据冗余”。"
        }
      ],
      "alternatives": [
        {
          "productId": "kimi",
          "difference": "访谈文字很长时可以用它先挑出相关段落。"
        },
        {
          "productId": "feishu",
          "difference": "用来让客户批注和留修改记录，不负责写。"
        }
      ],
      "sourceIds": [
        "src-claude-files",
        "src-kimi",
        "src-feishu"
      ],
      "claims": [
        {
          "text": "步骤和提示词由编辑整理，还没有拿具体产品跑过完整对照。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "用时是估计，不是计时结果。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-12-13",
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
      "title": "商品上架资料，一次备齐",
      "summary": "标题、卖点、规格表，加每张图该配什么字",
      "fit": "一个人管好几个链接，规格散在聊天记录里的店主和运营",
      "notFit": "食品、药品、儿童用品，资质文字要按法规来",
      "prerequisites": [
        "商品规格，没有的写“未提供”",
        "自己拍的、有权用的图",
        "平台的标题字数限制"
      ],
      "productIds": [
        "chatgpt",
        "canva",
        "adobe-express"
      ],
      "input": "商品规格、自己拍的图",
      "output": "标题、卖点、规格表和配图说明",
      "why": "规格写错要赔钱。先锁住事实表，标题和卖点再怎么改，也改不动规格。",
      "steps": [
        {
          "id": "product-listing-step-1",
          "title": "规格一行一条，缺的也写上",
          "actor": "你自己做",
          "productId": null,
          "input": "商品规格、自己拍的图",
          "action": "电池、认证、价格这几项最关键。没有就写“未提供”，别空着。",
          "output": "带编号的商品事实表",
          "check": "对着实物量一遍尺寸，别抄上一款的。",
          "recovery": "供应商两份资料不一样，先问清楚再往下做。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "product-listing-step-2",
          "title": "文字和图一起要",
          "actor": "AI 出稿，你来看",
          "productId": "chatgpt",
          "input": "带编号的商品事实表",
          "action": "把提示词发给它，标题、卖点、规格表、每张图配什么字，一次出齐。",
          "output": "上架文字和配图说明",
          "check": "规格表里每一格，都能指回事实表吗？",
          "recovery": "标题堆满了词，就说“删到只剩买家会搜的词”。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "product-listing-step-3",
          "title": "贴回来查规格",
          "actor": "你自己做",
          "productId": null,
          "input": "上架文字和配图说明",
          "action": "重点看规格表。5V/1A 写成 5V/2A，肉眼很难发现，红笔会圈出来。",
          "output": "查过的上架文字",
          "check": "电池、认证、保修，有没有凭空冒出来？",
          "recovery": "冒出来的一律删，不要改成“约”“最高”。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "product-listing-step-4",
          "title": "做图时别动商品本身",
          "actor": "你自己做",
          "productId": null,
          "input": "查过的上架文字",
          "action": "把定稿的字放进模板。可以裁切、换背景，不能改颜色、接口和比例。",
          "output": "一组可以上传的图",
          "check": "图上的字，和定稿逐字对一遍。",
          "recovery": "图片工具把商品改形了，就退回原图只做排版。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "帮我整理一份商品上架资料。只能用下面的事实，没有的写“待补充”，不要猜。\n\n平台要求：\n{{平台要求}}\n\n不能出现的词：{{禁用词}}\n\n商品事实和图片（每条前面有编号）：\n{{商品事实}}\n\n请输出四块，每块用【】开头：\n【标题】按字数上限写，只放买家会搜的词\n【卖点】三句以内，每句说一个看得见的好处\n【规格】做成表格，三列：项目、内容、出处编号\n【配图】每张图配一句话，说明放哪张、写什么字，不改动商品外观\n\n最后列出【待补充】：所有写着“未提供”的项目。",
      "sample": {
        "input": "【平台要求】\n标题 30\n卖点 120\n\n【不能出现的词】\n护眼、防水、终身保修\n\n【商品资料和图片说明】\nF01 折叠桌灯，白色，ABS 外壳\nF02 展开高 28 厘米\nF03 输入 5V/1A，USB-C 接口\nF04 三档亮度，触摸开关\nF05 电池、认证、价格：未提供\nF06 图 1 为展开全貌，图 2 为折叠状态，图 3 为接口特写",
        "output": "【标题】\n白色折叠桌灯 USB-C 供电 三档亮度 触摸开关（F01 F03 F04）\n\n【卖点】\n展开高 28 厘米，折起来好收。手指一碰切换三档亮度。USB-C 接口，用手边的线就能供电。（F02 F03 F04）\n\n【规格】\n| 项目 | 内容 | 出处 |\n| --- | --- | --- |\n| 颜色和外壳 | 白色，ABS | F01 |\n| 展开高度 | 28 厘米 | F02 |\n| 输入 | 5V/1A，USB-C | F03 |\n| 亮度 | 三档，触摸开关 | F04 |\n| 电池、认证、价格 | 待补充 | F05 |\n\n【配图】\n图 1 展开全貌，配高度；图 2 折叠状态；图 3 接口特写，配输入规格。（F06）\n\n【待补充】\n电池、认证、价格（F05）",
        "label": "原创演示样例，人名和数据都是虚构的"
      },
      "checks": [
        "规格表逐格对过实物或供应商资料",
        "没提供的电池、认证、价格都写着待补充",
        "图上的字和定稿一致"
      ],
      "stuck": [
        {
          "problem": "规格表里多了一行“3C 认证”",
          "solution": "事实表里明写“认证：未提供”。它看到行业里常见的项目会顺手补上。"
        },
        {
          "problem": "标题塞满关键词，读不通",
          "solution": "让它先写一句人话，再从里面挑词组成标题。"
        }
      ],
      "alternatives": [
        {
          "productId": "canva",
          "difference": "字定稿以后用它排图，中文模板多。"
        },
        {
          "productId": "adobe-express",
          "difference": "已经在用 Adobe 的素材库，就不用换。"
        }
      ],
      "sourceIds": [
        "src-openai-files",
        "src-canva",
        "src-adobe"
      ],
      "claims": [
        {
          "text": "步骤和提示词由编辑整理，还没有拿具体产品跑过完整对照。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "用时是估计，不是计时结果。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-12-13",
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
      "title": "十几个商品，对成一张表",
      "summary": "单位统一、缺口标红、打架的数据单列出来",
      "fit": "选品、比价、做采购表，资料来自好几家供应商的人",
      "notFit": "上千个 SKU 的批量处理，那该用数据库",
      "prerequisites": [
        "商品资料，一条一行",
        "要比的项目和统一单位",
        "原样保留的商品编号"
      ],
      "productIds": [
        "gemini",
        "libreoffice",
        "feishu"
      ],
      "input": "多家商品资料",
      "output": "统一单位的规格对照表",
      "why": "换算能让机器算，选哪个数得你来定。所以冲突单列，不让它自己挑。",
      "steps": [
        {
          "id": "product-compare-step-1",
          "title": "先定好比什么、用什么单位",
          "actor": "你自己做",
          "productId": null,
          "input": "多家商品资料",
          "action": "比如重量一律用 g，长度一律用 mm。克和毫升不能互换，别放在一列。",
          "output": "一行表头",
          "check": "每一列都能回答“这个数怎么量的”。",
          "recovery": "列太多就只留会影响决定的五项。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "product-compare-step-2",
          "title": "让它填表，每格带出处",
          "actor": "AI 出稿，你来看",
          "productId": "gemini",
          "input": "一行表头",
          "action": "把提示词发给它。有两个数的，要求写成“800 / 850 待确认”。",
          "output": "带出处的对照表",
          "check": "空格子里写的是“待补充”，不是 0，也不是“约”。",
          "recovery": "表格乱了，就让它改用 CSV 再输出一次。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "product-compare-step-3",
          "title": "贴回来，看换算",
          "actor": "你自己做",
          "productId": null,
          "input": "带出处的对照表",
          "action": "红笔会把换算过的数列出算式。只要核对乘的是 10 还是 1000。",
          "output": "核过单位的表",
          "check": "挑三个数，用计算器按一遍。",
          "recovery": "一列都错，多半是单位写反，改提示词重来，别一格格改。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "product-compare-step-4",
          "title": "导入表格，先设成文本",
          "actor": "AI 出稿，你来看",
          "productId": "libreoffice",
          "input": "核过单位的表",
          "action": "编号列先设成文本格式再粘贴，否则 001 会变成 1。",
          "output": "可以继续用的表",
          "check": "导入前后行数一样吗？SKU001 和 SKU01 还是两行吗？",
          "recovery": "0 已经丢了，就撤销，重新导入时选“文本”。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "把下面的商品资料整理成一张对照表。\n\n要比的项目和统一单位：{{比较项目}}\n\n商品资料（每条前面有编号）：\n{{商品资料}}\n\n要求：\n1. 商品编号一个字符都不能改，SKU001 和 SKU01 是两件不同的商品。\n2. 需要换算单位的，直接写换算后的数字。\n3. 资料没给的写“待补充”，不要填 0，也不要估。\n4. 同一件商品有两个不同的数，两个都写上，标“待确认”，不要取平均，也不要替我选。\n5. 最后一列写出处编号。\n\n表格后面用一句话列出所有待补充和待确认的地方。",
      "sample": {
        "input": "【要比哪几项、统一成什么单位】\n重量（g）、长度（mm）、材质\n\n【商品资料】\nS01 SKU001：重 0.5kg，长 20cm，ABS\nS02 SKU002：重 750g，长度未提供，铝合金\nS03 SKU003：重 800g，长 25cm，ABS\nS04 SKU003 的另一份资料：重 850g\nS05 SKU01：重 120g，长 9cm，硅胶（和 SKU001 不是同一件）",
        "output": "| SKU | 重量（g） | 长度（mm） | 材质 | 出处 |\n| --- | --- | --- | --- | --- |\n| SKU001 | 500 | 200 | ABS | S01 |\n| SKU002 | 750 | 待补充 | 铝合金 | S02 |\n| SKU003 | 800 / 850 待确认 | 250 | ABS | S03 S04 |\n| SKU01 | 120 | 90 | 硅胶 | S05 |\n\n待补充：SKU002 的长度（S02）。\n待确认：SKU003 的重量，两份资料不一致（S03 S04）。",
        "label": "原创演示样例，人名和数据都是虚构的"
      },
      "checks": [
        "商品编号和原资料一模一样",
        "缺的写待补充，没有一个 0 是凑的",
        "打架的数据两个都留着"
      ],
      "stuck": [
        {
          "problem": "同一个 SKU 有 800 和 850，它填了 825",
          "solution": "提示词里写死“不要取平均，两个都写上”。"
        },
        {
          "problem": "粘进 Excel，001 变成了 1",
          "solution": "先把那一列设成“文本”，再粘贴。"
        }
      ],
      "alternatives": [
        {
          "productId": "libreoffice",
          "difference": "不想上传资料，就在本机用公式换算，慢一点但不外传。"
        },
        {
          "productId": "feishu",
          "difference": "要几个人一起补缺口时用它，每格可以留评论。"
        }
      ],
      "sourceIds": [
        "src-gemini-files",
        "src-libreoffice",
        "src-feishu"
      ],
      "claims": [
        {
          "text": "步骤和提示词由编辑整理，还没有拿具体产品跑过完整对照。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "用时是估计，不是计时结果。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-12-13",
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
      "title": "一页材料，变成讲解和练习",
      "summary": "一段讲解、三道题、每道题附“为什么”",
      "fit": "带新人、做内训、自己啃新东西的人",
      "notFit": "用来给学生打分或决定去留，它会出错",
      "prerequisites": [
        "一段不超过一页的材料",
        "读的人现在会什么",
        "自己先把题算过一遍的耐心"
      ],
      "productIds": [
        "claude",
        "notebooklm",
        "kimi"
      ],
      "input": "一页以内的学习材料",
      "output": "讲解、练习和带过程的答案",
      "why": "题目只考材料讲过的，新手才分得清是自己没懂，还是题超纲。",
      "steps": [
        {
          "id": "study-kit-step-1",
          "title": "挑一小段，只讲一件事",
          "actor": "你自己做",
          "productId": null,
          "input": "一页以内的学习材料",
          "action": "一页材料最多讲两个概念。多了就拆成两份。",
          "output": "带编号的短材料",
          "check": "用一句话说出这份材料教什么。",
          "recovery": "说不出来，说明还是太杂，再砍一半。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "study-kit-step-2",
          "title": "讲解、题、答案一起要",
          "actor": "AI 出稿，你来看",
          "productId": "claude",
          "input": "带编号的短材料",
          "action": "把提示词发给它，答案必须写出怎么算的。",
          "output": "讲解加三道题",
          "check": "每道题，材料里都找得到依据吗？",
          "recovery": "题太简单，就说“换成新例子，别用材料里的原题”。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "study-kit-step-3",
          "title": "自己先做一遍题",
          "actor": "你自己做",
          "productId": null,
          "input": "讲解加三道题",
          "action": "别看答案，自己算。机器能查数字来历，查不出答案对不对。",
          "output": "核过答案的练习",
          "check": "三道题你都算对了，而且和它的答案一样。",
          "recovery": "和它的答案不一样，先信你自己，再翻材料。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "study-kit-step-4",
          "title": "找一个真新手试",
          "actor": "你自己做",
          "productId": null,
          "input": "核过答案的练习",
          "action": "让他边做边说。卡住的地方，就是讲解要改的地方。",
          "output": "改过一轮的材料",
          "check": "他不问你，也能做完吗？",
          "recovery": "三个人卡在同一处，那一段重写。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "把下面的材料做成一份小练习。\n\n读的人：{{读者}}\n\n材料（每条前面有编号）：\n{{学习材料}}\n\n输出三块：\n讲解：150 字以内，打一个生活里的比方，标出用到的编号，例如（P01）。\n练习：3 道题，只考材料讲过的内容，由易到难。\n答案：每道题写出怎么一步步得到，再补一句“如果你答成别的，多半是因为……”。\n\n材料没讲的概念一个都不要出现。发现材料自己前后矛盾，先告诉我，不要悄悄改。",
      "sample": {
        "input": "【讲给谁听】\n第一次接触统计的新同事，不用公式，看完要能自己判断用哪个\n\n【学习材料】\nP01 平均数：把所有数加起来，再除以个数。\nP02 中位数：从小到大排好，取最中间那个。\nP03 一组数：2, 3, 3, 4, 28\nP04 有特别大或特别小的数时，平均数会被拉偏，中位数不太会。",
        "output": "讲解：平均数像把大家的钱凑在一起再平分，中位数像按个子排队后站在正中间的那个人。2, 3, 3, 4, 28 这组数，加起来除以个数，平均数是 8；排好队，中间是 3。有一个特别大的数时，平均数会被拉高，中位数不太会。（P01 P02 P03 P04）\n\n练习\n1. 2, 3, 3, 4, 28 的中位数是多少？\n2. 如果最大的数变得更大，中位数会变吗？\n3. 想知道“大多数人大概是多少”，这组数该看哪个？\n\n答案\n1. 是 3。已经从小到大排好，中间那个就是。答成 8，多半是算成了平均数。（P02 P03）\n2. 不变，还是 3。中间的位置没动。（P02 P04）\n3. 看中位数。28 把平均数拉到了 8，可大多数数都在 4 以内。（P03 P04）",
        "label": "原创演示样例，人名和数据都是虚构的"
      },
      "checks": [
        "三道题你都亲手算过",
        "没有出现材料没讲过的概念",
        "每个答案都写了过程"
      ],
      "stuck": [
        {
          "problem": "答案写 4，其实应该是 3",
          "solution": "要求它把排序、相加的过程写出来，错在哪一步一眼就能看到。"
        },
        {
          "problem": "冒出“标准差”这种没教过的词",
          "solution": "在读者那一栏写清“不要出现材料以外的术语”。"
        }
      ],
      "alternatives": [
        {
          "productId": "notebooklm",
          "difference": "材料是好几份文件时，用它更好指回原文。"
        },
        {
          "productId": "kimi",
          "difference": "讲解读着别扭，换它重写一遍再挑。"
        }
      ],
      "sourceIds": [
        "src-claude-files",
        "src-notebooklm",
        "src-kimi"
      ],
      "claims": [
        {
          "text": "步骤和提示词由编辑整理，还没有拿具体产品跑过完整对照。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "用时是估计，不是计时结果。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-12-13",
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
      "title": "老手的说明，改成新手能照做的教程",
      "summary": "一步一个动作，每步都写清“做对了会看到什么”",
      "fit": "总被问同一件事、想写一份文档一劳永逸的人",
      "notFit": "涉及安全、用电、医疗的操作，要由专业的人写",
      "prerequisites": [
        "老手随手写的步骤，越糙越好",
        "照着做的人有什么、没有什么",
        "一个没做过这件事的人"
      ],
      "productIds": [
        "claude",
        "kimi",
        "chatgpt"
      ],
      "input": "老手写的操作步骤",
      "output": "新手能照做的步骤和补救",
      "why": "老手会跳过自己觉得理所当然的步骤。让 AI 先找缺口再写，比直接润色有用。",
      "steps": [
        {
          "id": "study-tutorial-step-1",
          "title": "把老手的话原样记下来",
          "actor": "你自己做",
          "productId": null,
          "input": "老手写的操作步骤",
          "action": "边做边记，别修饰。特别记下他说“这个你懂的”的地方。",
          "output": "带编号的原始步骤",
          "check": "每一条都是一个动作，不是一个目标。",
          "recovery": "老手没空，就录屏，自己看着写。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "study-tutorial-step-2",
          "title": "让它先挑毛病，再写教程",
          "actor": "AI 出稿，你来看",
          "productId": "claude",
          "input": "带编号的原始步骤",
          "action": "把提示词发给它。它先列缺了什么，再写成教程。",
          "output": "缺口清单和教程草稿",
          "check": "缺口清单里的问题，你都去问清楚了吗？",
          "recovery": "它一个缺口都没找到，就追问“第一次做的人会卡在哪三步”。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "study-tutorial-step-3",
          "title": "贴回来，查多出来的步骤",
          "actor": "你自己做",
          "productId": null,
          "input": "缺口清单和教程草稿",
          "action": "登录、安装、管理员权限，是最常见的凭空添加。",
          "output": "只剩真实步骤的教程",
          "check": "每一步都能指回原始说明。",
          "recovery": "多出来的步骤确实需要，就自己写进原始说明再重来。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "study-tutorial-step-4",
          "title": "让新手照着做，你闭嘴",
          "actor": "你自己做",
          "productId": null,
          "input": "只剩真实步骤的教程",
          "action": "坐在旁边看，不提示。他停下来的地方记一笔。",
          "output": "改过的教程",
          "check": "他从头做到尾，一句没问。",
          "recovery": "卡在同一处两次，给那一步配一张截图。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "下面是一份老手写的操作说明，请改成新手能照着做的教程。\n\n照着做的人：{{读者和条件}}\n\n原始说明（每条前面有编号）：\n{{原始说明}}\n\n先列“缺口”：哪些地方新手会看不懂、缺了什么信息。\n再写教程，每一步固定三行：\n做什么：一个动作\n做对了会看到：一个能看见的结果\n如果不对：怎么退回来\n\n每一步标出处编号，例如（P01）。读者没有的权限和网络，不能写进步骤。原说明没有的步骤不要自己加，放进“缺口”里问我。",
      "sample": {
        "input": "【谁来照着做、手边有什么】\n新来的实习生，公司电脑没有管理员权限，全程不联网\n\n【原始操作说明】\nP01 先复制一份文件夹，原件别动\nP02 资料按 01 到 03 重新命名\nP03 索引表里填编号、文件名、相对路径\nP04 逐个点开检查\nP05 链接打不开，多半是填了绝对路径，改成相对路径",
        "output": "缺口\n- 第 2 步“重新命名”没说文件原来叫什么，待确认（P02）\n\n教程\n1. 做什么：复制一份文件夹，原件不动。（P01）\n   做对了会看到：旁边多出一个副本。\n   如果不对：删掉副本重新复制，原件没受影响。\n2. 做什么：在副本里，把资料命名为 01 到 03。（P02）\n   做对了会看到：文件按顺序排好。\n   如果不对：从原件再复制一份。\n3. 做什么：在索引表里填编号、文件名、相对路径。（P03）\n   做对了会看到：三行都填满。\n   如果不对：先只填一行，试通了再填后面的。\n4. 做什么：逐个点开检查。（P04）\n   做对了会看到：每个链接都打开对应的文件。\n   如果不对：看看是不是填了绝对路径，改成相对路径。（P05）",
        "label": "原创演示样例，人名和数据都是虚构的"
      },
      "checks": [
        "没做过的人独立走完了一遍",
        "每一步都写了“做对了会看到什么”",
        "没有要求对方没有的权限"
      ],
      "stuck": [
        {
          "problem": "教程里多了“以管理员身份运行”",
          "solution": "在读者那一栏写明没有管理员权限，再让它重写这一步。"
        },
        {
          "problem": "步骤都对，新手还是做不出来",
          "solution": "缺的往往是“做完长什么样”。每步补一张截图或一句描述。"
        }
      ],
      "alternatives": [
        {
          "productId": "kimi",
          "difference": "原始说明是中文口语时，可以拿它对比一版。"
        },
        {
          "productId": "chatgpt",
          "difference": "步骤里有截图要一起读时，直接把图贴给它。"
        }
      ],
      "sourceIds": [
        "src-claude-files",
        "src-kimi",
        "src-openai-files"
      ],
      "claims": [
        {
          "text": "步骤和提示词由编辑整理，还没有拿具体产品跑过完整对照。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "用时是估计，不是计时结果。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-12-13",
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
      "title": "收藏夹吃灰？整理成材料包",
      "summary": "按用途分好的一页索引，没读的单独列出来",
      "fit": "收藏了几百条、真要用时一条都找不到的人",
      "notFit": "想让 AI 替你读完所有文章的人，它会编",
      "prerequisites": [
        "这包材料要用来做什么",
        "10 到 20 条链接",
        "每条写一句你读到了什么，没读就写没读"
      ],
      "productIds": [
        "karakeep",
        "claude",
        "notion"
      ],
      "input": "链接和你读到的内容",
      "output": "按用途分好的材料索引",
      "why": "先有用途再挑材料，大半收藏会自己出局。没读过的单独放，免得它编摘要。",
      "steps": [
        {
          "id": "bookmark-kit-step-1",
          "title": "先写清楚要用来干什么",
          "actor": "你自己做",
          "productId": null,
          "input": "链接和你读到的内容",
          "action": "不是“学习资料”，而是“下周要定交接模板”。",
          "output": "一句话用途",
          "check": "换个人看这句话，也知道该留哪条。",
          "recovery": "写不出来，说明现在不需要整理，先放着。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "bookmark-kit-step-2",
          "title": "挑 20 条，每条写一句",
          "actor": "AI 出稿，你来看",
          "productId": "karakeep",
          "input": "一句话用途",
          "action": "链接后面写你读到了什么。没读就写“没读”，别假装读过。",
          "output": "带编号的链接清单",
          "check": "写着“没读”的有几条？超过一半就先去读三条。",
          "recovery": "链接失效的标“打不开”，别删，可能换了地址。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "bookmark-kit-step-3",
          "title": "让它按用途分组",
          "actor": "AI 出稿，你来看",
          "productId": "claude",
          "input": "带编号的链接清单",
          "action": "把提示词发给它，分成能直接用、观点相反、没读、不相关四组。",
          "output": "分好组的索引",
          "check": "“没读”那组里，有没有冒出内容摘要？",
          "recovery": "冒出来的摘要整条删，那是它猜的。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "bookmark-kit-step-4",
          "title": "贴回来查链接",
          "actor": "你自己做",
          "productId": null,
          "input": "分好组的索引",
          "action": "红笔会圈出你没给过的网址。编出来的链接点开往往是 404。",
          "output": "能放心用的材料包",
          "check": "随机点开三条，都能打开。",
          "recovery": "想要更多资料，自己去搜，别让它推荐链接。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "帮我把收藏整理成一份能用的材料索引。\n\n我要拿来做：{{用途}}\n\n收藏清单（每条前面有编号）：\n{{收藏清单}}\n\n分成四组：\n能直接用的：和用途有关，写清能用在哪\n说法相反的：观点冲突的放在一起，各自适合什么情况\n还没读的：只写标题和链接，不要写摘要\n这次用不上的：一句话说明为什么\n\n每条标编号，例如（S01），链接原样保留。不要推荐清单以外的任何链接和文章。",
      "sample": {
        "input": "【这包材料拿来干什么】\n下周要定一份会议交接模板，想看别人怎么写\n\n【收藏的链接和摘录】\nS01 https://example.com/handover ：交接记录写清下一步、谁来做、依据在哪。\nS02 https://example.com/minutes ：标题《高效会议 10 条》，正文没读。\nS03 https://example.com/coffee ：手冲咖啡测评。\nS04 https://example.com/weekly ：建议每周汇总一次，不用每天写。\nS05 https://example.com/daily ：小团队更适合每天记三行。",
        "output": "能直接用的\n- S01 https://example.com/handover ：交接记录写清下一步、谁来做、依据在哪。可以直接当模板的三栏。\n\n说法相反的\n- S04 https://example.com/weekly ：建议每周汇总一次，适合变化慢的项目。\n- S05 https://example.com/daily ：小团队更适合每天记三行。\n\n还没读的\n- S02 https://example.com/minutes ：标题《高效会议 10 条》，正文没读。\n\n这次用不上的\n- S03 https://example.com/coffee ：手冲咖啡测评，和会议交接无关。",
        "label": "原创演示样例，人名和数据都是虚构的"
      },
      "checks": [
        "每个链接都点得开，而且是你给的",
        "没读的条目没有摘要",
        "相反的观点都留着"
      ],
      "stuck": [
        {
          "problem": "只有标题的文章，它写出了三条要点",
          "solution": "清单里明写“正文没读”，并要求这一组只列标题。"
        },
        {
          "problem": "分出来的组太细，等于没分",
          "solution": "只留四组。再细的，等真用的时候再说。"
        }
      ],
      "alternatives": [
        {
          "productId": "claude",
          "difference": "清单直接粘给它就行，不用先装收藏工具。"
        },
        {
          "productId": "notion",
          "difference": "材料要长期更新时，放进数据库更好找。"
        }
      ],
      "sourceIds": [
        "src-karakeep",
        "src-claude-files",
        "src-notion-export"
      ],
      "claims": [
        {
          "text": "步骤和提示词由编辑整理，还没有拿具体产品跑过完整对照。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "用时是估计，不是计时结果。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-12-13",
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
      "title": "会议记录，变成能追的待办",
      "summary": "谁、做什么、什么时候，加一栏“会上没说清的”",
      "fit": "开完会要发纪要、催进度的人",
      "notFit": "涉及人事、法务的会，记录先别给外部 AI",
      "prerequisites": [
        "去掉真名的会议文字",
        "会议日期，用来看懂“下周三”",
        "发纪要的群或表格"
      ],
      "productIds": [
        "chatgpt",
        "feishu",
        "claude"
      ],
      "input": "去掉真名的会议记录",
      "output": "待办表和没定的事",
      "why": "纪要最怕写错负责人。给每条发言编号，谁都能自己核对那一句是不是他说的。",
      "steps": [
        {
          "id": "meeting-actions-step-1",
          "title": "去掉真名，一段一行",
          "actor": "你自己做",
          "productId": null,
          "input": "去掉真名的会议记录",
          "action": "用代号换掉真名。第一行写上会议日期，它才知道“周三”是哪天。",
          "output": "带编号的会议记录",
          "check": "随便挑一句，能看出是谁说的吗？",
          "recovery": "分不清谁说的，就写“某人”，别猜。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "meeting-actions-step-2",
          "title": "让它分开“定了”和“没定”",
          "actor": "AI 出稿，你来看",
          "productId": "chatgpt",
          "input": "带编号的会议记录",
          "action": "把提示词发给它。重点是那一栏“还没定的事”。",
          "output": "待办表和未定清单",
          "check": "只是提议的事，有没有混进待办？",
          "recovery": "它把讨论都写成了待办，就说“只留有人明确答应的”。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "meeting-actions-step-3",
          "title": "贴回来，看人名和日期",
          "actor": "你自己做",
          "productId": null,
          "input": "待办表和未定清单",
          "action": "红笔会圈出会上没出现过的人，和原文没说过的日期。",
          "output": "核对过的待办表",
          "check": "每个负责人，真的开口答应了吗？",
          "recovery": "原话是“得有人核一下”，负责人就写待确认。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "meeting-actions-step-4",
          "title": "发出去，让本人确认",
          "actor": "AI 出稿，你来看",
          "productId": "feishu",
          "input": "核对过的待办表",
          "action": "发到群里，请每个人回一句。没回的单独问。",
          "output": "大家都认的待办",
          "check": "未定的事，有人接着跟吗？",
          "recovery": "有人说“我没答应”，指给他看编号那一句，再改。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "把下面的会议记录整理成待办。每段前面有编号。\n\n{{会议记录}}\n\n先输出一张表，列：要做的事、负责人、截止时间、卡在哪、出处。\n只有本人明确答应的事才能进表。没人认领的，负责人写“待确认”。时间照抄原话，例如“周三”，不要自己换成日期。\n\n表格后面写“还没定的事”：只是提议、还在讨论、要等别人的，一条一行，标编号。\n\n每一条都要有编号，例如（L02）。后面的话推翻了前面的，以后面的为准，两段编号都写上。",
      "sample": {
        "input": "【会议记录】\nL01 会议日期：2026 年 11 月 2 日，周一\nL02 小林：官网文案我周三给初稿。\nL03 阿木：报价得有人核一遍，客户那边催了。\nL04 小林：对，得核。\nL05 阿木：合同要等财务批了才能发，现在还没批。\nL06 小林：要不月底上线？\nL07 阿木：还没测完，今天先不定。",
        "output": "| 要做的事 | 负责人 | 截止时间 | 卡在哪 | 出处 |\n| --- | --- | --- | --- | --- |\n| 官网文案初稿 | 小林 | 周三 | 无 | L02 |\n| 核对报价 | 待确认 | 待确认 | 没人认领，客户在催 | L03 L04 |\n| 发合同 | 阿木 | 待确认 | 等财务批准 | L05 |\n\n还没定的事\n- 月底上线只是提议，还没测完，今天不定（L06 L07）\n- 谁来核报价（L03）",
        "label": "原创演示样例，人名和数据都是虚构的"
      },
      "checks": [
        "每个负责人都在会上开过口",
        "提议没有混进待办",
        "已经发给本人确认"
      ],
      "stuck": [
        {
          "problem": "会上说“得有人核报价”，它派给了王强",
          "solution": "明确写“没人认领就写待确认”，比说“不要编”管用。"
        },
        {
          "problem": "“周三”被换成了错的日期",
          "solution": "要求照抄原话，日期由你自己换算。"
        }
      ],
      "alternatives": [
        {
          "productId": "claude",
          "difference": "会开了两小时，文字很长时可以换它。"
        },
        {
          "productId": "feishu",
          "difference": "会议本来就在飞书里开，先用它自带的文字记录。"
        }
      ],
      "sourceIds": [
        "src-openai-files",
        "src-feishu",
        "src-claude-files"
      ],
      "claims": [
        {
          "text": "步骤和提示词由编辑整理，还没有拿具体产品跑过完整对照。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "用时是估计，不是计时结果。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-12-13",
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
      "title": "表格去重，合计还要对得上",
      "summary": "一份干净的表，加一张“删了什么”的对账单",
      "fit": "从后台导出表格、每周都要手动去重的人",
      "notFit": "几十万行的表，直接用脚本或数据库",
      "prerequisites": [
        "另存为 CSV 的表格，原件留底",
        "一句话说清什么算重复",
        "一个你已知正确的合计"
      ],
      "productIds": [
        "libreoffice",
        "chatgpt",
        "python-csv"
      ],
      "input": "CSV 表格和去重规则",
      "output": "干净的表格和对账单",
      "why": "删行容易，难的是证明没删错。所以先定规则，最后用行数和合计对账。",
      "steps": [
        {
          "id": "csv-clean-step-1",
          "title": "另存一份，原件别动",
          "actor": "AI 出稿，你来看",
          "productId": "libreoffice",
          "input": "CSV 表格和去重规则",
          "action": "从 Excel 选“另存为 CSV”。编号列先设成文本，免得 001 变成 1。",
          "output": "一份 CSV 副本",
          "check": "用记事本打开看一眼：编号前面的 0 还在吗？",
          "recovery": "0 已经没了，回 Excel 把那列设成文本再导一次。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "csv-clean-step-2",
          "title": "说清楚什么算重复",
          "actor": "你自己做",
          "productId": null,
          "input": "一份 CSV 副本",
          "action": "整行一样才算，还是编号一样就算？差别很大，写明白。",
          "output": "一条去重规则",
          "check": "拿两行有点像的试试：按这条规则该不该删？",
          "recovery": "拿不准就只删整行一样的，其余标出来。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "csv-clean-step-3",
          "title": "让它清洗，单独给出 CSV",
          "actor": "AI 出稿，你来看",
          "productId": "chatgpt",
          "input": "一条去重规则",
          "action": "数据不敏感就用 AI。敏感的用本站的 Python 配方，在自己电脑上跑。",
          "output": "清洗后的 CSV",
          "check": "它有没有说清删了哪几行？",
          "recovery": "它只给结论不给表，就说“把完整 CSV 放进代码块”。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "csv-clean-step-4",
          "title": "贴回来对账",
          "actor": "你自己做",
          "productId": null,
          "input": "清洗后的 CSV",
          "action": "行数、空白格、每个币种的合计，红笔会列成一张表。",
          "output": "对得上的干净表格",
          "check": "三项都打勾，才能替换旧表。",
          "recovery": "对不上就用原件重来，别在错的结果上接着改。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "帮我清洗一份 CSV。\n\n规则：{{去重规则}}\n\n原始数据：\n{{CSV}}\n\n要求：\n1. 只删符合规则的重复行，其他任何格子都不要改，包括小数位和编号前面的 0。\n2. 空白保留空白，不要填 0，也不要删掉这一行。\n3. 清洗后的完整表格单独放进一个代码块，表头和原来一样。\n4. 代码块后面列出：删了哪几行、为什么；每个币种分开合计，不要跨币种相加。",
      "sample": {
        "input": "【去重规则】\n整行完全相同才算重复；空白保留，不填 0；编号按文本处理\n\n【原始表格（CSV）】\n编号,金额,币种\n001,10.50,CNY\n001,10.50,CNY\n002,20.00,CNY\n003,,CNY\n004,15.00,EUR\n005,-5.00,CNY",
        "output": "删掉 1 行重复，保留 5 行：\n\n```csv\n编号,金额,币种\n001,10.50,CNY\n002,20.00,CNY\n003,,CNY\n004,15.00,EUR\n005,-5.00,CNY\n```\n\n删除记录：001 这一行出现了两次，完全相同，留一条。\n人民币合计 25.50，欧元合计 15.00，分开算。003 的金额为空，已保留。",
        "label": "原创演示样例，人名和数据都是虚构的"
      },
      "checks": [
        "编号前面的 0 都还在",
        "不同币种没有加在一起",
        "原始文件还留着"
      ],
      "stuck": [
        {
          "problem": "001 变成了 1，后面全对不上",
          "solution": "CSV 里是对的，是 Excel 打开时改的。用“数据 → 从文本导入”，把编号列选成文本。"
        },
        {
          "problem": "金额为空的那行被删了",
          "solution": "规则里写明“空白保留，不算重复，也不算无效”。"
        }
      ],
      "alternatives": [
        {
          "productId": "python-csv",
          "difference": "数据不能外传时用它，在自己电脑上跑，不经过任何 AI。"
        },
        {
          "productId": "libreoffice",
          "difference": "不会写代码又不想上传，用它的筛选去重。"
        }
      ],
      "sourceIds": [
        "src-libreoffice",
        "src-openai-files",
        "src-python-csv"
      ],
      "claims": [
        {
          "text": "步骤和提示词由编辑整理，还没有拿具体产品跑过完整对照。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "用时是估计，不是计时结果。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-12-13",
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
      "title": "一张表，讲成一页结论",
      "summary": "先说发生了什么，再说还不能下什么结论",
      "fit": "每周要给老板讲数据、总被问“所以呢”的人",
      "notFit": "要做预测或归因分析，这里只讲清已经发生的事",
      "prerequisites": [
        "核对过的数字，时间段一致",
        "老板真正想知道的那个问题",
        "一张放得下两根柱子的图"
      ],
      "productIds": [
        "chatgpt",
        "napkin",
        "claude"
      ],
      "input": "核对过的两期数据",
      "output": "一页结论和一张图",
      "why": "让它先答问题，再摆数字，最后写“不能说明什么”。少了最后一块，最容易被追问倒。",
      "steps": [
        {
          "id": "data-brief-step-1",
          "title": "先把数字核对一遍",
          "actor": "你自己做",
          "productId": null,
          "input": "核对过的两期数据",
          "action": "两期天数一样吗？渠道一样吗？不一样就不能直接比。",
          "output": "带编号的数据",
          "check": "每个数都知道是从哪张表来的。",
          "recovery": "天数不同，先换算成每天，再比。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "data-brief-step-2",
          "title": "问它“所以呢”，不问“分析一下”",
          "actor": "AI 出稿，你来看",
          "productId": "chatgpt",
          "input": "带编号的数据",
          "action": "把老板的问题原样写进去，再发提示词。",
          "output": "一页草稿",
          "check": "第一句话有没有直接回答问题？",
          "recovery": "开头还在铺垫，就说“第一句只许写结论”。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "data-brief-step-3",
          "title": "贴回来，看算出来的数",
          "actor": "你自己做",
          "productId": null,
          "input": "一页草稿",
          "action": "红笔会列出每个百分比的算式，也会圈出“导致”“证明”。",
          "output": "核过数的草稿",
          "check": "坏消息写了吗？它很喜欢只挑好的说。",
          "recovery": "因果的说法改成“可能”，并写清下周看什么数来验证。",
          "sourceIds": [],
          "verification": "unverified"
        },
        {
          "id": "data-brief-step-4",
          "title": "配一张图就够",
          "actor": "AI 出稿，你来看",
          "productId": "napkin",
          "input": "核过数的草稿",
          "action": "两期对比用柱子，纵轴从 0 开始。图的标题写结论，不写“数据对比图”。",
          "output": "一页能讲的材料",
          "check": "捂住文字只看图，能看懂吗？",
          "recovery": "图太花，就删到只剩两根柱子和数字。",
          "sourceIds": [],
          "verification": "unverified"
        }
      ],
      "prompt": "根据下面核对过的数据，写一页给老板看的说明。\n\n老板的问题：{{老板的问题}}\n\n数据（每条前面有编号）：\n{{核对过的数据}}\n\n按这个顺序写：\n一句话回答：直接回答问题，好消息坏消息都要说\n发生了什么：三条以内，每条标编号，例如（D01）；算出来的百分比写出算式\n可能的原因：每条都写“可能”，并写清看什么数能验证\n还不能下的结论：这些数据说明不了什么\n下一步：一件具体的事\n\n不要改动任何数字，不要预测，不要把先后发生说成因果。",
      "sample": {
        "input": "【老板想知道什么】\n这两周咨询多了，生意是不是变好了？\n\n【核对过的数据】\nD01 上期：7 天，咨询 100，成交 20\nD02 本期：7 天，咨询 120，成交 18\nD03 本期第 3 天改过一次广告图\nD04 两期统计口径相同，渠道相同",
        "output": "一句话回答：问的人多了，买的人少了，还不能说生意变好。\n\n发生了什么\n- 咨询从 100 到 120，多了 20%：(120−100)÷100（D01 D02）\n- 成交从 20 到 18，少了 2 单（D01 D02）\n- 转化率从 20% 掉到 15%：20÷100，18÷120（D01 D02）\n\n可能的原因\n- 第 3 天换过广告图，可能带来了一批只是问问的人；看换图前后每天的咨询和成交来验证（D03）\n\n还不能下的结论\n- 现在只有两期数据，不能说明换图有没有用（D02 D03）\n\n下一步：把 18 个成交和没成交的咨询各抽几条看看，他们问的是不是同一类问题（D02）",
        "label": "原创演示样例，人名和数据都是虚构的"
      },
      "checks": [
        "第一句话就回答了老板的问题",
        "每个百分比你都按过计算器",
        "坏消息没有被藏起来"
      ],
      "stuck": [
        {
          "problem": "它只说咨询涨了 20%，没提成交掉了",
          "solution": "问题里加一句“成交和转化率也要说”。"
        },
        {
          "problem": "“换图导致咨询上涨”",
          "solution": "两件事只是前后脚。改成“可能”，再写怎么验证。"
        }
      ],
      "alternatives": [
        {
          "productId": "claude",
          "difference": "写说明文字可以换它，图另做。"
        },
        {
          "productId": "napkin",
          "difference": "把写好的结论变成示意图，不负责算数。"
        }
      ],
      "sourceIds": [
        "src-openai-files",
        "src-napkin",
        "src-claude-files"
      ],
      "claims": [
        {
          "text": "步骤和提示词由编辑整理，还没有拿具体产品跑过完整对照。",
          "sourceIds": [],
          "verification": "unverified",
          "note": "用时是估计，不是计时结果。"
        }
      ],
      "testedAt": null,
      "updatedAt": "2026-12-13",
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
    },
    {
      "id": "src-price-chatgpt",
      "name": "ChatGPT 套餐页",
      "type": "official",
      "tier": 0,
      "url": "https://chatgpt.com/zh-Hans-CN/pricing/",
      "language": "zh-CN",
      "region": "价格随访问地区和税费变化",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "只记录套餐要点和链接，不转载原文。",
      "licenseStatus": "reference_only",
      "trustBasis": "官网套餐页，由编辑打开页面核对。",
      "refreshPolicy": "超过 90 天重新核对。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "chatgpt.com"
      ]
    },
    {
      "id": "src-price-claude",
      "name": "Claude 套餐页",
      "type": "official",
      "tier": 0,
      "url": "https://claude.com/pricing",
      "language": "en",
      "region": "价格随访问地区和税费变化",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "只记录套餐要点和链接，不转载原文。",
      "licenseStatus": "reference_only",
      "trustBasis": "官网套餐页，由编辑打开页面核对。",
      "refreshPolicy": "超过 90 天重新核对。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "claude.com"
      ]
    },
    {
      "id": "src-price-feishu",
      "name": "飞书版本对比",
      "type": "official",
      "tier": 0,
      "url": "https://www.feishu.cn/service",
      "language": "zh-CN",
      "region": "价格随访问地区和税费变化",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "只记录套餐要点和链接，不转载原文。",
      "licenseStatus": "reference_only",
      "trustBasis": "官网套餐页，由编辑打开页面核对。",
      "refreshPolicy": "超过 90 天重新核对。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "www.feishu.cn"
      ]
    },
    {
      "id": "src-price-notion",
      "name": "Notion 套餐页",
      "type": "official",
      "tier": 0,
      "url": "https://www.notion.com/pricing",
      "language": "en",
      "region": "价格随访问地区和税费变化",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "只记录套餐要点和链接，不转载原文。",
      "licenseStatus": "reference_only",
      "trustBasis": "官网套餐页，由编辑打开页面核对。",
      "refreshPolicy": "超过 90 天重新核对。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "www.notion.com"
      ]
    },
    {
      "id": "src-price-canva",
      "name": "Canva 可画套餐页",
      "type": "official",
      "tier": 0,
      "url": "https://www.canva.com/zh_cn/pricing/",
      "language": "zh-CN",
      "region": "价格随访问地区和税费变化",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "只记录套餐要点和链接，不转载原文。",
      "licenseStatus": "reference_only",
      "trustBasis": "官网套餐页，由编辑打开页面核对。",
      "refreshPolicy": "超过 90 天重新核对。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "www.canva.com"
      ]
    },
    {
      "id": "src-price-adobe-express",
      "name": "Adobe Express 套餐页",
      "type": "official",
      "tier": 0,
      "url": "https://www.adobe.com/express/pricing",
      "language": "en",
      "region": "价格随访问地区和税费变化",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "只记录套餐要点和链接，不转载原文。",
      "licenseStatus": "reference_only",
      "trustBasis": "官网套餐页，由编辑打开页面核对。",
      "refreshPolicy": "超过 90 天重新核对。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "www.adobe.com"
      ]
    },
    {
      "id": "src-price-karakeep",
      "name": "Karakeep 套餐页",
      "type": "official",
      "tier": 0,
      "url": "https://karakeep.com/pricing/",
      "language": "en",
      "region": "价格随访问地区和税费变化",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "只记录套餐要点和链接，不转载原文。",
      "licenseStatus": "reference_only",
      "trustBasis": "官网套餐页，由编辑打开页面核对。",
      "refreshPolicy": "超过 90 天重新核对。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "karakeep.com"
      ]
    },
    {
      "id": "src-price-napkin",
      "name": "Napkin 套餐页",
      "type": "official",
      "tier": 0,
      "url": "https://www.napkin.ai/pricing/",
      "language": "en",
      "region": "价格随访问地区和税费变化",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "只记录套餐要点和链接，不转载原文。",
      "licenseStatus": "reference_only",
      "trustBasis": "官网套餐页，由编辑打开页面核对。",
      "refreshPolicy": "超过 90 天重新核对。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "www.napkin.ai"
      ]
    },
    {
      "id": "src-notion-releases",
      "name": "Notion 更新日志",
      "type": "official",
      "tier": 0,
      "url": "https://www.notion.com/releases",
      "language": "en",
      "region": "官网公开页面",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "只记录要点和链接，不转载原文。",
      "licenseStatus": "reference_only",
      "trustBasis": "官网页面，由编辑打开核对。",
      "refreshPolicy": "超过 90 天重新核对。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "www.notion.com"
      ]
    },
    {
      "id": "src-kimi-price",
      "name": "Kimi 价格页",
      "type": "official",
      "tier": 0,
      "url": "https://www.kimi.com/membership/pricing",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "www.kimi.com"
      ]
    },
    {
      "id": "src-doubao-price",
      "name": "澎湃新闻：豆包专业版价格",
      "type": "vendor",
      "tier": 4,
      "url": "https://m.thepaper.cn/newsDetail_forward_33441793",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "媒体转述官方说法；以官网当前显示为准，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "m.thepaper.cn"
      ]
    },
    {
      "id": "src-deepseek",
      "name": "DeepSeek 更新日志",
      "type": "official",
      "tier": 0,
      "url": "https://api-docs.deepseek.com/zh-cn/updates/",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "api-docs.deepseek.com"
      ]
    },
    {
      "id": "src-qianwen",
      "name": "IT之家：千问深度研究升级",
      "type": "vendor",
      "tier": 4,
      "url": "https://www.ithome.com/0/936/397.htm",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "媒体转述官方说法；以官网当前显示为准，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "www.ithome.com"
      ]
    },
    {
      "id": "src-workbuddy",
      "name": "WorkBuddy 价格页",
      "type": "official",
      "tier": 0,
      "url": "https://www.workbuddy.cn/pricing/",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "www.workbuddy.cn"
      ]
    },
    {
      "id": "src-yuanbao",
      "name": "元宝下载中心",
      "type": "official",
      "tier": 0,
      "url": "https://yuanbao.tencent.com/download",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-13",
      "active": true,
      "allowHosts": [
        "yuanbao.tencent.com"
      ]
    },
    {
      "id": "src-kling-price",
      "name": "可灵会员页",
      "type": "official",
      "tier": 0,
      "url": "https://klingai.com/app/membership/membership-plan",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "klingai.com"
      ]
    },
    {
      "id": "src-kling-terms",
      "name": "可灵用户服务协议",
      "type": "official",
      "tier": 0,
      "url": "https://ppg.viviv.com/doodle/oarzodFE.html",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "ppg.viviv.com"
      ]
    },
    {
      "id": "src-kling-privacy",
      "name": "可灵隐私政策",
      "type": "official",
      "tier": 0,
      "url": "https://ppg.viviv.com/doodle/IzeNXAwZ.html",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "ppg.viviv.com"
      ]
    },
    {
      "id": "src-jimeng-price",
      "name": "即梦会员页",
      "type": "official",
      "tier": 0,
      "url": "https://jimeng.jianying.com/ai-tool/home",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "jimeng.jianying.com"
      ]
    },
    {
      "id": "src-jimeng-terms",
      "name": "即梦用户服务协议",
      "type": "official",
      "tier": 0,
      "url": "https://lf9-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/vco/17620dba-f821-4a18-85f9-b8b11f73304a.html",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "lf9-cdn-tos.draftstatic.com"
      ]
    },
    {
      "id": "src-hailuo-price",
      "name": "海螺会员页",
      "type": "official",
      "tier": 0,
      "url": "https://hailuoai.com/subscribe",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "hailuoai.com"
      ]
    },
    {
      "id": "src-hailuo-terms",
      "name": "海螺用户协议",
      "type": "official",
      "tier": 0,
      "url": "https://hailuoai.com/video/doc/zh/user-agreement.html",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "hailuoai.com"
      ]
    },
    {
      "id": "src-hailuo-privacy",
      "name": "海螺隐私政策",
      "type": "official",
      "tier": 0,
      "url": "https://hailuoai.com/video/doc/zh/privacy-policy.html",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "hailuoai.com"
      ]
    },
    {
      "id": "src-minimax-store",
      "name": "MiniMax 在苹果应用商店的标价",
      "type": "official",
      "tier": 1,
      "url": "https://apps.apple.com/cn/app/id6446482834",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "厂商在苹果应用商店自己填的标价；安卓和网页上可能不一样，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "apps.apple.com"
      ]
    },
    {
      "id": "src-zai-store",
      "name": "智谱清言在苹果应用商店的标价",
      "type": "official",
      "tier": 1,
      "url": "https://apps.apple.com/cn/app/id6450893458",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "厂商在苹果应用商店自己填的标价；安卓和网页上可能不一样，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "apps.apple.com"
      ]
    },
    {
      "id": "src-stepfun-store",
      "name": "阶跃 AI 在苹果应用商店的标价",
      "type": "official",
      "tier": 1,
      "url": "https://apps.apple.com/cn/app/id6502382318",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "厂商在苹果应用商店自己填的标价；安卓和网页上可能不一样，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "apps.apple.com"
      ]
    },
    {
      "id": "src-stepfun-terms",
      "name": "阶跃 AI 用户协议",
      "type": "official",
      "tier": 0,
      "url": "https://chat.stepfun.com/legal/terms",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "chat.stepfun.com"
      ]
    },
    {
      "id": "src-stepfun-privacy",
      "name": "阶跃 AI 隐私政策",
      "type": "official",
      "tier": 0,
      "url": "https://chat.stepfun.com/legal/privacy",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "chat.stepfun.com"
      ]
    },
    {
      "id": "src-baidu-store",
      "name": "文心在苹果应用商店的标价",
      "type": "official",
      "tier": 1,
      "url": "https://apps.apple.com/cn/app/id6446882473",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "厂商在苹果应用商店自己填的标价；安卓和网页上可能不一样，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "apps.apple.com"
      ]
    },
    {
      "id": "src-baidu-privacy",
      "name": "文心个人信息保护规则",
      "type": "official",
      "tier": 0,
      "url": "https://yiyanapp.baidu.com/app/protectionrule/ios",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "yiyanapp.baidu.com"
      ]
    },
    {
      "id": "src-wenku-price",
      "name": "百度文库开通会员的页面",
      "type": "official",
      "tier": 0,
      "url": "https://wenku.baidu.com/",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "wenku.baidu.com"
      ]
    },
    {
      "id": "src-wps-price",
      "name": "WPS 会员价格对比",
      "type": "official",
      "tier": 0,
      "url": "https://vip.wps.cn/privilege_page",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "vip.wps.cn"
      ]
    },
    {
      "id": "src-wps-home",
      "name": "WPS 会员官网",
      "type": "official",
      "tier": 0,
      "url": "https://vip.wps.cn/home",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "vip.wps.cn"
      ]
    },
    {
      "id": "src-gamma-store",
      "name": "Gamma 在苹果应用商店的标价",
      "type": "official",
      "tier": 1,
      "url": "https://apps.apple.com/us/app/id6768404578",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "厂商在苹果应用商店自己填的标价；安卓和网页上可能不一样，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "apps.apple.com"
      ]
    },
    {
      "id": "src-gamma-credits",
      "name": "Gamma 帮助中心：点数怎么算",
      "type": "official",
      "tier": 0,
      "url": "https://help.gamma.app/en/articles/7834324-how-do-credits-work-in-gamma",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "help.gamma.app"
      ]
    },
    {
      "id": "src-gamma-export",
      "name": "Gamma 帮助中心：怎么导出",
      "type": "official",
      "tier": 0,
      "url": "https://help.gamma.app/en/articles/8022861-what-s-the-easiest-way-to-export-my-gamma",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "help.gamma.app"
      ]
    },
    {
      "id": "src-midjourney-plans",
      "name": "Midjourney 套餐对比",
      "type": "official",
      "tier": 0,
      "url": "https://docs.midjourney.com/hc/en-us/articles/27870484040333-Comparing-Midjourney-Plans",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "docs.midjourney.com"
      ]
    },
    {
      "id": "src-midjourney-private",
      "name": "Midjourney 帮助中心：作品公开还是隐藏",
      "type": "official",
      "tier": 0,
      "url": "https://docs.midjourney.com/hc/en-us/articles/28014645615373-Keeping-Your-Creations-Private",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "docs.midjourney.com"
      ]
    },
    {
      "id": "src-midjourney-trial",
      "name": "Midjourney 帮助中心：免费试用",
      "type": "official",
      "tier": 0,
      "url": "https://docs.midjourney.com/hc/en-us/articles/27870399340173-Free-Trials",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "docs.midjourney.com"
      ]
    },
    {
      "id": "src-doubao-store",
      "name": "豆包在苹果应用商店的标价",
      "type": "official",
      "tier": 1,
      "url": "https://apps.apple.com/cn/app/id6459478672",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "厂商在苹果应用商店自己填的标价；安卓和网页上可能不一样，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "apps.apple.com"
      ]
    },
    {
      "id": "src-doubao-terms",
      "name": "豆包用户协议",
      "type": "official",
      "tier": 0,
      "url": "https://www.doubao.com/legal/terms",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.doubao.com"
      ]
    },
    {
      "id": "src-doubao-privacy",
      "name": "豆包隐私政策",
      "type": "official",
      "tier": 0,
      "url": "https://www.doubao.com/legal/privacy",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.doubao.com"
      ]
    },
    {
      "id": "src-qianwen-store",
      "name": "千问在苹果应用商店的标价",
      "type": "official",
      "tier": 1,
      "url": "https://apps.apple.com/cn/app/id6466733523",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "厂商在苹果应用商店自己填的标价；安卓和网页上可能不一样，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "apps.apple.com"
      ]
    },
    {
      "id": "src-qianwen-terms",
      "name": "千问用户服务协议",
      "type": "official",
      "tier": 0,
      "url": "https://terms.alicdn.com/legal-agreement/terms/c_end_product_protocol/20231011201348415/20231011201348415.html",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "terms.alicdn.com"
      ]
    },
    {
      "id": "src-qianwen-privacy",
      "name": "千问隐私政策",
      "type": "official",
      "tier": 0,
      "url": "https://terms.alicdn.com/legal-agreement/terms/privacy_policy_full/20231011201849846/20231011201849846.html",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "terms.alicdn.com"
      ]
    },
    {
      "id": "src-deepseek-store",
      "name": "DeepSeek 在苹果应用商店的介绍",
      "type": "official",
      "tier": 1,
      "url": "https://apps.apple.com/cn/app/id6737597349",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "厂商在苹果应用商店自己填的标价；安卓和网页上可能不一样，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "apps.apple.com"
      ]
    },
    {
      "id": "src-deepseek-terms",
      "name": "DeepSeek 用户协议",
      "type": "official",
      "tier": 0,
      "url": "https://cdn.deepseek.com/policies/zh-CN/deepseek-terms-of-use.html",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "cdn.deepseek.com"
      ]
    },
    {
      "id": "src-yuanbao-store",
      "name": "元宝在苹果应用商店的介绍",
      "type": "official",
      "tier": 1,
      "url": "https://apps.apple.com/cn/app/id6480446430",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "厂商在苹果应用商店自己填的标价；安卓和网页上可能不一样，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "apps.apple.com"
      ]
    },
    {
      "id": "src-google-plans",
      "name": "Google AI 套餐页",
      "type": "official",
      "tier": 0,
      "url": "https://one.google.com/about/google-ai-plans/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "one.google.com"
      ]
    },
    {
      "id": "src-notebook-plans",
      "name": "Gemini Notebook 帮助中心：各档套餐",
      "type": "official",
      "tier": 0,
      "url": "https://support.google.com/gemininotebook/answer/16213268",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "support.google.com"
      ]
    },
    {
      "id": "src-libreoffice-about",
      "name": "LibreOffice 官网介绍",
      "type": "official",
      "tier": 0,
      "url": "https://www.libreoffice.org/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.libreoffice.org"
      ]
    },
    {
      "id": "src-python-about",
      "name": "Python 官网介绍",
      "type": "official",
      "tier": 0,
      "url": "https://www.python.org/about/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.python.org"
      ]
    },
    {
      "id": "src-openai-terms",
      "name": "OpenAI 使用条款",
      "type": "official",
      "tier": 0,
      "url": "https://openai.com/policies/row-terms-of-use/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "openai.com"
      ]
    },
    {
      "id": "src-openai-data",
      "name": "OpenAI 帮助中心：数据怎么管",
      "type": "official",
      "tier": 0,
      "url": "https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "help.openai.com"
      ]
    },
    {
      "id": "src-openai-regions",
      "name": "OpenAI 帮助中心：支持哪些地区",
      "type": "official",
      "tier": 0,
      "url": "https://help.openai.com/en/articles/7947663-chatgpt-and-openai-api-supported-countries-and-territories",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "help.openai.com"
      ]
    },
    {
      "id": "src-claude-terms",
      "name": "Anthropic 个人用户条款",
      "type": "official",
      "tier": 0,
      "url": "https://www.anthropic.com/legal/consumer-terms",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.anthropic.com"
      ]
    },
    {
      "id": "src-claude-regions",
      "name": "Anthropic 支持地区政策",
      "type": "official",
      "tier": 0,
      "url": "https://www.anthropic.com/legal/supported-regions",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.anthropic.com"
      ]
    },
    {
      "id": "src-google-terms",
      "name": "谷歌服务条款",
      "type": "official",
      "tier": 0,
      "url": "https://policies.google.com/terms",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "policies.google.com"
      ]
    },
    {
      "id": "src-gemini-privacy",
      "name": "Gemini 隐私说明",
      "type": "official",
      "tier": 0,
      "url": "https://support.google.com/gemini/answer/13594961",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "support.google.com"
      ]
    },
    {
      "id": "src-gemini-regions",
      "name": "Gemini 网页版支持哪些地区",
      "type": "official",
      "tier": 0,
      "url": "https://support.google.com/gemini/answer/13575153",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "support.google.com"
      ]
    },
    {
      "id": "src-kimi-terms",
      "name": "Kimi 用户服务协议",
      "type": "official",
      "tier": 0,
      "url": "https://www.kimi.com/user/agreement/modelUse?version=v2",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.kimi.com"
      ]
    },
    {
      "id": "src-kimi-privacy",
      "name": "Kimi 隐私政策",
      "type": "official",
      "tier": 0,
      "url": "https://www.kimi.com/user/agreement/userPrivacy?version=v2",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.kimi.com"
      ]
    },
    {
      "id": "src-yuanbao-terms",
      "name": "元宝用户服务协议",
      "type": "official",
      "tier": 0,
      "url": "https://rule.tencent.com/rule/202403110001",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "rule.tencent.com"
      ]
    },
    {
      "id": "src-workbuddy-terms",
      "name": "WorkBuddy 许可及服务协议",
      "type": "official",
      "tier": 0,
      "url": "https://rule.tencent.com/rule/202603180001",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "rule.tencent.com"
      ]
    },
    {
      "id": "src-workbuddy-privacy",
      "name": "WorkBuddy 隐私保护指引",
      "type": "official",
      "tier": 0,
      "url": "https://privacy.qq.com/document/preview/771d9a58551449e9a7e7445ebfe04966",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "privacy.qq.com"
      ]
    },
    {
      "id": "src-baidu-terms",
      "name": "文心助手用户协议",
      "type": "official",
      "tier": 0,
      "url": "https://aisearch.cdn.bcebos.com/homepage/privacy/newest-term.html",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "aisearch.cdn.bcebos.com"
      ]
    },
    {
      "id": "src-wenku-terms",
      "name": "百度文库协议",
      "type": "official",
      "tier": 0,
      "url": "https://edu-wenku.bdimg.com/v1/pc/protocols/pc-user-2025-1756439825082.html",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "edu-wenku.bdimg.com"
      ]
    },
    {
      "id": "src-feishu-terms",
      "name": "飞书用户服务协议",
      "type": "official",
      "tier": 0,
      "url": "https://www.feishu.cn/terms",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.feishu.cn"
      ]
    },
    {
      "id": "src-feishu-privacy",
      "name": "飞书隐私政策",
      "type": "official",
      "tier": 0,
      "url": "https://www.feishu.cn/privacy",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.feishu.cn"
      ]
    },
    {
      "id": "src-notion-terms",
      "name": "Notion 个人使用条款",
      "type": "official",
      "tier": 0,
      "url": "https://notion.notion.site/Personal-Use-Terms-of-Service-00e4e5d0f2b9411cbee6493f15779500",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "notion.notion.site"
      ]
    },
    {
      "id": "src-notion-ai",
      "name": "Notion AI 数据与安全说明",
      "type": "official",
      "tier": 0,
      "url": "https://www.notion.com/help/notion-ai-security-practices",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.notion.com"
      ]
    },
    {
      "id": "src-canva-ai-terms",
      "name": "Canva AI 产品条款",
      "type": "official",
      "tier": 0,
      "url": "https://www.canva.com/policies/ai-product-terms/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.canva.com"
      ]
    },
    {
      "id": "src-adobe-firefly",
      "name": "Adobe Firefly 常见问题",
      "type": "official",
      "tier": 0,
      "url": "https://helpx.adobe.com/firefly/web/get-started/learn-the-basics/adobe-firefly-faq.html",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "helpx.adobe.com"
      ]
    },
    {
      "id": "src-karakeep-terms",
      "name": "Karakeep 云版条款",
      "type": "official",
      "tier": 0,
      "url": "https://karakeep.com/terms/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "karakeep.com"
      ]
    },
    {
      "id": "src-napkin-terms",
      "name": "Napkin 使用条款",
      "type": "official",
      "tier": 0,
      "url": "https://www.napkin.ai/terms-conditions/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.napkin.ai"
      ]
    },
    {
      "id": "src-libreoffice-faq",
      "name": "LibreOffice 常见问题",
      "type": "official",
      "tier": 0,
      "url": "https://www.libreoffice.org/faq/",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "www.libreoffice.org"
      ]
    },
    {
      "id": "src-gamma-training",
      "name": "Gamma 帮助中心：会不会拿内容训练 AI",
      "type": "official",
      "tier": 0,
      "url": "https://help.gamma.app/en/articles/12281928-does-gamma-use-my-content-to-train-its-ai-features",
      "language": "en",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-15",
      "active": true,
      "allowHosts": [
        "help.gamma.app"
      ]
    },
    {
      "id": "src-news-claude-56",
      "name": "Claude Opus 5.6 和 Sonnet 5.6 发布说明",
      "type": "official",
      "tier": 0,
      "url": "https://www.anthropic.com/news/claude-sonnet-5-6",
      "language": "en",
      "region": "功能随访问地区和套餐变化",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "只记录变化要点和链接，不转载原文。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方发布页，由编辑打开页面核对。",
      "refreshPolicy": "超过 90 天重新核对。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "www.anthropic.com"
      ]
    },
    {
      "id": "src-news-kimi-k32-flash",
      "name": "Kimi K3.2 Flash 发布说明",
      "type": "official",
      "tier": 0,
      "url": "https://www.kimi.com/en/blog/kimi-k3-2-flash",
      "language": "en",
      "region": "功能随访问地区和套餐变化",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "只记录变化要点和链接，不转载原文。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方发布页，由编辑打开页面核对。",
      "refreshPolicy": "超过 90 天重新核对。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "www.kimi.com"
      ]
    },
    {
      "id": "src-chatgpt-releases",
      "name": "ChatGPT 更新记录",
      "type": "official",
      "tier": 0,
      "url": "https://help.openai.com/en/articles/6825453-chatgpt-release-notes",
      "language": "en",
      "region": "功能随访问地区和套餐变化",
      "ingest": "manual",
      "cadence": "manual",
      "licenseNote": "只记录变化要点和链接，不转载原文。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方发布页，由编辑打开页面核对。",
      "refreshPolicy": "超过 90 天重新核对。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "help.openai.com"
      ]
    },
    {
      "id": "src-aippt-plans",
      "name": "AiPPT 会员权益对比",
      "type": "official",
      "tier": 0,
      "url": "https://www.aippt.cn/personal-center",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "www.aippt.cn"
      ]
    },
    {
      "id": "src-aippt-terms",
      "name": "AiPPT 增值服务协议",
      "type": "official",
      "tier": 0,
      "url": "https://www.aippt.cn/help/vip-agreement",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "www.aippt.cn"
      ]
    },
    {
      "id": "src-aippt-privacy",
      "name": "AiPPT 隐私政策",
      "type": "official",
      "tier": 0,
      "url": "https://www.aippt.cn/help/privacy-policy",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "www.aippt.cn"
      ]
    },
    {
      "id": "src-quark-ppt",
      "name": "夸克 PPT 使用手册",
      "type": "official",
      "tier": 0,
      "url": "https://www.quark.cn/documents/help/ai-ppt",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "www.quark.cn"
      ]
    },
    {
      "id": "src-quark-ai-terms",
      "name": "夸克智能服务协议",
      "type": "official",
      "tier": 0,
      "url": "https://terms.alicdn.com/legal-agreement/terms/c_platform_service_agreement/20240531115521894/20240531115521894.html",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "terms.alicdn.com"
      ]
    },
    {
      "id": "src-quark-terms",
      "name": "夸克 PC 端用户协议",
      "type": "official",
      "tier": 0,
      "url": "https://terms.alicdn.com/legal-agreement/terms/c_end_product_protocol/20230727183841535/20230727183841535.html",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "terms.alicdn.com"
      ]
    },
    {
      "id": "src-liveppt-home",
      "name": "美图 LivePPT 官网",
      "type": "official",
      "tier": 0,
      "url": "https://www.designkit.cn/ppt/",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "www.designkit.cn"
      ]
    },
    {
      "id": "src-liveppt-store",
      "name": "美图设计室在苹果应用商店的标价",
      "type": "official",
      "tier": 1,
      "url": "https://apps.apple.com/cn/app/id875654777",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "厂商在苹果应用商店自己填的标价；安卓和网页上可能不一样，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "apps.apple.com"
      ]
    },
    {
      "id": "src-liveppt-terms",
      "name": "美图设计室用户协议",
      "type": "official",
      "tier": 0,
      "url": "https://www.designkit.cn/agreement",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "www.designkit.cn"
      ]
    },
    {
      "id": "src-liveppt-privacy",
      "name": "美图设计室个人信息保护政策",
      "type": "official",
      "tier": 0,
      "url": "https://www.designkit.cn/legal-agreement",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "www.designkit.cn"
      ]
    },
    {
      "id": "src-islide-ai-terms",
      "name": "iSlide AI 服务协议",
      "type": "official",
      "tier": 0,
      "url": "https://www.islide.cc/legal/AI",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "www.islide.cc"
      ]
    },
    {
      "id": "src-islide-rights",
      "name": "iSlide 版权声明",
      "type": "official",
      "tier": 0,
      "url": "https://www.islide.cc/legal/copyright",
      "language": "zh-CN",
      "region": "全球公开资料；地区可用性未实测",
      "ingest": "manual",
      "cadence": "on_release",
      "licenseNote": "仅保存来源链接与编辑摘要；不转载全文。自动采集须另行核验许可、条款和频率。",
      "licenseStatus": "reference_only",
      "trustBasis": "官方公开页面；仅证明厂商公开说明，不证明本网站已跑通。",
      "refreshPolicy": "关键能力、套餐、价格或版本改变时进入复核队列。",
      "health": "public_reference_checked",
      "checkedAt": "2026-12-28",
      "active": true,
      "allowHosts": [
        "www.islide.cc"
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
          "label": "Gemini Notebook（原 NotebookLM） · 默认操作",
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
          "label": "Gemini Notebook（原 NotebookLM） · 默认操作",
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
      "id": "claude-free-sonnet-56",
      "slug": "claude-free-sonnet-56",
      "title": "Claude 免费版默认换成了 Sonnet 5.6",
      "summary": "不用付钱，打开就是新的。更强的 Opus 5.6 还是要会员。",
      "sourceId": "src-news-claude-56",
      "sourceUrl": "https://www.anthropic.com/news/claude-sonnet-5-6",
      "publishedAt": "2026-12-21",
      "updatedAt": "2026-12-28",
      "taskIds": [
        "cited-brief",
        "channel-copy"
      ],
      "productIds": [
        "claude"
      ],
      "changes": "12 月 21 日同时出了 Opus 5.6 和 Sonnet 5.6。官方说明写着，Sonnet 5.6 是免费版的新默认，Opus 5.6 给各档付费会员。假期里部分付费会员的用量临时翻倍，到 1 月 3 日为止。",
      "steps": [
        "新开一个对话，看一眼输入框旁边的型号是不是 Sonnet 5.6。",
        "拿你上周用旧款做过的一件事，原样再问一遍。",
        "两份答案并排看，好得不明显就不用改习惯。"
      ],
      "limitations": [
        "综合考试上，它比上一代高的那几分还在误差里。",
        "免费版每天能用多少，说明里没写。"
      ],
      "verification": "vendor_claim",
      "status": "published"
    },
    {
      "id": "kimi-k32-flash",
      "slug": "kimi-k32-flash",
      "title": "Kimi 上了 K3.2 Flash，网页和手机都能选",
      "summary": "做网页的盲测里，它已经排到国内第一，公布的接口价也比 K3 低得多。",
      "sourceId": "src-news-kimi-k32-flash",
      "sourceUrl": "https://www.kimi.com/en/blog/kimi-k3-2-flash",
      "publishedAt": "2026-12-22",
      "updatedAt": "2026-12-28",
      "taskIds": [
        "study-tutorial"
      ],
      "productIds": [
        "kimi"
      ],
      "changes": "12 月 22 日起，Kimi 的网页、手机应用、Kimi Work 和 Kimi Code 都能用。开发者要的接口还没开，官方先公布了价钱：读 100 万 token 0.30 美元，写 100 万 token 1.20 美元。",
      "steps": [
        "在 Kimi 里切到 K3.2 Flash，让它做一个能点的小网页。",
        "同一句话再给 K3 做一次，比比哪个少改几遍。"
      ],
      "limitations": [
        "免费用户能用多少次，说明里没写。",
        "几十套考试合起来的分还没出，现在只有盲测。"
      ],
      "verification": "vendor_claim",
      "status": "published"
    },
    {
      "id": "chatgpt-free-voice",
      "slug": "chatgpt-free-voice",
      "title": "ChatGPT 免费版的语音通话换了新的",
      "summary": "练口语、边走边问可以用免费的。开视频、共享屏幕还是要会员。",
      "sourceId": "src-chatgpt-releases",
      "sourceUrl": "https://help.openai.com/en/articles/6825453-chatgpt-release-notes",
      "publishedAt": "2026-12-18",
      "updatedAt": "2026-12-28",
      "taskIds": [
        "study-kit"
      ],
      "productIds": [
        "chatgpt"
      ],
      "changes": "12 月 18 日的更新记录写着，免费版和 Go 能用新的语音 Live 1.2，只限说话，还多了 15 种声音。视频和共享屏幕只给 Plus 和 Pro，要在手机应用里用。",
      "steps": [
        "打开语音，先说清你要练什么、每次说多久。",
        "让它每句都先纠正一处，再接着往下聊。"
      ],
      "limitations": [
        "官方的支持地区里没有中国大陆和香港。",
        "每天能聊多久，更新记录里没写。"
      ],
      "verification": "vendor_claim",
      "status": "published"
    },
    {
      "id": "deepseek-v41-flash-1214",
      "slug": "deepseek-v41-flash-1214",
      "title": "DeepSeek 换了新版，网页、手机、接口一起换",
      "summary": "你不用做什么，打开就是新的，接口价没动。",
      "sourceId": "src-deepseek",
      "sourceUrl": "https://api-docs.deepseek.com/zh-cn/updates/",
      "publishedAt": "2026-12-14",
      "updatedAt": "2026-12-28",
      "taskIds": [
        "channel-copy",
        "csv-clean"
      ],
      "productIds": [
        "deepseek"
      ],
      "changes": "12 月 14 日上线 DeepSeek-V4.1-Flash-1214，网页、手机应用和接口同时更新。接口的调用方法和价钱都没变。25 日接口的搜索又加了搜图片。",
      "steps": [
        "存着固定提示词的，挑最常用的一条重跑一遍，看格式有没有变。"
      ],
      "limitations": [
        "上了榜的两项里，做网页排国内第 4 到 5，办公任务排国内第 3 到 6，都不是最靠前的。"
      ],
      "verification": "vendor_claim",
      "status": "published"
    },
    {
      "id": "notion-notetaker",
      "slug": "notion-notetaker",
      "title": "Notion 能给线上会议做记录，不挑会议软件",
      "summary": "会后直接拿到摘要和待办，省掉自己录音转文字这一步。",
      "sourceId": "src-notion-releases",
      "sourceUrl": "https://www.notion.com/releases",
      "publishedAt": "2026-12-01",
      "updatedAt": "2026-12-13",
      "taskIds": [
        "meeting-actions"
      ],
      "productIds": [
        "notion"
      ],
      "changes": "会议记录功能可以转写通话，生成摘要和待办。官方说明写着各种会议软件都能用；Zoom 和 Google Meet 还能标出是谁说的。记录给谁看、留多久，由发起人决定。",
      "steps": [
        "挑一个内部小会试，先跟参会的人说一声要录。",
        "把它给的待办和会议文字一起贴进“会议记录，变成能追的待办”。",
        "用红笔查一遍：负责人和日期，是不是会上真说过的。"
      ],
      "limitations": [
        "套餐包不包含这个功能，以你账号里显示的为准。",
        "国内常用的会议软件能不能用，我们没有试过。"
      ],
      "verification": "vendor_claim",
      "status": "published"
    },
    {
      "id": "claude-free-files",
      "slug": "claude-free-files",
      "title": "Claude 免费版也能直接生成文件",
      "summary": "不用再从聊天框往文档里一段段复制。",
      "sourceId": "src-price-claude",
      "sourceUrl": "https://claude.com/pricing",
      "publishedAt": "2026-12-13",
      "updatedAt": "2026-12-13",
      "taskIds": [
        "cited-brief",
        "interview-proposal"
      ],
      "productIds": [
        "claude"
      ],
      "changes": "套餐页把联网搜索和创建文件都列在免费版里。免费版有用量限制，按 5 小时和每周两种方式计算。",
      "steps": [
        "用“公开资料，写成带出处的简报”的提示词跑一遍。",
        "最后加一句“把结果生成一份文档”。",
        "下载后打开看：标题、表格、编号有没有丢。"
      ],
      "limitations": [
        "来源页没有写上线日期，这里记的是我们查看的日期。",
        "文件生成了不等于内容对，出处还是要自己点开核对。"
      ],
      "verification": "vendor_claim",
      "status": "published"
    },
    {
      "id": "napkin-free-export",
      "slug": "napkin-free-export",
      "title": "Napkin 免费版能导出图片，要 PPT 得付费",
      "summary": "给结论配一张图，免费版够用；要在 PPT 里改，就不够了。",
      "sourceId": "src-price-napkin",
      "sourceUrl": "https://www.napkin.ai/pricing/",
      "publishedAt": "2026-12-13",
      "updatedAt": "2026-12-13",
      "taskIds": [
        "data-brief"
      ],
      "productIds": [
        "napkin"
      ],
      "changes": "免费版每周有 500 点额度，可以导出 PNG 和 PDF，图上带 Napkin 标识。导出 PPT 和 SVG 要用 Plus。",
      "steps": [
        "先把结论写定，再去做图，别反过来。",
        "只贴一段结论，选一张最简单的图。",
        "导出后对一遍数字，图里的数最容易抄错。"
      ],
      "limitations": [
        "来源页没有写上线日期，这里记的是我们查看的日期。",
        "它负责画，不负责算，数字要自己核对。"
      ],
      "verification": "vendor_claim",
      "status": "published"
    },
    {
      "id": "guide-csv-types",
      "slug": "csv-types-before-ai",
      "title": "表格给 AI 之前，先把编号列设成文本",
      "summary": "不然 001 打开就变成 1，后面全对不上。",
      "sourceId": "src-libreoffice",
      "sourceUrl": "https://help.libreoffice.org/latest/en-US/text/shared/00/00000208.html",
      "publishedAt": "2026-11-01",
      "updatedAt": "2026-12-13",
      "taskIds": [
        "csv-clean",
        "product-compare"
      ],
      "productIds": [
        "libreoffice"
      ],
      "changes": "LibreOffice 的官方帮助写明：导入 CSV 时可以逐列指定类型。编号列选“文本”，前面的 0 就不会丢。Excel 的“从文本导入”也有同样的选择。",
      "steps": [
        "复制一份表格，用副本试。",
        "导入时点选编号那一列，类型改成“文本”。",
        "看第一行：001 还是 001，才算对。"
      ],
      "limitations": [
        "不同版本的菜单位置不一样，我们没有逐个试。",
        "双击直接打开 CSV 不会问你类型，要从“导入”进去。"
      ],
      "verification": "vendor_claim",
      "status": "published"
    },
    {
      "id": "guide-export-context",
      "slug": "check-document-export",
      "title": "发出去之前，把导出的文件重新打开一遍",
      "summary": "网页上好好的表格，导出后可能少一列。",
      "sourceId": "src-notion-export",
      "sourceUrl": "https://www.notion.com/help/export-your-content",
      "publishedAt": "2026-11-01",
      "updatedAt": "2026-12-13",
      "taskIds": [
        "bookmark-kit",
        "interview-proposal"
      ],
      "productIds": [
        "notion",
        "feishu"
      ],
      "changes": "Notion 的官方说明列出了能导出的格式。在线页面里的数据库、评论和嵌入内容，导出后不一定都在。",
      "steps": [
        "导出一份，换个软件打开。",
        "看三处：表格列数、链接、图片。",
        "少了什么，直接在文件里补，再发出去。"
      ],
      "limitations": [
        "能导出哪些格式，跟你的套餐和权限有关。"
      ],
      "verification": "vendor_claim",
      "status": "published"
    }
  ],
  "skills": [
    {
      "id": "claim-to-source",
      "slug": "claim-to-source",
      "title": "让每句话都能指回原文",
      "kind": "prompt",
      "input": "带编号的材料和一份草稿",
      "output": "每句话的出处，和找不到出处的句子",
      "permissions": [
        "只用你有权使用的材料"
      ],
      "dependencies": [
        "任意一个 AI 助手"
      ],
      "risk": "它可能标一个不存在的编号。",
      "recovery": "用方法页里的红笔查一遍，编号对不上会圈出来。",
      "verification": "unverified",
      "sourceIds": [
        "src-claude-files",
        "src-openai-files"
      ]
    },
    {
      "id": "csv-verified-export",
      "slug": "csv-verified-export",
      "title": "表格导入导出不丢数据",
      "kind": "guide",
      "input": "一份 CSV 和各列的类型",
      "output": "导出的表格，和一张行数、合计对账单",
      "permissions": [
        "只读副本，结果另存"
      ],
      "dependencies": [
        "LibreOffice，或本站自带的 Python 脚本"
      ],
      "risk": "编号丢 0、日期被自动改写、单位混在一起。",
      "recovery": "留着原件，重新导入时逐列指定类型。",
      "verification": "unverified",
      "sourceIds": [
        "src-libreoffice",
        "src-python-csv"
      ]
    }
  ]
};
