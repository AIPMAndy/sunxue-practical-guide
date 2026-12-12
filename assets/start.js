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
    try { await navigator.clipboard.writeText(value); tell(success); return true; }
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
    target.searchParams.set('via','share');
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
  // Entries and draft text live in this page only. Event names carry no input values.
  function installWorksheet(config) {
    const panel=one('#worksheet');
    if(!panel)return;
    const by=id=>one('#wk-'+id);
    const inputs=all('#wk-form input');
    const text=v=>Array.isArray(v)?say(...v):v;
    const example=()=>config.example.map(text);
    const form=by('form'), request=by('ask');
    const source=query.get('via')==='share'?'share':!document.referrer?'direct':document.referrer.startsWith(location.origin+'/')?'internal':'referral';
    const events=Object.create(null);
    function record(action){
      events[action]=(events[action]||0)+1;
      panel.dispatchEvent(new CustomEvent('freekit:activity',{bubbles:true,detail:{source,action,count:events[action],tool:config.code}}));
    }
    const invalidLink=query.has('exercise')&&query.get('exercise')!=='1';
    let current=position;
    let usedExample=false, complete=false, changed=false, resultText='';
    const drafts=new Map();
    const labels=()=>Array.isArray(config.form[0][0])?config.form[position]:config.form;
    const label=()=>config.sections?text(config.sections[position]):
      choices[position]?.innerText.replace(/^\d+\s*/,'').trim()||say('单笔成本','Unit costs');
    const choice=()=>text(config.steps[position]);
    const trimValues=()=>inputs.map(input=>input.value.trim());
    function clearError(where){
      by(where===request?'ask-error':'error').textContent='';
      where.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
    }
    function error(where,input,message){
      by(where===request?'ask-error':'error').textContent=message;
      input.setAttribute('aria-invalid','true');input.focus();
    }
    function check(){
      clearError(form);
      const vals=trimValues();
      for(let n=0;n<vals.length;n++){
        const raw=vals[n], name=text(labels()[n]), kind=inputs[n].inputMode;
        if(!raw)return error(form,inputs[n],say('请填写「'+name+'」。','Enter a value for “'+name+'”.'));
        if(kind==='numeric'&&(!/^\d{1,9}$/.test(raw)||(!n&&Number(raw)===0)))
          return error(form,inputs[n],say(n?'请输入不超过九位的非负整数。':'样本数须为大于零的整数，最多九位。',n?'Use zero or a positive whole number, up to nine digits.':'Use a positive sample size, up to nine digits.'));
        if(kind==='decimal'&&(!/^\d{1,8}(?:\.\d{1,2})?$/.test(raw)||((!n||config.operation==='orders')&&Number(raw)===0)))
          return error(form,inputs[n],say('请检查「'+name+'」。金额最多八位整数、两位小数，售价和单笔贡献须为正。','Check “'+name+'”. Use up to eight digits and two decimals. Sale price and contribution must be positive.'));
        if(kind==='text'&&raw.length<2)
          return error(form,inputs[n],say('请把「'+name+'」写得更具体。','Add a little detail to “'+name+'”.'));
      }
      if(config.operation==='rate'&&Number(vals[1])>Number(vals[0]))
        return error(form,inputs[1],say('第二项应是第一项的子集，不能超过总数。','The second count cannot exceed the first.'));
      return true;
    }
    function outcome(values){
      const [a,b,c]=values, next=choice();
      return [a, say('验收标准 · ','Success criterion · ')+b, [next,say('第七天对照记录，写下支持与反对这条假设的证据。','On day seven, list evidence for and against the hypothesis.'),say('只保留一个下一步，注明所需时间和成本。','Choose one next step and note the time and cost.')]];
    }
    function draw(){
      const vals=complete?trimValues():example();
      const [headline,basis,items]=outcome(vals);
      const kind=complete&&!usedExample?say('本次结果','Your result'):say('教学示例','Worked example');
      by('label').textContent=kind;
      by('head').textContent=headline;
      by('basis').textContent=basis;

      by('list').replaceChildren(...items.map(item=>{
        const li=document.createElement('li');li.textContent=item;return li;
      }));
      by('feedback').textContent=changed?say('输入已改变。重新提交前显示示例。','Inputs changed. Showing the example until you submit again.'):'';
      resultText=[text(config.title),kind+' · '+label(),headline,basis,...items.map((s,i)=>(i+1)+'. '+s),'',say('练习来源','Exercise')+' · '+one('link[rel="canonical"]').href].join('\n');
    }
    function refresh(){
      clearError(form);clearError(request);
      if(current!==position){
        drafts.set(current,{values:trimValues(),usedExample,complete,changed});
        const old=drafts.get(position);current=position;
        usedExample=!!old?.usedExample;complete=!!old?.complete;changed=!!old?.changed;
        inputs.forEach((input,n)=>input.value=old?.values[n]||'');
        resetPreview();
      }
      labels().forEach((name,i)=>{
        by('label-'+i).textContent=text(name);
        inputs[i].placeholder=say('例如，','e.g. ')+example()[i];
        if(usedExample)inputs[i].value=example()[i];
      });
      by('goal').placeholder=text(config.ask);
      by('choice').textContent=label();
      if(query.has('exercise')){
        by('received').hidden=false;
        by('received').textContent=invalidLink?say('这个版本的链接无法识别。可以从当前示例开始。','Unknown link version. Start with the current example.'):
          say('你打开的是公开练习。用下方示例试一次，或直接填自己的信息。','This is a shared exercise. Try the example or use your own inputs.');
      }
      draw();
      if(!by('preview').hidden)draft();
      one('#deck-toast').textContent='';
      const description=one('meta[name="description"]').content;
      const title=document.title;
      for(const [key,value]of Object.entries({'og:title':title,'og:description':description,'og:locale':say('zh_CN','en_US'),'twitter:title':title,'twitter:description':description})){
        const tag=one('meta[property="'+key+'"],meta[name="'+key+'"]');
        if(tag)tag.content=value;
      }
    }
    function show(){
      draw();
      const output=by('output');
      output.focus({preventScroll:true});
      if(output.getBoundingClientRect().bottom>innerHeight-30||output.getBoundingClientRect().top<85)
        output.scrollIntoView({block:'start'});
    }
    form.addEventListener('input',()=>{
      clearError(form);usedExample=false;changed=changed||complete;complete=false;draw();
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if(!check())return;
      complete=true;changed=false;show();
      record(usedExample?'example':'activation');
      if(!usedExample&&source==='share')record('share_activation');
    });
    by('example').addEventListener('click',()=>{
      clearError(form);
      inputs.forEach((input,i)=>input.value=example()[i]);
      usedExample=true;complete=true;changed=false;show();record('example');
    });
    by('copy').addEventListener('click',async()=>{
      if(await copy(resultText,say('结果已复制','Result copied')))record('result_copy');
    });
    by('download').addEventListener('click',()=>{
      const a=document.createElement('a');
      const file=new Blob(['\uFEFF',resultText],{type:'text/plain;charset=utf-8'});
      const url=URL.createObjectURL(file);
      a.href=url;a.download=languageKey.split('/')[0]+'-exercise.txt';
      a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
      by('feedback').textContent=say('已请求下载。请查看浏览器下载列表。','Download requested. Check your browser downloads.');
      record('result_download_request');
    });
    by('share').addEventListener('click',async()=>{
      const url=new URL(publicLink());
      url.searchParams.set('via','share');
      url.searchParams.set('exercise','1');
      url.hash='worksheet';
      if(await copy(url.href,say('已复制练习链接，未附带输入内容','Exercise link copied without your entries')))record('exercise_link_copied');
    });
    function resetPreview(){
      clearError(request);by('preview').hidden=true;by('text').value='';
    }
    function draft(){
      const time=by('time').selectedOptions[0].textContent.trim();
      by('text').value=[
        say('Andy 你好，我想咨询','Hi Andy, I’d like to discuss ')+text(config.subject)+' · '+label(),
        say('希望解决的问题','My goal')+' — '+by('goal').value.trim(),
        say('希望开始的时间','Preferred start')+' — '+time,
        say('想先确认适合的服务、交付内容、时间与费用。','Could we confirm the scope, deliverables, timing and fees?'),
        say('练习来源','Exercise')+' · '+one('link[rel="canonical"]').href
      ].join('\n');
      by('text').scrollTop=0;
    }
    request.addEventListener('input',resetPreview);
    request.addEventListener('submit',e=>{
      e.preventDefault();resetPreview();
      if(by('goal').value.trim().length<4)
        return error(request,by('goal'),say('请用一句话写下希望解决的问题。','Describe the specific problem in one sentence.'));
      if(!by('time').value)
        return error(request,by('time'),say('请选择希望开始的时间。','Choose a preferred start time.'));
      draft();by('preview').hidden=false;by('text').focus();by('text').setSelectionRange(0,0);by('text').scrollTop=0;record('brief_ready');
    });
    by('copy-request').addEventListener('click',async()=>{
      if(await copy(by('text').value,say('摘要已复制，尚未发送','Request copied, not sent')))record('brief_copied');
    });
    by('copy-id').addEventListener('click',async()=>{
      if(await copy('AIPMAndy',say('微信号已复制','WeChat ID copied')))record('contact_copy');
    });
    by('offer').addEventListener('click',()=>record('service_open'));
    by('service').addEventListener('toggle',()=>{if(by('service').open)record('consult_interest')});
    one('[data-language]').addEventListener('click',refresh);
    new MutationObserver(()=>{if(current!==position)refresh();}).observe(start,{attributes:true,attributeFilter:['data-step']});
    refresh();record('visit');
    if(source==='share')record('share_open');
  }
  installWorksheet({
  "code": "FIELD TEST / 07",
  "title": [
    "七天后，凭什么决定继续？",
    "What would make this idea worth another week?"
  ],
  "operation": "hypothesis",
  "form": [
    [
      "我想验证的事",
      "What I want to test"
    ],
    [
      "什么结果算通过？",
      "What would count as success?"
    ]
  ],
  "example": [
    [
      "设计师愿意试用我的报价模板",
      "Designers would try my quote template"
    ],
    [
      "本周有两人用它完成一份真实报价",
      "Two people use it on real quotes this week"
    ]
  ],
  "subject": [
    "个人副业验证",
    "Side project validation"
  ],
  "ask": [
    "例如，如何把经验做成可试用的服务",
    "How can I turn experience into a service people can try?"
  ],
  "steps": [
    [
      "列出可用作品、试用对象和时间。",
      "List one asset, a tester and time available."
    ],
    [
      "保存真实需求的来源，并查看现有替代方案。",
      "Record the source of the request and review alternatives."
    ],
    [
      "问一个人上次如何解决问题，记下原话。",
      "Ask how one person solved it last time. Keep their words."
    ],
    [
      "交付一个只解决单个问题的样品。",
      "Give one person a sample that solves one problem."
    ],
    [
      "展示作品和前后差异，记录真实回应。",
      "Show the work and record actual reactions."
    ],
    [
      "把试用、询价与实际付费分开记录。",
      "Log trials, enquiries and payments separately."
    ],
    [
      "对照标准复盘，记录继续、修改或停止的理由。",
      "Compare evidence with your test and decide to continue, change or stop."
    ]
  ],
  "sections": [
    [
      "盘点资源",
      "Inventory"
    ],
    [
      "找需求",
      "Demand"
    ],
    [
      "访谈",
      "Interviews"
    ],
    [
      "做样品",
      "Prototype"
    ],
    [
      "展示",
      "Show"
    ],
    [
      "问价",
      "Pricing"
    ],
    [
      "复盘",
      "Review"
    ]
  ]
});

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
    if(!parent || parent.closest('#worksheet,.deck,.deck-mast,#author-links,#deck-toast,#deck-copy,script,style,textarea,pre,code,dialog')) return;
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
