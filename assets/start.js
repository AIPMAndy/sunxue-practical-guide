(() => {
  'use strict';
  const start = document.querySelector('#first-task');
  if (!start) return;
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const meta = document.documentElement;
  const languageKey = 'sunxue-practical-guide/locale';
  const query = new URLSearchParams(location.search);
  const valid = value => ['zh','en'].includes(value) && value;
  let saved;
  try { saved = localStorage.getItem(languageKey); } catch {}
  const preferred = (navigator.languages || [navigator.language]).find(s => /^(en|zh)\b/i.test(s));
  let lang = valid(query.get('lang')) || valid(saved) || (/^zh/i.test(preferred || navigator.language) ? 'zh' : 'en');
  const say = (cn,en) => lang === 'en' ? en : cn;
  const menu = one('.deck-menu');
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
  document.addEventListener('click', e => {
    if(!menu.contains(e.target) || e.target.closest('a')) menu.open = false;
  });
  document.addEventListener('focusin', e => { if(!menu.contains(e.target)) menu.open = false; });
  let timer = 0;
  function tell(message) {
    const el = one('#deck-toast');
    el.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => { el.textContent = ''; },3200);
  }
  async function copy(value, success) {
    try { await navigator.clipboard.writeText(value); tell(success); }
    catch {
      const modal = one('#deck-copy'), input = modal.querySelector('textarea');
      input.value = value;
      if (!modal.showModal) { window.prompt(say('请手动复制','Copy manually'),value); return; }
      modal.showModal();
      input.focus(); input.select();
    }
  }
  one('[data-copy-id]')?.addEventListener('click',() => copy('AIPMAndy',say('已复制微信号 AIPMAndy','WeChat ID copied · AIPMAndy')));
  const choices = all('[data-pick]');
  const options = ['1','2','3','4','5','6','7'];
  let position = Math.max(0,options.indexOf(query.get('day')));
  function choose(index) {
    position = index;
    start.dataset.step = index;
    choices.forEach((b,i) => b.setAttribute('aria-pressed',String(i === index)));
    all('[data-panel]').forEach(n => n.hidden = Number(n.dataset.panel) !== index);
    paint();
  }
  choices.forEach((el,i) => el.addEventListener('click',() => choose(i)));
  function publicLink(){
    const target = new URL(one('link[rel="canonical"]').href);
    target.searchParams.set('lang',lang);
    if(options[position]) target.searchParams.set('day',options[position]);

    return target.toString();
  }
  all('[data-share]').forEach(btn => btn.addEventListener('click',() => copy(publicLink(),say('分享链接已复制','Share link copied'))));
  const localized = ['孙学实操攻略 · 七天验证一个想法','Sunxue · Test one idea in seven days'];
  function language(){
    meta.lang = say('zh-CN','en');
    document.title = localized[Number(lang==='en')];
    one('meta[name="description"]').content = say('从孙宇晨与邵艾伦的访谈出发，七天盘点资源、调查需求、制作小样并收集反馈。含独立解读、出处与练习表。','An independent reading of the Justin Sun interview, with seven daily exercises to test an idea against real feedback.');
    one('[data-language]').setAttribute('aria-label',say('EN · Switch to English','中文 · 切换至中文'));
    all('[data-english]').forEach(n => {
      if(!n.dataset.chinese) n.dataset.chinese=n.textContent;
      n.textContent = say(n.dataset.chinese,n.dataset.english);
    });
    all('[data-en-placeholder]').forEach(n => {
      if(!n.dataset.zhPlaceholder) n.dataset.zhPlaceholder = n.placeholder;
      n.placeholder = say(n.dataset.zhPlaceholder,n.dataset.enPlaceholder);
    });
    choose(position);
  }
  one('[data-language]').addEventListener('click',() => {
    lang = say('en','zh');
    try { localStorage.setItem(languageKey,lang); } catch {}
    if(query.has('lang') && location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.set('lang',lang); history.replaceState(history.state,'',url);
    }
    language();
  });
  const prompts = [['我手上有…','I already have…'],['有人这样问…','Someone asked…'],['我可以先问…','I could ask…'],['样品只解决…','The sample solves…'],['当时我在…','It started when…'],['我能交付…','I can deliver…'],['下一步是…','My next step is…']];
  const note = one('#sx-note'), hint = one('#sx-status');
  const cache = new Map();
  const unsaved = new Set();
  const savedNotes = new Set();
  function noteStatus(){
    if(unsaved.has(position))return say('仅本页暂存，离开前请复制','This tab only. Copy before leaving.');
    return savedNotes.has(position)?say('已保存在本机','Saved locally'):say('只保存在本机','Private to this browser');
  }
  const noteKey = () => 'sunxue-practical-guide:note:'+position;
  const checks = all('[data-day]');
  const firstOpen = checks.findIndex(x => !x.checked);
  if (!query.has('day')) position = firstOpen >= 0 ? firstOpen : 6;
  note.addEventListener('input',() => {
    cache.set(position,note.value);
    try {
      localStorage.setItem(noteKey(),note.value);
      unsaved.delete(position);
      savedNotes.add(position);
    } catch { unsaved.add(position); }
    hint.textContent=noteStatus();
  });
  function progressNotice(){
    hint.textContent=noteStatus();
    if(checks.every(box=>box.checked)) hint.textContent=(unsaved.has(position)?hint.textContent+' ':'')+say('已完成七天练习。回看笔记，决定下一步。','All seven days done. Review your notes and choose a next step.');
    choices.forEach((el,i)=>{
      el.setAttribute('aria-label',say('第 '+(i+1)+' 天','Day '+(i+1))+(checks[i].checked?say('，已完成',', complete'):''));
    });
  }
  checks.forEach((box,i)=>box.addEventListener('change',()=>{
    const next=checks.findIndex(x=>!x.checked);
    if(next<0) choose(6);
    else if(box.checked&&position===i) choose(next);
    else if(!box.checked) choose(i);
    progressNotice();
  }));
  one('#reset-progress').addEventListener('click',()=>choose(0));
  function paint() {
    note.placeholder = say(...prompts[position]);
    if (!cache.has(position)){
      try { cache.set(position,localStorage.getItem(noteKey()) || ''); }
      catch { unsaved.add(position); }
    }
    note.value=cache.get(position)||'';
    progressNotice();
  }
  language();
})();

