(async()=>{
const { chromium } = require('./node_modules/playwright');
const fs = require('fs');
const path = require('path');
const outputDir = path.resolve('../assets/work');
fs.mkdirSync(outputDir, {recursive:true});
const sites = [
  {key:'bismak',url:'https://bismakexcelservice.com',domain:'bismakexcelservice.com'},
  {key:'internflare',url:'https://internflare.net',domain:'internflare.net'},
  {key:'fikrora',url:'https://fikrora.com',domain:'fikrora.com'},
  {key:'sakeenah',url:'https://www.sakeenah.live',domain:'sakeenah.live'}
];
const browser = await chromium.launch({headless:true});
const report=[];
async function openAndSettle(page,url){
  let response=null, navigationError=null;
  try { response=await page.goto(url,{waitUntil:'networkidle',timeout:45000}); }
  catch(error){ navigationError=String(error); if(!page.url()||page.url()==='about:blank'){ try{response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});}catch(retryError){navigationError+='; '+String(retryError)} } }
  try{await page.waitForTimeout(1500)}catch{}
  for(const pattern of [/accept all/i,/accept/i,/agree/i,/allow all/i,/^(ok|okay|got it)$/i]){
    try{const button=page.getByRole('button',{name:pattern}).first();if(await button.isVisible({timeout:250})){await button.click({timeout:1000});await page.waitForTimeout(300);break}}catch{}
  }
  return {response,navigationError};
}
for(const site of sites){
 const entry={site:site.key,url:site.url,captures:[],status:null,error:null};
 const desktop=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 try{
   const {response,navigationError}=await openAndSettle(desktop,site.url);
   entry.status=response?.status()??null;entry.finalUrl=desktop.url();entry.navigationError=navigationError;
   const visible=await desktop.evaluate(()=>({title:document.title,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()).filter(Boolean),text:(document.body?.innerText||'').slice(0,2200),themeColor:document.querySelector('meta[name="theme-color"]')?.content||null,description:document.querySelector('meta[name="description"]')?.content||null,scripts:[...document.scripts].map(x=>x.src).filter(Boolean),styles:[...document.querySelectorAll('link[rel="stylesheet"]')].map(x=>x.href),manifest:document.querySelector('link[rel="manifest"]')?.href||null,rootStyles:getComputedStyle(document.documentElement).cssText,colors:[...document.querySelectorAll('header,nav,main,button,a')].filter(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.height>0}).slice(0,12).map(x=>({tag:x.tagName,text:(x.innerText||'').trim().slice(0,80),bg:getComputedStyle(x).backgroundColor,color:getComputedStyle(x).color}))}));
   entry.visible=visible;
   if(response&&response.status()<400){
     await desktop.screenshot({path:path.join(outputDir,`${site.key}-desktop.jpg`),type:'jpeg',quality:82,fullPage:false});entry.captures.push(`${site.key}-desktop.jpg`);
     await desktop.evaluate(()=>window.scrollTo(0,900));await desktop.waitForTimeout(350);
     await desktop.screenshot({path:path.join(outputDir,`${site.key}-alt.jpg`),type:'jpeg',quality:82,fullPage:false});entry.captures.push(`${site.key}-alt.jpg`);
   }
 }catch(error){entry.error=String(error)}
 await desktop.close();
 const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
 try{
   const {response,navigationError}=await openAndSettle(mobile,site.url);
   entry.mobileStatus=response?.status()??null;entry.mobileFinalUrl=mobile.url();entry.mobileNavigationError=navigationError;
   await mobile.waitForFunction(()=>Boolean(document.body?.innerText?.trim()),{timeout:12000}).catch(()=>{});
   await mobile.waitForTimeout(1500);
   if(response&&response.status()<400){await mobile.screenshot({path:path.join(outputDir,`${site.key}-mobile.jpg`),type:'jpeg',quality:82,fullPage:false});entry.captures.push(`${site.key}-mobile.jpg`)}
 }catch(error){entry.mobileError=String(error)}
 await mobile.close();report.push(entry);process.stdout.write(JSON.stringify(entry)+'\n');
}
await browser.close();

})().catch(error=>{console.error(error);process.exit(1)});

