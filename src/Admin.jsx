import {useState,useRef} from 'react'
import {LayoutDashboard, ShoppingBag, Landmark, Utensils, CalendarDays, ChartColumn, ArrowUpRight, X, Plus, ChevronRight, Wallet, Clock, Store} from 'lucide-react'
import {items,money} from './MenuPage'
import './admin.css'

const tabs=['Overview','Orders','Payments','Products','Catering','Analytics']
const icons=[LayoutDashboard,ShoppingBag,Landmark,Utensils,CalendarDays,ChartColumn]
const buyers=['Amaka O.','Tobi A.','Zainab K.','Chidi E.','Dami S.','Ada N.','Temi B.']
const stage=o=>['Verify payment','Confirmed','Preparing',o.pickup?'Ready for pickup':'Out for delivery','Completed','Cancelled'][o.step]
const date=offset=>{
  const d=new Date()
  d.setDate(d.getDate()+offset)
  return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})
}
function seed(){
  const orders=Array.from({length:28},(_,i)=>{
    const dish=items[(i*3+Math.floor(i/5))%4],qty=1+(i*7%5),pickup=i%3===1
    return {id:'CK-'+(1084-i),buyer:buyers[i%7],dish:dish.name,qty,pickup,
      amount:dish.price*qty+(pickup?0:800),day:Math.floor(i/4),step:[0,2,3,1,0,3][i]??4}
  })
  const catering=['Birthday spread','Team lunch','Custom celebration'].map((name,i)=>({
    id:'EV-'+(201+i),buyer:buyers[i],name,guests:[25,15,60][i],date:date(8+i*6),
    venue:['Ikeja','Yaba','Lekki'][i],status:'New',quote:'',notes:''}))
  return {orders,catering,products:items.map((p,i)=>({...p,id:i+1,available:true}))}
}
const storage='ck-admin-sandbox-v1'
const sum=list=>list.reduce((n,o)=>n+o.amount,0)
const paid=o=>o.step>0&&o.step<5

export default function Admin(){
  const [db,setDB]=useState(()=>JSON.parse(sessionStorage.getItem(storage)||'null')||seed())
  const [page,setPage]=useState(0)
  const [filter,setFilter]=useState('All')
  const [search,setSearch]=useState('')
  const [current,setCurrent]=useState(null)
  const dialog=useRef(null)
  const {orders,products,catering}=db
  const waiting=orders.filter(o=>!o.step)
  const revenue=orders.filter(paid)
  const [period,setPeriod]=useState(7)
  const sales=revenue.filter(o=>o.day<period)
  const days=Array.from({length:period},(_,i)=>period-i-1)
  const daily=days.map(day=>sum(sales.filter(o=>o.day===day)))
  const counts={}
  sales.forEach(o=>counts[o.dish]=(counts[o.dish]||0)+o.qty)
  const ranked=Object.entries(counts).sort((a,b)=>b[1]-a[1])
  function go(i){setPage(i);setSearch('');setFilter('All');window.scrollTo(0,0)}
  function open(type,row){setCurrent({type,row});dialog.current.showModal()}
  function save(type,row){
    const list=db[type]
    const next={...db,[type]:list.some(x=>x.id===row.id)?list.map(x=>x.id===row.id?row:x):[row,...list]}
    sessionStorage.setItem(storage,JSON.stringify(next))
    setDB(next)
    dialog.current.close()
  }
  const row=current?.row
  const group=page===3?'products':page===4?'catering':'orders'
  const list=page===0?orders.slice(0,5):db[group]
  const matches=o=>[o.id,o.name,o.buyer,o.dish,o.category].join(' ').toLowerCase().includes(search.trim().toLowerCase())
  const label=o=>group==='products'?o.available?'Available':'Hidden':group==='catering'?o.status:page===2?paid(o)?'Verified':o.step===5?'Cancelled':'Pending':stage(o)
  const visible=list.filter(o=>matches(o)&&(filter==='All'||label(o)===filter))
  return <div className="admin">
    <aside className="rail">
      <a href="/"><img src="/clutch-kitchen.png" alt="Clutch Kitchen"/></a>
      <div className="tabs">{tabs.map((name,i)=>{
        const Icon=icons[i]
        return <button key={name} aria-pressed={page===i} onClick={()=>go(i)}><Icon size={19}/>{name}{i===2&&!!waiting.length&&<b>{waiting.length}</b>}</button>
      })}</div>
      <a href="/" className="store"><Store size={17}/> View storefront <ArrowUpRight size={16}/></a>
    </aside>
    <main>
      <div className="ad-top"><div><small>CLUTCH KITCHEN / ADMIN</small><h1>{tabs[page]}</h1></div><b>Demo workspace</b></div>
      <div className="ad-note">Sample data only. Changes stay in this tab and never affect live orders or the storefront.</div>
      {(page===0||page===5)&&<>
        <div className="metrics">
          {[[Wallet,'Verified payments',money(sum(revenue)),5],[ShoppingBag,'Active orders',orders.filter(o=>o.step<4).length,1],[Clock,'Awaiting verification',waiting.length,2],[CalendarDays,'New enquiries',catering.filter(o=>o.status==='New').length,4]].map(([Icon,title,value,to])=>
            <button key={title} onClick={()=>{go(to);if(to===2)setFilter('Pending')}}><Icon/><span>{title}</span><strong>{value}</strong><ArrowUpRight size={16}/></button>)}
        </div>
        <div className="charts">
          <div className="box">
            <div className="ad-line"><h2>Payment trends</h2><select aria-label="Period" value={period} onChange={e=>setPeriod(+e.target.value)}><option value="7">7 days</option><option value="3">3 days</option><option value="1">Today</option></select></div>
            <div className="ad-note">{money(sum(sales))} verified · {sales.length} payments by order date</div>
            <div className="bars">{days.map((day,i)=><div key={day} title={date(-day)+' · '+money(daily[i])}>
              <small>{daily[i]/1000}k</small><div style={{height:Math.round(daily[i]/Math.max(...daily,1)*114)}}/>{day?date(-day):'Today'}
            </div>)}</div>
          </div>
          <div className="box"><h2>Top dishes</h2><div className="ad-note">Units on verified orders · {period===1?'Today':period+' days'}</div>
            {ranked.map(([name,n])=><div key={name} className="rank"><img src={items.find(i=>i.name===name).image} alt=""/>{name}<b>{n}</b></div>)}
          </div>
        </div>
      </>}
      {page!==5&&<div className="box">
        <div className="ad-line"><h2>{['Recent orders','Order queue','Bank transfers','Menu catalogue','Event enquiries'][page]}</h2>
          {page===0&&<button onClick={()=>go(1)}>All orders <ChevronRight size={16}/></button>}
          {page===3&&<button onClick={()=>open('products',{id:Date.now(),available:true,image:'/10.jpg'})}><Plus size={16}/> Add product</button>}
        </div>
        {page!==0&&<div className="tools">
          <input type="search" aria-label="Search" placeholder="Search records…" value={search} onChange={e=>setSearch(e.target.value)}/>
          <select aria-label="Filter" value={filter} onChange={e=>setFilter(e.target.value)}>
            {[...new Set(['All',filter,...list.map(label)])].map(v=><option key={v}>{v}</option>)}</select>
        </div>}
        {visible.map(o=><button key={o.id} className="record" onClick={()=>open(group,o)}>
          {group==='products'?<img src={o.image} alt=""/>:<b>{o.id}</b>}
          <div>{o.buyer||o.name}<small>{o.dish?date(-o.day)+' · '+(o.pickup?'Pickup':'Delivery'):o.category||o.name}</small></div>
          <em className={['Pending','Verify payment','New'].includes(label(o))?'amber':''}>{label(o)}</em>
          <b>{group==='catering'?o.guests+' guests':money(o.price??o.amount)}</b><ChevronRight size={16}/>
        </button>)}
        {!visible.length&&<p>No records match this filter.</p>}
      </div>}
    </main>
    <dialog ref={dialog} onClose={()=>setCurrent(null)} aria-label="Manage record">
      <button className="float-right" aria-label="Close" onClick={()=>dialog.current.close()}><X/></button>
      {current&&<Editor key={row.id} type={current.type} row={row} save={save}/>}
    </dialog>
  </div>
}

