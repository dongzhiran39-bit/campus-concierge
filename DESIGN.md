# Campus Concierge — 设计文档（Cognizant Open Agentic Web Challenge）

## 目标
做一个“有用的 agentic 网站”，不是技术 demo（官方 office hour 原话）。主题：国际学生/新生的校园生活助手。
全部用虚构数据（虚构学校 “Harborview University”，避免用真实学校商标），不收集个人信息。

## 两个互相调用的 agentic 网站（体现规范的“跨站调用”）
1. **site/**（主站）Campus Concierge
   - 页面功能（不用助手也能用）：课程目录（学分、先修课、上课时间、授课方式）、本学期关键日期（选课、退课、缴费截止）、食堂菜单与营业时间（含素食/清真/过敏原标签）、校园办事指南（学生证、国际学生办公室、图书馆）。
   - “我的学期计划”：把课程加入计划，显示每周课表、总学分、时间冲突。
   - 助手能做：按条件找课（例如“给我找不和 CS201 冲突的 3 学分选修课”）、解释先修课、查食堂今天有什么素食、把课加进计划、生成一份学期计划草稿。
   - 动作与效果：
     - get_campus_state（read）：课程、计划、日期、食堂
     - search_courses（read）
     - check_prerequisites（read）
     - get_dining_menu（read）
     - add_course_to_plan / remove_course_from_plan（write，可撤销）
     - submit_plan（irreversible：提交/锁定计划前弹确认框）
   - 调用伙伴站：问 Campus Events 某天/某类活动。
2. **events/**（伙伴站）Campus Events Board
   - 活动列表：日期、时间、地点、类别、是否面向国际学生、是否需要报名。
   - 助手能按日期/类别查活动；报名活动为 irreversible，需确认。
   - 通过 bridge 共享只读查询给主站（共享内容只限公开页面已显示的信息）。

## 规范符合（第一阶段）
- 用官方 skills/agentify-website 的 runtime（原样复制）和 build_network.mjs 生成 agent-manifest.json、*.network.json、links.json、.well-known/、bridge/。
- 本地用 serve_site.mjs 提供 CORS 头；部署时用 Netlify/Cloudflare Pages 的 _headers（之后再定，发布前给 Jerry 看）。
- 默认 BYOK（OpenRouter / nvidia/nemotron-3.5-lightning:free；可切换 Otari 等服务），仓库里不放任何 key。
- 跑 `node ../spec-agentic-web/conformance/check_site.mjs http://localhost:<port>/ --local-site`，目标 Result: PASS。

## 评分对应
- 技术实现：多智能体（前台 + 可选专家）、站点动作、跨站调用、确认流程。
- 设计：完整的校园助手产品体验，移动端可用，清晰的计划面板和执行轨迹。
- 影响：新生和国际学生每学期都要处理选课、日期、吃饭、活动，场景具体。
- 创意：两个校园部门网站的 agent 互相协作（教务/生活 + 活动），可扩展到更多部门。

## 之后的可选项
- 附带一个小工具（例如 agent-manifest 检查/可视化），争取 Potential Impact 加分。
- 视频 <2 分钟，需 Jerry 本人讲解；公开前给 Jerry 看。
