import Tracking from './Tracking'
import Checkout from './Checkout'
import {useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {ShoppingBag, ArrowDownRight, Plus, Minus, X, ArrowUp, Copy, Menu} from 'lucide-react'
import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/dm-sans'
import './style.css'

import MenuPage,{items,line,money} from './MenuPage'
const menu=items.map(item=>[item.name,item.price,item.desc])
const isTrack=location.pathname.replace(/\/$/,'')==='/track'
const isCheckout=location.pathname.replace(/\/$/,'')==='/checkout'
const isMenu=location.pathname.replace(/\/$/,'')==='/menu'

const links = <><a href="/#bestsellers">Bestsellers</a><a href="/menu">Our menu</a><a href="/#catering">Catering</a><a href="/track">Track order</a></>
const logo = <a href="/" className="brand"><img src="/clutch-kitchen.png" width="668" height="166" alt="Clutch Kitchen"/></a>

function Catering(){
  const form=useRef(null)
  const [status,setStatus]=useState('')
  async function copy(event){
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const message = ['Hello Clutch Kitchen, could I get a catering quote?',
      ...Array.from(data, ([key,value])=>key+': '+value)].join('\n')
    try {
      await navigator.clipboard.writeText(message)
      setStatus('Copied. Paste this into your chat with Clutch Kitchen. Nothing has been sent yet.')
    } catch { setStatus(message) }
  }
  return <section id="catering">
    <img loading="lazy" src="/33.jpg" alt="Golden puff-puff served in a sharing basket"/>
    <div className="event">
      <div className="label">✦　CATERING</div>
      <h2>FEED THE<br/>WHOLE CREW.</h2>
      <p>Birthday parties, office lunches or a get-together at home? Plan a spread of wraps, toasties and puff-puff for your guests.</p>
      <button className="cta" onClick={()=>form.current.showModal()}>Plan your event <ArrowDownRight/></button>
    </div>
    <dialog ref={form} aria-label="Catering enquiry">
      <button className="float-right" aria-label="Close" onClick={()=>form.current.close()}><X/></button>
      <h3>Catering enquiry</h3>
      <p>Prepare a message to share with the kitchen. This doesn't reserve a date.</p>
      <form onSubmit={copy} onChange={()=>setStatus('')}>
        <label>Event date<input type="date" name="Date" required/></label>
        <label>Number of guests<input type="number" name="Guests" min="1" required/></label>
        <label>Event location<input name="Location" required/></label>
        <label>What would you like to serve?<textarea name="Menu" required/></label>
        <button><Copy size={18}/> Copy enquiry</button>
        <div role="status" className="whitespace-pre-line">{status}</div>
      </form>
    </dialog>
  </section>
}

function App(){
  const [open,setOpen]=useState(false)
  const bag=useRef(null)
  const [cart,setCart]=useState(()=>{
    try {return JSON.parse(sessionStorage.getItem('ck-bag'))||{}} catch {return {}}
  })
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
    <header><nav>
      {logo}
      <div className={'links '+(open?'expanded':'')} onClick={()=>setOpen(false)}>{links}</div>
      <button className="toggle" aria-label="Navigation" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      <button onClick={()=>bag.current.showModal()}><ShoppingBag size={19}/> Bag ({count})</button>
    </nav></header>
    {isTrack?<Tracking/>:isCheckout?<Checkout cart={cart} total={total} edit={()=>bag.current.showModal()}/>:isMenu?<MenuPage add={change} showBag={()=>bag.current.showModal()}/>:<main id="top">
      <section className="hero">
        <div>
          <div className="label">✦　CLUTCH KITCHEN SPECIALS</div><h1>BIG BITES.<br/><span>NO DULLING.</span></h1>
          <p>Loaded shawarma, golden toast and sweet little extras. What are you craving today?</p>
          <a className="cta" href="/menu">View menu <ArrowDownRight/></a>
        </div>
        <img className="feature" src="/5.jpg" alt="Two grilled shawarma wraps on a wooden board" fetchPriority="high"/>
      </section>
      <div className="strip" aria-hidden="true">{'SHAWARMA　✦　TOAST　✦　SMALL CHOPS　✦　'.repeat(8)}</div>
      <section id="bestsellers">
        <h2>BESTSELLERS</h2>
        <div className="picks">
          {[0,3].map((i,rank)=><article key={i}>
            <img src={i===0?'/10.jpg':'/33.jpg'} alt=""/>
            <div><b>★　0{rank+1}</b><h3>{menu[i][0]}</h3>{money(menu[i][1])}</div>
            {controls(i)}
          </article>)}
        </div>
      </section>
      <section id="menu">
        <h2>THE MENU</h2>
        <p>Sample prices · Photos for illustration</p><div className="cards">
        {menu.map(([name,price,desc],i)=><article key={name}>
          <img src={'/'+[10,3,22,33][i]+'.jpg'} alt={name} loading="lazy"/>
          <div className="copy"><h3>{name}</h3><small>{desc}</small></div>
          <strong>{money(price)}</strong>{controls(i)}
        </article>)}</div>
      </section>
      <Catering/>
    </main>}
    <footer>
      <div className="foot">
        <div>{logo}<p>Shawarma, toasties and small chops for one or a crowd.</p></div>
        <div><b>EXPLORE</b>{links}</div>
        <div><b>QUICK LINKS</b><button onClick={()=>bag.current.showModal()}>View bag ({count})</button><a href="/#catering">Plan an event</a></div>
      </div>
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
      {count>0&&(isCheckout?<button className="cta" onClick={()=>bag.current.close()}>Continue checkout</button>:<a className="cta" href="/checkout">Checkout <ArrowDownRight/></a>)}
    </dialog>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)

