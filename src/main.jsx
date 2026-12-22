import {useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {ShoppingBag, ArrowDownRight, Plus, Minus, X} from 'lucide-react'
import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/dm-sans'
import './style.css'

const menu=[
  ['Chicken shawarma',3500,'Grilled chicken, crunchy slaw and garlic sauce'],
  ['Double beef shawarma',4500,'Peppered beef, two sausages and house sauce'],
  ['Egg & cheese toast',2200,'Golden toast, folded eggs and melted cheese'],
  ['Puff-puff',1200,'Six warm bites with a dusting of sugar']
]
const money = n => '₦'+n.toLocaleString('en-NG')

function App(){
  const bag=useRef(null)
  const [cart,setCart]=useState({})
  const count=Object.values(cart).reduce((a,b)=>a+b,0)
  const total=menu.reduce((sum,[,price],i)=>sum+price*(cart[i]||0),0)
  function change(i,n){
    setCart(old=>({...old,[i]:Math.max(0,(old[i]||0)+n)}))
  }
  function controls(i){
    const name=menu[i][0]
    return <div className="flex items-center gap-3">
      {cart[i]>0 && <><button aria-label={'Remove '+name} onClick={()=>change(i,-1)}><Minus/></button>{cart[i]}</>}
      <button aria-label={'Add '+name} onClick={()=>change(i,1)}><Plus/></button>
    </div>
  }
  return <>
    <header><nav>
      <a href="#" className="brand"><img src="/clutch-kitchen.png" width="668" height="166" alt="Clutch Kitchen"/></a>
      <a href="#menu" className="hidden md:block hover:underline">Our menu</a>
      <button onClick={()=>bag.current.showModal()}><ShoppingBag size={19}/> Bag ({count})</button>
    </nav></header>
    <main>
      <section className="hero">
        <div>
          <div className="label">✦　CLUTCH KITCHEN SPECIALS</div><h1>BIG BITES.<br/><span>NO DULLING.</span></h1>
          <p>Loaded shawarma, golden toast and sweet little extras. What are you craving today?</p>
          <a className="cta" href="#menu">View menu <ArrowDownRight/></a>
        </div>
        <img className="feature" src="/5.jpg" alt="Two grilled shawarma wraps on a wooden board" fetchPriority="high"/>
      </section>
      <div className="strip" aria-hidden="true">{'SHAWARMA　✦　TOAST　✦　SMALL CHOPS　✦　'.repeat(8)}</div>
      <section id="menu">
        <h2>THE MENU</h2>
        <p>Sample prices · Photos for illustration</p><div className="cards">
        {menu.map(([name,price,desc],i)=><article key={name}>
          <img src={'/'+[10,3,22,33][i]+'.jpg'} alt={name} loading="lazy"/>
          <div className="copy"><h3>{name}</h3><small>{desc}</small></div>
          <strong>{money(price)}</strong>{controls(i)}
        </article>)}</div>
      </section>
    </main>
    <dialog ref={bag} aria-label="Your bag">
      <div className="flex justify-between items-center"><h2>YOUR BAG</h2>
        <button aria-label="Close" onClick={()=>bag.current.close()}><X/></button></div>
      {!count && <p>Your bag is empty.</p>}
      {menu.map(([name,price],i)=>cart[i]>0 && <article key={name}>
        <div>{name}<br/>{money(price*cart[i])}</div>{controls(i)}
      </article>)}
      <p>Subtotal <b>{money(total)}</b></p>
      <small>Preview only. Ordering is coming soon.</small>
    </dialog>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
