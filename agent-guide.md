# 七天验证卡 · Seven-day test card

[手册首页](https://aipmandy.github.io/sunxue-practical-guide/) · [算例正文](https://aipmandy.github.io/sunxue-practical-guide/#worked-example) · [JSON](https://aipmandy.github.io/sunxue-practical-guide/task-examples.json) · [AI 导读](https://aipmandy.github.io/sunxue-practical-guide/llms.txt)

静态网页使用说明，没有远程计算接口。无需登录。可直接按下列公式复算，或打开练习链接，依次填字段并提交。无需打卡、分享、付款或发送咨询。

Read the examples or open a worksheet, fill the fields in order and press Submit. No account, API, progress updates or outreach required. For English, set lang=en in the worksheet link.

- 教学模拟，链接说明方法，示例数字不代表实际经营结果。 Simulations only. Sources document the method. Figures are not observed results.
- 输入只在本页处理。不要填写客户资料，也不要将输入放进链接。 Entries stay on this page. Omit customer data and keep inputs out of links.
- 组合假设、预先写定的标准和下一步行动。卡片不会自动判定结果。 Combine the hypothesis, criterion and action. The card does not grade results.
- 每项 2–100 个 UTF-16 代码单元，去掉首尾空格。 Use 2–100 UTF-16 units per field and trim whitespace.
- 两项必填。缺少证据时记录未知，不能据此判断市场需求。 Enter both fields. If evidence is missing, leave the outcome unknown.
- 实际使用须有作品或获准使用的反馈。付费须另有付款凭证。 Check work or permitted feedback for trials and payment records for sales.

## 七天后，怎样判断报价模板值得继续做？

How do I decide whether to continue a quotation template after a week?

先约定至少 2 位不同的设计师各完成一份真实报价。若 5 人试用、2 人完成，完成率为 2 ÷ 5 = 40%，达到这次试用标准。

Set the criterion in advance. At least two different designers must each finish a real quote. If two of five testers finish, completion is 40% and the trial criterion is met.

[填表复算](https://aipmandy.github.io/sunxue-practical-guide/?lang=zh&day=1#worksheet) · [引用这段说明](https://aipmandy.github.io/sunxue-practical-guide/#exercise-1)

1. 我想验证的事 / What I want to test · text · `#wk-field-0` → `设计师愿意试用我的报价模板`
2. 什么结果算通过？ / What would count as success? · text · `#wk-field-1` → `本周有两人用它完成一份真实报价`

提交后检查 / Expected in `#wk-head` → **设计师愿意试用我的报价模板**。同时核对说明和建议 `#wk-basis`、`#wk-list`。

验证卡整理假设与标准，实际完成数需回查作品或获准使用的反馈。付费意愿另测。72 小时实验卡可用于其中一次小测试。 The card records the hypothesis and criterion. Verify completed work or permitted feedback separately. Test willingness to pay independently. A 72-hour test may fit inside the week.

依据 / Method · [七天训练](https://aipmandy.github.io/sunxue-practical-guide/practice.html) · [攻略第十一、十二节](https://aipmandy.github.io/sunxue-practical-guide/GUIDE.md) · [72 小时实验卡](https://aipmandy.github.io/sunxue-practical-guide/templates/experiment.md)

下一步 / Next · [按天核对证据 / Review daily evidence](https://aipmandy.github.io/sunxue-practical-guide/practice.html)

## 错误与边界 / Errors

`#wk-form button[type="submit"]` → `#wk-error` 为空且 `#wk-label` 标明“本次结果”或 “Your result” 时才读取自填结果。

核对标错的字段后重试。错误时仍可见的教学示例不能当作结果。

Read personal results only when `#wk-error` is empty and `#wk-label` says “Your result”. Correct the indicated field and resubmit. Do not read a worked example as the result of a failed calculation.
