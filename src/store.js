export const api=(path,options={})=>fetch((import.meta.env.VITE_API_URL||'')+'/api/'+path,{signal:AbortSignal.timeout(10000),...options}).then(r=>{
  if(!r.ok)throw Error(String(r.status))
  return r.json()
})
export const config={online:false,test:false}
export async function loadStore(items,packages){
  const [catalog,events,pay,profile]=await Promise.allSettled([api('products'),api('catering-packages'),api('payments/config'),api('profile')])
  config.profile=profile.value||{}
  if(catalog.value?.products){
    const rows=catalog.value.products
    // Preserve the original four bag indexes even if a dish becomes unavailable.
    const ids=[2,1,3,4]
    for(const [i,id] of ids.entries()){
      const p=rows.find(row=>row.id===id)
      if(!p){items[i].available=false;continue}
      Object.assign(items[i],p.options,{id,name:p.name,price:p.price,desc:p.description,
        image:p.image_url,category:p.category,featured:p.is_featured})
    }
    for(const p of rows.filter(row=>!ids.includes(row.id))){
      items[p.id-1]={id:p.id,name:p.name,price:p.price,desc:p.description,image:p.image_url,
        featured:p.is_featured,category:p.category,option:'Selection',choices:['Regular'],extras:{},...p.options}
    }
    config.online=true
    config.test=!!pay.value?.test
  }
  if(events.value){
    const cards=events.value.map(p=>[p.name,packages[p.id-1]?.[1]||'Events',p.description,p.guests_min||1,packages[p.id-1]?.[4]||33])
    packages.splice(0,packages.length,...cards)
  }
}