// Original evidence, customer disclosures and source documents stay in Chinese.
(() => {
  const strings = new Map(Object.entries({
  "做小样前先回答三个问题": "Three questions before building",
  "孙宇晨手里的牌，和大多数人差得很远。资金、产品、用户、团队、媒体关注、人脉、承受损失的能力，要分开看。学他的做法之前，先看看自己能拿出什么。": "When learning from Justin Sun, consider the resources you have. Money, users, experience, networks and risk tolerance differ from person to person.",
  "01 · 他有什么牌": "01 · What did he have?",
  "看具体经历，也看动用资源的条件。": "Look at both the experience and the resources it required.",
  "第 2 章 →": "Chapter 2 →",
  "02 · 普通人怎么探图": "02 · How can you explore?",
  "20 条真实需求、5 个已有方案，找人问清楚。": "Find 20 real needs and five alternatives. Talk to people directly.",
  "实操任务 →": "Try it →",
  "03 · 怎么判断有用": "03 · Did it help?",
  "用户真的会用吗？愿意付钱吗？交付划算吗？": "Will people use it, pay for it, and can you deliver it?",
  "试验模板 →": "Experiment sheet →",
  "七天实操表": "Seven-day checklist",
  "目标是完成一轮证据收集和低成本验证。7 天不保证赚钱，更不保证改变人生。失败和没人回复也算真实结果。": "Document one inexpensive experiment. No outcome is guaranteed. Rejections and silence are also useful evidence.",
  "0 / 7 项已完成": "0 / 7 completed",
  "清空打卡记录": "Reset checks",
  "打卡仅保存在当前浏览器的本地存储中，不上传服务器。细则和下载模板见": "Only this browser stores your progress. For instructions and downloads, see the",
  "7 天逐日指南": "daily guide (Chinese)",
  "文章、出处与工作表": "Essay, sources and worksheets",
  "全文 Markdown": "Markdown",
  "完整文章，方便修改、存档、转载时标注来源": "Archive the full article and credit the source.",
  "Prompt 指令库": "Prompt library",
  "用户调研、3 天实验、表达拆解、AI 复盘等": "User research, experiments, communication and AI reviews.",
  "可填写模板": "Worksheets",
  "个人资源、需求地图、访谈、实验、经营与复盘": "Resources, interviews, experiments and results.",
  "历史资料附录": "Historical context",
  "历史事件及其来源，帮助区分人物条件与可迁移方法": "Separate the circumstances from transferable methods.",
  "访谈与资料出处": "Sources",
  "原视频、外部报道、事实与个人判断边界": "Interview, reporting and independent interpretation.",
  "公众号阅读版": "Article edition",
  "网页直接阅读；公众号平台粘贴请核查图片": "A Chinese reading layout with illustrations.",
  "盘点手里的牌": "Take stock",
  "出去探图": "Explore the market",
  "接触真人": "Talk to real people",
  "做一个小样": "Make a sample",
  "学一次表达": "Explain your idea",
  "谈谈付费": "Discuss payment",
  "算账与取舍": "Decide what comes next",
  "把钱、时间、作品、用户、关系和已有收入写在一页纸上。": "Inventory your time, money, work, audience and current income.",
  "搜集 20 条真实需求原话，找至少 5 个已有解决办法。": "Find 20 real requests and at least five existing alternatives.",
  "主动联系 5 位目标用户，争取完成 1—2 次有效访谈。": "Approach five people and aim for one or two conversations.",
  "只解决一个问题，做出可被实际使用的最小成果。": "Solve one problem in a form someone can try.",
  "用一个自己真实的故事介绍样品，写一篇短文或录 1 分钟视频。": "Write a post or record a one-minute video about your work.",
  "说明价格与交付边界，记录询价、拒绝、支付的真实差别。": "Explain the price and scope. Separate questions from payments.",
  "统计投入、反馈、费用和交付负担，决定继续、修改或停止。": "Review effort, feedback, costs and delivery.",
  "验收：完成一份有事实依据的个人资源表": "Keep a one-page inventory.",
  "验收：有出处的需求清单与竞品表": "Record the source of each request.",
  "验收：真实答复与拒绝原因，不能虚构": "Record actual replies and refusals.",
  "验收：可供用户试用的样品": "Keep a working sample.",
  "验收：内容链接或录制文件": "Save the post or recording.",
  "验收：真实反馈记录；有支付就记到账": "Log actual payments separately.",
  "验收：一页证据复盘": "Write a one-page review.",
  "开始学习 ↗": "Read lesson ↗",
  "打开保姆级步骤": "Read the lesson",
  "复制微信号": "Copy ID",
  "公司官网": "Company",
  "个人官网": "Personal site",
  "微信": "WeChat",
  "个人微信：": "WeChat",
  "作者：AI 酋长 Andy": "By Andy",
  "咨询服务": "Consulting",
  "访问个人官网 ↗": "Personal site ↗",
  "访问星觉科技官网 ↗": "Company site ↗",
  "已复制 ✓": "Copied ✓",
  "标记完成": "Mark complete",
  "不可达到": "Not reachable",
  "已保存到当前浏览器。": "Saved in this browser.",
  "按当前假设每单广告后贡献": "Contribution after advertising",
  "当前假设下每单亏损": "Loss per order",
  "当前假设下每单刚好不亏": "Break-even",
  "这一组假设的单笔贡献为正；下一步核对收款、交付、退货和真实订单成本。": "Positive contribution. Check payment, delivery and returns against actual costs.",
  "当前成本结构不能达到你设定的每单目标利润。": "These costs exceed the target margin.",
  "广告获客费吃掉了贡献：先设损失上限，检查真实报价和渠道转化，不要扩大投放。": "Acquisition exceeds available margin. Check the quotes and actual conversion rate before scaling.",
  "广告前单笔贡献已经不为正：先调整售价、供货、物流或费用结构，广告不能修复负贡献。": "There is no contribution before ads. Review product and delivery costs first."
}));
  const previous = new WeakMap();
  const en = () => document.documentElement.lang === 'en';
  function renderText(node) {
    const value=node.nodeValue.trim();
    if (!value) return;
    if(!en()) {
      if(previous.has(node)) {
        node.nodeValue=previous.get(node);
        previous.delete(node);
      }
      return;
    }
    if (previous.has(node) || !/[\u3400-\u9fff]/.test(value)) return;
    const parent=node.parentElement;
    if(!parent || parent.closest('.deck,.deck-mast,#author-links,#deck-toast,#deck-copy,script,style,textarea,pre,code,dialog')) return;
    let translation=strings.get(value);
    if(!translation) {
      const clean=value
        .replace(/^(\d+)\s*章$/,'$1 lessons').replace(/^第\s*(\d+)\s*章$/,'Lesson $1')
        .replace(/^已完成 (\d+ \/ 30) 天$/,'$1 complete').replace(/^(\d+ \/ \d+) (?:已完成|项已完成|项)$/,'$1 complete')
        .replace(/^(\d+\/\d+) (章|例|个)$/,'$1').replace(/^找到 (.+) 张操作卡$/,'$1 cards')
        .replace(/^(\d+) 单$/,'$1 orders').replace(/^([\d.-]+) 元$/,'CNY $1')
        .replace(/^CHAPTER (\d+).*$/,'Lesson $1').replace(/^CH (\d+) · .+$/,'Lesson $1')
        .replace(/^(\d\d-\d\d) \/ .+$/,'Task $1')
        .replace(/^DAY (\d+) \/ .+$/,'Day $1').replace(/^第 (\d+) 天/,'Day $1')
        .replace(/^(\d+)件样本开卖前预备现金.+$/,'Cash reserve for $1 units. Verify the quotes and payout schedule separately.')
        .replace(/(.+)｜第一步$/,(_,name)=>(strings.get(name)||name)+' · First step')
        .replace(/^(\d+) 个动作 · (\d+) 分钟$/,'$1 actions · $2 min');
      if(clean!==value) translation=clean;
    }
    if (!translation) return;
    if (parent.localName==='option'&&!parent.hasAttribute('value')) parent.value=parent.textContent;
    previous.set(node,node.nodeValue);
    node.nodeValue=node.nodeValue.replace(value,()=>translation);
  }
  function render(tree) {
    if(tree.nodeType===Node.TEXT_NODE){renderText(tree);return;}
    if(tree.nodeType!==Node.ELEMENT_NODE) return;
    const walker=document.createTreeWalker(tree,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) renderText(walker.currentNode);
  }
  function install() {
    document.querySelectorAll('[data-search]').forEach(a=>{
      const title=a.querySelector('h3')?.textContent;
      if(strings.has(title)) a.dataset.search+=' '+strings.get(title).toLowerCase();
    });
    const placeholders={};
    function refresh(){
      render(document.querySelector('main'));
      document.querySelectorAll('footer,aside.author-strip').forEach(render);
      for(const [key,label] of Object.entries(placeholders)) {
        const input=document.getElementById(key);
        if(!input)continue;
        if(!input.dataset.original)input.dataset.original=input.placeholder;
        input.placeholder=en()?label:input.dataset.original;
      }
    }
    refresh();
    document.querySelector('[data-language]').addEventListener('click',refresh);
    const watch = new MutationObserver(records=>{
      if(!en())return;
      records.forEach(record=>record.addedNodes.forEach(render));
    });
    watch.observe(document.querySelector('main'),{subtree:true,childList:true});
  }
  if(document.readyState!=='loading') install();
  else window.addEventListener('DOMContentLoaded',install,{once:true});
})();
