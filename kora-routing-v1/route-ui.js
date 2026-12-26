(function(){
  'use strict';
  const target=document.getElementById('route-root');
  if(!target||!window.KoraRootRoute)return;
  const result=window.KoraRootRoute.resolve(location.href,window.KORA_ROOT_ROUTE_READY||{});
  // Scrub the old address in this tab; this is NOT a navigation. Do not read or
  // modify localStorage, IndexedDB, sessionStorage, cookies or service workers.
  if(result.cleanPath!==null&&location.pathname+location.search+location.hash!==result.cleanPath){
    try{history.replaceState(null,'',result.cleanPath);}catch{}
  }
  if(result.kind==='unknown')return;
  const labels=result.kind==='warehouse'
    ?{am:'መጋዘን',en:'Warehouse'}
    :{am:'የንግድ መተግበሪያ',en:'Master'};
  const make=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
  const card=document.createElement('section');card.className='card';
  card.append(make('p','KoraStock','eyebrow'),make('h1',labels.am+' / '+labels.en),
    make('p','የቀድሞው አድራሻ ነው። / This is the previous address.','muted'));
  const status=make('p',result.ready
    ?'አዲሱ አድራሻ ተረጋግጧል። / The new address has been verified.'
    :'አዲሱ አድራሻ ገና አልተረጋገጠም። / The new address is not yet verified.','status');
  status.setAttribute('role','status');card.append(status);
  card.append(make('p',result.targetPath,'path'));
  if(result.recovery){
    const recovery=make('div','','notice');recovery.id='recovery-guidance';
    recovery.append(make('strong','የዳታ መልሶ ማግኛ / Recovery'),
      make('p','ይህ የቀድሞ ዳታ መልሶ ማግኛ አድራሻ ነው። ዳታ አያጥፉ፤ ሰነድ አይድገሙ። አስተዳዳሪዎን ያነጋግሩ።'),
      make('p','This is an old recovery bookmark. Do not clear data, reinstall, or re-enter documents. Ask your administrator to reconcile saved work before opening an operational page.'));
    card.append(recovery);
  }else if(result.ready&&result.destination){
    const url=new URL(result.destination);
    if(url.origin===window.KoraRootRoute.ORIGIN&&url.pathname===result.targetPath){
      const link=make('a','አዲሱን አድራሻ ክፈት / Open the new address','primary');
      link.id='verified-new-address';link.href=url.href;link.referrerPolicy='no-referrer';link.rel='noreferrer';
      card.append(link);
    }
  }else{
    const disabled=make('button','ማረጋገጫ ይጠብቁ / Awaiting verification','primary');
    disabled.type='button';disabled.disabled=true;card.append(disabled);
  }
  const note=make('div','','notice');
  note.append(make('strong','ዳታዎን ይጠብቁ / Keep your data'),
    make('p','የቀድሞውን አፕ ወይም የአሳሽ ዳታ አያጥፉ። ሌሎች የአፕ መስኮቶችን ዝጉ። ከአዲሱ አድራሻ ላይ መለያዎንና ቀሪ ሥራዎን ያረጋግጡ።'),
    make('p','Do not uninstall the old app or clear browser data. Close other app windows. Verify your account and saved work at the new address before posting.'),
    make('p','ያልተላከ ወይም ያልተሳካ ሥራ ካለ ያቁሙ። ሰነዶችን አይድገሙ።'),
    make('p','If pending or failed work appears, stop and ask your administrator. Never re-enter a posted document.'));
  card.append(note);target.replaceChildren(card);
})();
