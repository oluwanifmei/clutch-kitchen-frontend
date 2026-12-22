import {useState} from 'react'
import {Landmark, BadgeCheck, CookingPot, Bike, Store, Check, ShoppingBag, ArrowRight, RotateCcw, Copy} from 'lucide-react'
import {money,line} from './MenuPage'
import './tracking.css'

const key=ref=>'ck-tracking:'+ref
function lookup(ref){
  if(!/^DEMO-[A-F0-9]{8}$/.test(ref))return null
  try{return JSON.parse(sessionStorage.getItem(key(ref)))}catch{return null}
}

export function startPreview(reference,cart,delivery,zone,fee){
  const items=Object.entries(cart).map(([id,count])=>{
    const {name,details,price,image}=line(id)
    return {name,details,price,image,count}
  })
  const order={reference,items,delivery,zone:delivery?zone:'',fee,stage:0}
  sessionStorage.setItem(key(reference),JSON.stringify(order))
  sessionStorage.setItem('ck-latest',reference)
  location.assign('/track?order='+reference)
}

function FindOrder({missing}){
  const [error,setError]=useState(missing)
  const recent=lookup(sessionStorage.getItem('ck-latest'))
  function find(e){
    e.preventDefault()
    const ref=e.currentTarget.reference.value.trim().toUpperCase()
    if(/^CK-[A-F0-9-]{36}$/.test(ref))return location.assign('/track?payment=CK-'+ref.slice(3).toLowerCase())
    if(lookup(ref))location.assign('/track?order='+ref)
    else setError(true)
  }
  return <section className="find-order panel">
    <h3>Find your order</h3>
    <p>Enter your CK order reference or a demo reference from this tab.</p>
    <form onSubmit={find}>
      <label>Order reference<input required name="reference" placeholder="CK-…" onChange={()=>setError(false)}/></label>
      {error&&<small role="alert">No matching preview in this tab. Check the reference or start a new order.</small>}
      <button className="cta">Track order <ArrowRight size={18}/></button>
    </form>
    {recent?<a href={'/track?order='+recent.reference}>Latest order · {recent.reference} →</a>:<a href="/menu">Browse the menu →</a>}
  </section>
}

function Status({order}){
  const {reference,delivery,items,fee,zone}=order
  const [stage,setStage]=useState(order.stage)
  const [notice,setNotice]=useState('')
  const subtotal=items.reduce((sum,item)=>sum+item.price*item.count,0)
  const steps=[
    [Landmark,'Verifying payment','Transfer reported. The kitchen needs to check the bank credit before confirming your order.'],
    [BadgeCheck,'Order confirmed','Payment verified. Your order is in the kitchen queue.'],
    [CookingPot,'Preparing your food','The team is cooking and packing your order.'],
    delivery?[Bike,'Out for delivery','Your rider is on the way. Keep your phone nearby.']:[Store,'Ready for pickup','Show your order reference at the counter when you arrive.'],
    [ShoppingBag,delivery?'Delivered':'Picked up','Enjoy your food. Thanks for choosing Clutch Kitchen!']
  ]
  const [Icon,title,description]=steps[stage]
  function next(){
    const value=(stage+1)%steps.length
    sessionStorage.setItem(key(reference),JSON.stringify({...order,stage:value}))
    setStage(value)
  }
  async function copy(){
    try{await navigator.clipboard.writeText(reference);setNotice('Copied')}
    catch{setNotice('Select the reference above to copy it manually.')}
  }
  return <section className="checkout-grid">
    <div className="panel timeline">
      <div className="now" role="status">
        <Icon size={36}/><div><small>DEMO · STEP {stage+1} OF 5</small><h3>{title}</h3><div>{description}</div></div>
      </div>
      <ol>{steps.map(([Symbol,label],i)=>
        <li key={label} aria-current={stage===i?'step':undefined} className={stage>i?'done':''}>
          <div>{stage>i?<Check size={19}/>:<Symbol size={19}/>}</div>
          {label}
        </li>)}</ol>
      <button className="cta" onClick={next}>{stage===4?'Restart demo':'Preview next step'}{stage===4?<RotateCcw size={18}/>:<ArrowRight size={18}/>}</button>
    </div>
    <aside className="panel receipt">
      <small>ORDER REFERENCE</small>
      <div className="bill"><h3>{reference}</h3><button aria-label="Copy reference" onClick={copy}><Copy size={17}/></button></div>
      <div role="status">{notice}</div>
      <div className="bank">{delivery?<Bike/>:<Store/>}{delivery?'Delivery · '+zone:'Kitchen pickup'}</div>
      {items.map(({name,image,details,count,price},i)=><div className="order-item" key={i}>
        <img src={image} alt=""/><div>{count} × {name}<br/><small>{details}</small></div><b>{money(count*price)}</b>
      </div>)}
      <div className="bill">Subtotal<b>{money(subtotal)}</b></div>
      <div className="bill">{delivery?'Delivery fee':'Pickup'}<b>{fee?money(fee):'Free'}</b></div>
      <div className="bill grand">Total<b>{money(subtotal+fee)}</b></div>
      <a href="/track">Find another order →</a>
    </aside>
  </section>
}

export default function Tracking(){
  const ref=new URLSearchParams(location.search).get('order')
  const order=lookup(ref)
  return <main className="checkout tracking" id="top">
    <div className="checkout-head"><section>
      <h1>TRACK <span>ORDER.</span></h1>
      <div>Track your test order from payment to pickup or delivery.</div>
    </section></div>
    {order?<Status order={order}/>:<FindOrder missing={!!ref}/>}
  </main>
}
