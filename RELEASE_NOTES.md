# DSH Context Studio 0.2.0

**正式发布（2026-12-25）。** npm 包名仍为 `dsh-prompt-inject`，插件 ID、配置命名空间和既有 Prompt Inject 模板保持兼容。产品显示名更新为 **DSH Context Studio**。

**Official release (2026-12-25).** The npm package remains `dsh-prompt-inject`; the plugin ID, configuration namespace, and existing Prompt Inject templates remain compatible. The display name is now **DSH Context Studio**.

## 新增 / Added

- **一个设置入口，两项能力**：设置中的单一入口含「Prompt Inject」与「CST」标签页；保留命名模板、全局默认、工作区覆盖、逐 Agent 模式选择及预览诊断。CST 模板有自己的默认选择与 Agent Preset 绑定，不提供工作区覆盖。
- **原生消息提取**：会话右键菜单新增「提取 CST」。纯代码读取源会话当前有效 surface，保留原生 User、Assistant Text/Reasoning 及 `compact-checkpoint` 的顺序；剔除 Tool Call、Tool Result、System、Developer、Runtime Context、未知来源、图像/附件及执行、审批、调度状态。提取不调用模型。
- **原生一次性恢复**：符合条件的新会话先装配自己的系统提示、Prompt Inject、工具和运行环境，再按原角色顺序追加去重定位后的原生消息。不修改源会话，不每轮重复注入；工具调用不会作为可再次执行的旧请求恢复。

## 验证 / Validation

- 冻结交付包：`dsh-prompt-inject-0.2.0.tgz`，363,435 bytes，SHA-256 `ba59bb2302e2627fbf77c6c65d07c4dd2d53e9e14a9afe84b861a459f894f7ad`。
- 正式最终验收记录 **39/39 自动化测试通过**；另做了隔离原生 DSH Desktop 0.3.0-rc.4 环境中的提取、一次性恢复、下一正常回合及安装包文件检查。已发布资产必须是上述哈希对应的原包；未重新打包或改写冻结 tgz。

## 边界 / Limits

- **支持范围**：Windows x64、DSH Desktop `0.3.0-rc.4`；本版未声明其他宿主，也未验证其他平台、所有模型提供方或任意 Agent Preset。
- **CST 是确定性的原生消息迁移，不是经证明的认知状态迁移。** 它不会主动选择、抽象或提炼理论方法论；导出文件含源会话正文，仍需妥善保管。它可能带回旧任务、过期判断及历史指令造成的污染。“提取成功”“恢复成功”或短观察中的正向现象不等于思考连续性成立。
- **不撤回既有内容**：切换或删除模板不会撤回已进入会话或模型请求的内容。模板为明文，可能包含凭据或个人资料；请先备份，勿在模板中保存秘密。
- 本轮理论研究报告给出的结论是：更自然的成熟方法论提取、自然演进、负迁移控制及自动化成本尚未证明可行，因此 **未开始 0.2.1 内核开发**。

完整变更见 [CHANGELOG](CHANGELOG.md)，工程证据见 [0.2.0 工程报告](0.2.0-Coding-Report.md)。
