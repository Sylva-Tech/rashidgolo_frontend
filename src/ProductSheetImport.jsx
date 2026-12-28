import { useState } from 'react';

const slugify = value => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const columns = ['code','name','price','originalPrice','keyFeatures','shortDescription','specifications','description','category','brand','imageUrl','availability','featured','seoTitle','seoDescription'];
const parseCSV = text => {
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i=0;i<text.length;i++) {
    const c=text[i];
    if(c==='"') { if(quoted && text[i+1]==='"'){cell+='"';i++;} else quoted=!quoted; }
    else if(c===',' && !quoted){row.push(cell);cell='';}
    else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(Boolean))rows.push(row);row=[];cell='';}
    else cell+=c;
  }
  row.push(cell);if(row.some(Boolean))rows.push(row);
  const headers=rows.shift()?.map(x=>x.trim())||[];
  if(headers.length!==columns.length || !columns.every((x,i)=>headers[i]===x))throw Error('Sheet headers must match the Excel template exactly, in order: '+columns.join(', '));
  return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,(r[i]||'').trim()])));
};
const csvUrl = value => {
  const url=new URL(value);
  if(url.protocol!=='https:'||url.hostname!=='docs.google.com')throw Error('Use a Google Sheets HTTPS link.');
  const match=url.pathname.match(/^\/spreadsheets\/d\/([\w-]+)/);
  if(!match)throw Error('Invalid Google Sheet link.');
  return 'https://docs.google.com/spreadsheets/d/'+match[1]+'/export?format=csv&gid='+(url.searchParams.get('gid')||url.hash.match(/gid=(\d+)/)?.[1]||'0');
};
const checkImage = url => new Promise(resolve => {
  if(!url)return resolve('Missing image URL');
  const img=new Image();
  img.onload=()=>resolve(img.naturalWidth===400&&img.naturalHeight===400?'':'Image must be exactly 400 × 400 px');
  img.onerror=()=>resolve('Image could not be loaded');
  img.src=url;
});
export default function ProductSheetImport({categories, api}) {
 const [url,setUrl]=useState(''); const [rows,setRows]=useState([]); const [message,setMessage]=useState(''); const [busy,setBusy]=useState(false);
 const load=async()=>{setBusy(true);setMessage('');setRows([]);try{
 const res=await fetch(csvUrl(url));if(!res.ok)throw Error('Could not read sheet. Set General access to Anyone with the link → Viewer.');
 const parsed=parseCSV(await res.text());if(!parsed.length)throw Error('No product rows found.');
 const checked=await Promise.all(parsed.map(async (r,i)=>{
 const category=categories.find(c=>c.name.toLowerCase()===r.category.toLowerCase()||c.slug===r.category);
 let error=!r.code?'Missing product code':!r.name?'Missing name':!category?'Unknown category':!r.brand?'Missing brand':r.price===''||!Number.isFinite(Number(r.price))||Number(r.price)<0?'Invalid price':r.originalPrice!==''&&(!Number.isFinite(Number(r.originalPrice))||Number(r.originalPrice)<Number(r.price))?'Invalid original price':!['available','unavailable','unknown'].includes(r.availability)?'Invalid availability':await checkImage(r.imageUrl);
 return {...r,categoryId:category?._id,slug:slugify(r.name),error,line:i+2};
 }));
 const seen=new Set(), codes=new Set();checked.forEach(r=>{if(seen.has(r.slug))r.error='Duplicate product name';if(codes.has(r.code))r.error='Duplicate product code';try { r.specs=Object.fromEntries((r.specifications||'').split(/\r?\n|\|/).filter(Boolean).map(x=>{const i=x.indexOf(':');if(i<1)throw Error();return [x.slice(0,i).trim(),x.slice(i+1).trim()];})); } catch { r.error='Specifications must use Key: Value'; }if(r.featured&&!['true','false'].includes(r.featured.toLowerCase()))r.error='Featured must be true or false';seen.add(r.slug);codes.add(r.code);});setRows(checked);
 }catch(e){setMessage(e.message);}finally{setBusy(false);}};
 const submit=async()=>{setBusy(true);let ok=0,fail=0;const updated=[...rows];
 for(let i=0;i<updated.length;i++){const r=updated[i];if(r.error||r.saved)continue;try{
 await api('/admin/products',{method:'POST',body:JSON.stringify({name:r.name,code:r.code,slug:r.slug,category:r.categoryId,brand:r.brand,keyFeatures:r.keyFeatures.split(/\r?\n|\|/).map(x=>x.trim()).filter(Boolean),shortDescription:r.shortDescription,specifications:r.specs,featured:r.featured.toLowerCase()==='true',seoTitle:r.seoTitle,seoDescription:r.seoDescription,price:Number(r.price),originalPrice:r.originalPrice?Number(r.originalPrice):null,priceOnRequest:false,description:r.description,images:[{url:r.imageUrl,alt:r.name,isPrimary:true}],availability:r.availability,status:'draft'})});updated[i]={...r,saved:true};ok++;
 }catch(e){updated[i]={...r,error:e.message};fail++;}setRows([...updated]);}
 setMessage(ok+' imported as drafts; '+fail+' failed. Refresh Products to review and publish.');setBusy(false);};
 return <section className="admin-panel"><h2>Import products from Google Sheets</h2><p>Share the sheet as Anyone with the link → Viewer. Import creates drafts only. Images must be public HTTPS links, exactly 400 × 400 pixels.</p><label>Google Sheet link<input type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/..." /></label><button className="button" disabled={busy||!url} onClick={load}>Preview live sheet</button><p>Use the Products tab from the Excel template. The headers below must match exactly, in this order.</p><div className="table-scroll"><table><thead><tr>{columns.map((column,index)=><th key={column}>{index+1}. {column}</th>)}</tr></thead></table></div><div className="table-scroll"><table><thead><tr><th>Row</th>{columns.map(column=><th key={column}>{column}</th>)}<th>Validation</th></tr></thead><tbody>{rows.map(r=><tr key={r.line}><td>{r.line}</td>{columns.map(column=><td key={column}>{r[column]}</td>)}<td>{r.saved?'Imported':r.error||'Ready'}</td></tr>)}</tbody></table></div>{rows.length>0&&<button className="button button-orange" disabled={busy||!rows.some(r=>!r.error&&!r.saved)} onClick={submit}>Import valid products</button>}<p role="status">{message}</p></section>;
}