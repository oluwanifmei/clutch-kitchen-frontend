import {useState} from 'react'
import {ArrowRight, ArrowUpRight, Utensils, ShoppingBag, Wallet, Bike, ChefHat,Shuffle} from 'lucide-react'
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

function Spotlight({available,controls}){
  const [pick,setPick]=useState(null)
  const dish=available.find(p=>p.id===pick)
  const others=available.filter(p=>p.id!==pick)
  function surprise(){
    setPick(others[Math.floor(Math.random()*others.length)].id)
  }
  return <div className="ck-spotlight">
    <div className="hero-plate">
      <img key={dish?.id??'hero'} src={dish?.image||'/5.jpg'} alt={dish?.name||'Two grilled shawarma wraps on a wooden board'} fetchPriority="high"/>
      <Seal/>
      <svg className="ck-glints" viewBox="0 0 82 78" aria-hidden="true">
        <path d="M36 5Q37 34 59 36Q37 38 36 67Q34 38 13 36Q34 34 36 5Z"/>
        <path d="M66 40Q67 56 80 57Q67 58 66 74Q65 58 53 57Q65 56 66 40Z"/>
        <path d="M9 1Q10 11 18 12Q10 13 9 23Q8 13 0 12Q8 11 9 1Z"/>
      </svg>
      {others.length>0&&<button className="ck-shuffle" onClick={surprise}><Shuffle size={17}/> Surprise me</button>}
    </div>
    <div aria-live="polite" aria-atomic="true">
      {dish&&<div className="ck-pick" key={dish.id}>
        <div><h3>{dish.name}</h3><b>{money(dish.price)}</b></div>
        {controls(dish.i)}
      </div>}
    </div>
  </div>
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
          <h1>BIG BITES.<br/><span>NO DULLING.<svg className="ck-stroke" viewBox="0 0 350 22" aria-hidden="true">
            <path pathLength="1" d="M4 17 Q126 -2 345 9 Q243 6 185 16"/>
          </svg></span></h1>
          <p>Grilled shawarma, spicy Indomie, golden toasties and warm puff-puff. Pick up a bite or let us bring it to you.</p>
          <div className="hero-links"><a className="cta" href="/menu">Order now <ArrowRight size={19}/></a><a href="/catering">Book catering <ArrowUpRight size={17}/></a></div>
        </div>
        <Spotlight available={available} controls={controls}/>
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
    <section className="noodle-feature">
      <img src="/indomie.jpg" alt="Indomie with a fried egg" loading="lazy"/>
      <div><div className="eyebrow">Spicy Indomie</div>
        <h2>Turn up <em>the heat.</em></h2>
        <p>Two packs of spicy Indomie with an egg. Pick your heat level and make it yours.</p>
        <a href="/menu#indomie" className="cta">Explore Indomie <ArrowRight size={18}/></a>
      </div>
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
