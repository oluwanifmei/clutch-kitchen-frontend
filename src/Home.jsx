import {ArrowRight, ArrowUpRight, Utensils, ShoppingBag, Wallet, Bike, ChefHat} from 'lucide-react'
import {items,money} from './MenuPage'
import {About} from './Pages'
import {config} from './store'
import './home.css'

const reviews=[] // Publish only customer-approved quotes.

function Seal(){
  return <svg className="ck-seal" viewBox="0 0 120 120" aria-hidden="true">
    <defs><path id="seal-ring" d="M60 60m-42 0a42 42 0 1 1 84 0a42 42 0 1 1 -84 0"/></defs>
    <circle cx="60" cy="60" r="59" fill="#f9bc09"/>
    <circle cx="60" cy="60" r="54" fill="none" stroke="#004443"/>
    <text fill="#003f40" fontSize="10.5" fontWeight="850" letterSpacing="1.6">
      <textPath href="#seal-ring" textLength="261">CLUTCH KITCHEN ✦ CLUTCH KITCHEN ✦ </textPath>
    </text>
    <ChefHat x={36} y={36} width={48} height={48} color="#003f40" strokeWidth={1.5}/>
  </svg>
}

export default function Home({controls}){
  const available=items.map((p,i)=>({...p,i})).filter(p=>p.available)
  const hits=available.filter(p=>p.featured).slice(0,2)
  const more=available.filter(p=>!hits.includes(p)).slice(0,4)
  const steps=[
    [Utensils,'Choose','Pick a dish and make it yours.'],
    [ShoppingBag,'Order','Review your bag and choose pickup or delivery.'],
    [Wallet,config.test?'Test payment':'Review',config.test?'Use Paystack in test mode.':'Check your demo total. No payment is taken.'],
    [Bike,'Track','Follow your order from the kitchen to handoff.']
  ]
  return <main id="top" className="home-page">
    <section className="hero">
      <div className="ck-hero-inner">
        <div className="hero-copy">
          <div className="eyebrow">Shawarma · Toast · Small chops</div>
          <h1>BIG BITES.<br/><span>NO DULLING.</span></h1>
          <p>Grilled shawarma, golden toasties and warm puff-puff. Pick up a bite or let us bring it to you.</p>
          <div className="hero-links"><a className="cta" href="/menu">Order now <ArrowRight size={19}/></a><a href="/catering">Book catering <ArrowUpRight size={17}/></a></div>
        </div>
        <div className="hero-plate"><img src="/5.jpg" alt="Two grilled shawarma wraps on a wooden board" fetchPriority="high"/><Seal/></div>
      </div>
    </section>
    {hits.length>0&&<section id="bestsellers">
      <div className="eyebrow">Kitchen favourites</div>
      <h2>Our <em>bestsellers</em></h2>
      <div className="ck-favourites">{hits.map(p=><article key={p.id}>
        <img src={p.image} alt={p.name}/>
        <div className="dish-caption"><div><h3>{p.name}</h3><p>{p.desc}</p></div>
        <div className="dish-order"><strong>{money(p.price)}</strong>{controls(p.i)}</div></div>
      </article>)}</div>
    </section>}
    <section id="menu">
      <div className="menu-title"><h2>Explore the <em>menu</em></h2><a href="/menu">View full menu <ArrowRight size={18}/></a></div>
      <div className="cards">{more.map(p=><article key={p.id}>
        <img loading="lazy" src={p.image} alt={p.name}/>
        <div className="menu-text"><h3>{p.name}</h3><p>{p.desc}</p><strong>{money(p.price)}</strong></div>
        {controls(p.i)}
      </article>)}</div>
      <small>{config.online?'Prices in naira':'Prices may be out of date'} · Photos for illustration</small>
    </section>
    <div className="ck-process"><section>
      <h2>How it <em>works</em></h2>
      <ol>{steps.map(([Icon,name,desc],i)=><li key={name}><div><Icon size={24}/><b>0{i+1}</b></div><h3>{name}</h3><p>{desc}</p></li>)}</ol>
    </section></div>
    <section className="ck-events" id="catering">
      <img src="/sharing.jpg" loading="lazy" alt="A sharing plate of sliced wraps, dips and vegetables"/>
      <div><div className="eyebrow">Event catering</div>
        <h2>Bring everyone<br/><em>to the table.</em></h2>
        <p>From office lunches to birthday parties, choose a spread that fits your guest list.</p>
        <a className="cta" href="/catering">Plan your event <ArrowUpRight size={18}/></a>
      </div>
    </section>
    <About/>
    {reviews.length>0&&<section className="ck-reviews"><h2>From our guests</h2>{reviews.map(r=><blockquote key={r.id}>{r.quote}<cite>{r.name}</cite></blockquote>)}</section>}
  </main>
}