function Editor({type,row:o,save}){
  const [checked,setChecked]=useState(false)
  const [status,setStatus]=useState(o.status)
  if(type==='orders')return <>
    <h2>{o.id}</h2>
    <p>{o.buyer} · {o.pickup?'Pickup':'Delivery'} · {stage(o)}</p>
    <div>{o.qty} × {o.dish}</div>
    <p>{money(o.amount)} {o.pickup?'':'including ₦800 delivery'}</p>
    {!o.step?<div className="verify">
      <b>Simulated bank transfer</b>
      <p>Match the credit amount and reference against the sample bank entry below before confirming.</p>
      <div>Credit · {money(o.amount)} · {o.id}</div>
      <label><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)}/> Amount and reference match</label>
      <button disabled={!checked} onClick={()=>save(type,{...o,step:1,verified:new Date().toLocaleString()})}>Confirm demo payment</button>
      <button className="plain" onClick={()=>save(type,{...o,step:5})}>Cancel unpaid order</button>
    </div>:paid(o)&&<>
      <p>Payment verified {o.verified}</p>
      {o.step<4&&<button onClick={()=>save(type,{...o,step:o.step+1})}>Mark as {stage({...o,step:o.step+1})}</button>}
    </>}
  </>
  const product=type==='products'
  function submit(e){
    e.preventDefault()
    const data=Object.fromEntries(new FormData(e.currentTarget))
    if(product){data.price=Number(data.price);data.available=!!data.available}
    save(type,{...o,...data})
  }
  return <>
    <h2>{product?o.name?'Edit product':'Add product':o.id}</h2>
    <form onSubmit={submit}>
      {product?<><label>Product name<input name="name" required pattern=".*\S.*" defaultValue={o.name}/></label>
        <label>Category<input name="category" required pattern=".*\S.*" defaultValue={o.category}/></label>
        <label>Price (₦)<input name="price" type="number" min="1" required defaultValue={o.price}/></label>
        <label>Description<textarea name="desc" defaultValue={o.desc}/></label>
        <label>Sample photo<select name="image" defaultValue={o.image}>{items.map(i=><option key={i.image} value={i.image}>{i.name}</option>)}</select></label>
        <label className="check"><input type="checkbox" name="available" defaultChecked={o.available}/> Available</label>
      </>:<>
        <div>{o.buyer} · {o.name}</div><div>{o.date} · {o.venue} · {o.guests} guests</div>
        <label>Quote (₦)<input name="quote" type="number" min="1" required={!['New','Declined'].includes(status)} defaultValue={o.quote}/></label>
        <label>Request status<select name="status" value={status} onChange={e=>setStatus(e.target.value)}>
          {['New','Quoted','Accepted','Deposit paid','Completed','Declined'].map(v=><option key={v}>{v}</option>)}</select></label>
        <label>Kitchen notes<textarea name="notes" defaultValue={o.notes}/></label>
        <small>Saving updates this preview only. No message is sent.</small>
      </>}
      <button>Save changes</button>
    </form>
  </>
}
