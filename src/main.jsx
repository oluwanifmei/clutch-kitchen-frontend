import {Architecture,About,PaymentResult} from './Pages'
import {config,loadStore,watchStore} from './store'
import {packages} from './CateringPage'
import Admin from './Admin'
import CateringPage from './CateringPage'
import Tracking from './Tracking'
import Checkout from './Checkout'
import {useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {LockKeyhole, ShoppingBag, ArrowDownRight, Plus, Minus, X, ArrowUp, Menu} from 'lucide-react'
import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/dm-sans'
import './style.css'

import MenuPage,{items,line,money} from './MenuPage'
const payment=new URLSearchParams(location.search).get('payment')
const ownerEntry=location.pathname==='/'&&new URLSearchParams(location.search).get('owner')==='1'
const architecture=location.pathname==='/architecture'
const isTrack=location.pathname.replace(/\/$/,'')==='/track'
const isCheckout=location.pathname.replace(/\/$/,'')==='/checkout'
const isMenu=location.pathname.replace(/\/$/,'')==='/menu'

const links = <><a href="/">Home</a><a href="/menu">Our menu</a><a href="/catering">Catering</a><a href="/track">Track order</a><a href="/#about">About & contact</a></>
const logo = <a href="/" className="brand"><img src="/clutch-kitchen.png" width="668" height="166" alt="Clutch Kitchen"/></a>

function Catering(){
  return <section id="catering">
    <img loading="lazy" src="/33.jpg" alt="Golden puff-puff served in a sharing basket"/>
    <div className="event">
      <div className="label">✦　CATERING</div>
      <h2>FEED THE<br/>WHOLE CREW.</h2>
      <p>Birthday parties, office lunches or a get-together at home? Plan a spread of wraps, toasties and puff-puff for your guests.</p>
      <a className="cta" href="/catering">Plan your event <ArrowDownRight/></a>
    </div>
  </section>
}

function App(){
  const menu=items.map(item=>[item.name,item.price,item.desc])
  const [open,setOpen]=useState(false)
  const bag=useRef(null)
  function readCart(){
    try {
      const saved=JSON.parse(sessionStorage.getItem('ck-bag'))||{}
      return Object.fromEntries(Object.entries(saved).filter(([key,n])=>{
        const [id,c=0,...extras]=key.split(':')
        const p=items[id]
        return p&&p.available!==false&&p.choices[c]&&extras.every(x=>Object.hasOwn(p.extras,x))&&Number.isInteger(n)&&n>0
      }))
    } catch {return {}}
  }
  const [cart,setCart]=useState(readCart)
  const [,render]=useState(0)
  useEffect(()=>{
    if(architecture)return
    return watchStore(async()=>{
      if(!await loadStore(items,packages))return
      const next=readCart()
      if(config.online)sessionStorage.setItem('ck-bag',JSON.stringify(next))
      setCart(next)
      render(v=>v+1)
    })
  },[])
  const count=Object.values(cart).reduce((a,b)=>a+b,0)
  const total=Object.entries(cart).reduce((sum,[key,n])=>sum+line(key).price*n,0)
  function change(i,n){
    if(line(i).available===false && n>0)return
    const next={...cart,[i]:Math.max(0,(cart[i]||0)+n)}
    if(!next[i]) delete next[i]
    setCart(next)
    try {sessionStorage.setItem('ck-bag',JSON.stringify(next))} catch {}
  }
  function controls(i){
    const name=line(i).name
    return <div className="flex items-center gap-3">
      {cart[i]>0 && <><button aria-label={'Remove '+name} onClick={()=>change(i,-1)}><Minus/></button>{cart[i]}</>}
      <button aria-label={'Add '+name} onClick={()=>change(i,1)}><Plus/></button>
    </div>
  }
  return <>
    {ownerEntry&&<div className="owner-entry"><section><b>Clutch Kitchen</b><a href="/admin"><LockKeyhole size={16}/>Owner sign in</a></section></div>}
    <header><nav>
      {logo}
      <div className={'links '+(open?'expanded':'')} onClick={()=>setOpen(false)}>{links}</div>
      <button className="toggle" aria-label="Navigation" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      <button onClick={()=>bag.current.showModal()}><ShoppingBag size={19}/> Bag ({count})</button>
    </nav></header>
    {!config.online&&!architecture&&<div className="sync-note" role="status">Store updates unavailable. Retrying automatically.</div>}
    {architecture?<Architecture/>:isTrack&&payment?<PaymentResult reference={payment}/>: /^\/catering\/?$/.test(location.pathname)?<CateringPage/>:isTrack?<Tracking/>:isCheckout?<Checkout cart={cart} total={total} edit={()=>bag.current.showModal()}/>:isMenu?<MenuPage add={change} showBag={()=>bag.current.showModal()}/>:<main id="top">
      <section className="hero">
        <div>
          <div className="label">✦　CLUTCH KITCHEN SPECIALS</div><h1>BIG BITES.<br/><span>NO DULLING.</span></h1>
          <p>Loaded shawarma, golden toast and sweet little extras. What are you craving today?</p>
          <a className="cta" href="/menu">Order now <ArrowDownRight/></a><a className="hero-event" href="/catering">Plan an event →</a>
        </div>
        <img className="feature" src="/5.jpg" alt="Two grilled shawarma wraps on a wooden board" fetchPriority="high"/>
      </section>
      <div className="strip" aria-hidden="true">{'SHAWARMA　✦　TOAST　✦　SMALL CHOPS　✦　'.repeat(8)}</div>
      {items.some(p=>p.available&&p.featured)&&<section id="bestsellers">
        <h2>BESTSELLERS</h2>
        <div className="picks">
          {items.map((p,i)=>i).filter(i=>items[i].available!==false&&(items[i].featured??[0,3].includes(i))).map((i,rank)=><article key={i}>
            <img src={items[i].image} alt=""/>
            <div><b>★　0{rank+1}</b><h3>{menu[i][0]}</h3>{money(menu[i][1])}</div>
            {controls(i)}
          </article>)}
        </div>
      </section>}
      <section id="menu">
        <h2>THE MENU</h2>
        <p>{config.online?'Menu prices in naira':'Prices may be out of date'} · Photos for illustration</p><div className="cards">
        {menu.map(([name,price,desc],i)=>items[i].available!==false&&<article key={i}>
          <img src={items[i].image} alt={name} loading="lazy"/>
          <div className="copy"><h3>{name}</h3><small>{desc}</small></div>
          <strong>{money(price)}</strong>{controls(i)}
        </article>)}</div>
      </section>
      <Catering/>
      <About/>
    </main>}
    <footer>
      <div className="foot">
        <div>{logo}<p>Shawarma, toasties and small chops for one or a crowd.</p></div>
        <div><b>EXPLORE</b>{links}</div>
        <div><b>QUICK LINKS</b><button onClick={()=>bag.current.showModal()}>View bag ({count})</button><a href="/catering">Plan an event</a><a href="#privacy">Privacy</a></div>
      </div>
      <details id="privacy"><summary>How we use your information</summary><p>We use your contact details, order and delivery information to fulfil orders and respond to enquiries. Your bag is stored in this browser tab. Demo items and status are stored in this browser for up to 24 hours, without your contact details. Test checkout sends your email and payment amount to Paystack. Please use sample data during testing.</p></details>
      <div className="base">© {new Date().getFullYear()} Clutch Kitchen<a href="#top">Back to top <ArrowUp size={16}/></a></div>
    </footer>
    <dialog ref={bag} aria-label="Your bag">
      <div className="flex justify-between items-center"><h2>YOUR BAG</h2>
        <button aria-label="Close" onClick={()=>bag.current.close()}><X/></button></div>
      {!count && <p>Your bag is empty.</p>}
      {Object.keys(cart).map(i=> <article key={i}>
        <div className="bag-info">{line(i).name}<br/><small>{line(i).details}</small><br/>{money(line(i).price*cart[i])}</div>{controls(i)}
      </article>)}
      <p>Subtotal <b>{money(total)}</b></p>
      <div className="bag-actions">
      {count>0&&(isCheckout?<button className="cta" onClick={()=>bag.current.close()}>Continue checkout</button>:<a className="cta" href="/checkout">Checkout <ArrowDownRight/></a>)}
      {isMenu?<button className="continue" onClick={()=>bag.current.close()}>Continue shopping</button>:<a href="/menu">Browse menu</a>}
      </div>
    </dialog>
  </>
}
const root=createRoot(document.getElementById('root'))
async function start(){
  if(!architecture && !location.pathname.startsWith('/admin')){
    root.render(<div className="boot">Opening Clutch Kitchen…</div>)
    await loadStore(items,packages)
  }
  root.render(location.pathname.replace(/\/$/,'')==='/admin'?<Admin/>:<App/>)



}
start()
