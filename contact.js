(() => {
  const url = new URL(location.href);
  const form = document.querySelector('#enquiry');
  const service = form?.elements.namedItem('service');
  if (!service) return;
  const requested = url.searchParams.get('service');
  if ([...service.options].some(option => option.value === requested)) service.value = requested;
  const languageLink = document.querySelector('.mast-actions .language');
  function updateLanguage() {
    if (!languageLink) return;
    const target = new URL(languageLink.href);
    target.searchParams.set('service', service.value);
    languageLink.href = target.pathname + target.search + '#contact';
  }
  service.addEventListener('change', updateLanguage);
  updateLanguage();
})();

(() => {
 const params=new URLSearchParams(location.search), key=params.get('topic');
 const ar=document.documentElement.lang==='ar';
 const topics={hr:['HR consulting','استشارات الموارد البشرية'],labor:['Labor law & dispute advisory','استشارات نظام العمل والنزاعات العمالية'],food:['B2B food supply','التوريد الغذائي للشركات']};
 if(!Object.hasOwn(topics,key))return;
 const m=document.querySelector('#enquiry [name="message"]'), language=document.querySelector('.oc-language');
 if(!m)return;
 const template=(ar?'أود الاستفسار عن خدمة ':'I would like to enquire about ')+topics[key][ar?1:0]+'.\n';
 if(!m.value)m.value=template;
 if(language){
  const u=new URL(language.href);
  u.searchParams.set('topic',key);language.href=u.href;
 }
 document.querySelector('#enquiry [name="service"]')?.addEventListener('change',()=>{
  if(m.value===template)m.value='';
  if(language){const u=new URL(language.href);u.searchParams.delete('topic');language.href=u.href}
 });
})();
