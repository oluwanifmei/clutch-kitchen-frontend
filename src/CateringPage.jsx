import {api} from './store'
import {useRef,useState,useEffect} from 'react'
import {ArrowRight,ArrowDownRight,ChevronLeft,ChevronRight,Copy,X,Minus,Plus,Users} from 'lucide-react'
import './catering.css'

export const packages=[
  ['The lunch break','Office lunches','Chicken shawarma, toasted egg sandwiches and a sweet finish of puff-puff.',10,22],
  ['The birthday spread','Birthday parties','A mix of chicken and double beef wraps with puff-puff to share.',25,3],
  ['The big gathering','Large celebrations','Shawarma, toasties and trays of puff-puff with portions tailored to your crowd.',50,33]
]
const photos=[[10,'Chicken shawarma'],[22,'Egg & cheese toast'],[33,'Golden puff-puff'],[3,'Double beef shawarma'],[5,'Grilled wraps']]
const custom='Build your own'
function today(){
  const d=new Date()
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}

function Gallery(){
  const viewer=useRef(null)
  const [index,setIndex]=useState(0)
  const [photo,name]=photos[index]
  function move(by){setIndex(i=>(i+by+photos.length)%photos.length)}
  return <section className="food-gallery">
    <h2>FROM THE KITCHEN<span>.</span></h2>
    <p>Sample photography · Select a dish for a closer look.</p>
    <div className="photo-grid">{photos.map(([id,title],i)=>
      <button key={id} aria-label={title} onClick={()=>{setIndex(i);viewer.current.showModal()}}>
        <img loading="lazy" src={'/'+id+'.jpg'} alt={title}/><Plus size={18}/>
      </button>)}</div>
    <dialog ref={viewer} aria-label="Food gallery" onKeyDown={e=>{
      if(e.key==='ArrowLeft')move(-1)
      if(e.key==='ArrowRight')move(1)
    }}>
      <button className="gallery-close" aria-label="Close gallery" onClick={()=>viewer.current.close()}><X/></button>
      <img src={'/'+photo+'.jpg'} alt={name}/>
      <div><button aria-label="Previous photo" onClick={()=>move(-1)}><ChevronLeft/></button>
        <b aria-live="polite">{name}</b>
        <button aria-label="Next photo" onClick={()=>move(1)}><ChevronRight/></button></div>
    </dialog>
  </section>
}

export default function CateringPage(){
  const [choice,choose]=useState(custom)
  const [guests,setGuests]=useState('25')
  const [draft,setDraft]=useState('')
  const [notice,setNotice]=useState('')
  const preview=useRef(null)
  const signature=JSON.stringify(packages)
  useEffect(()=>{
    if(choice!==custom&&!packages.some(p=>p[0]===choice))choose(custom)
    if(preview.current?.open){preview.current.close();setPayload(null)}
  },[signature])
  const [payload,setPayload]=useState(null)
  const [sending,setSending]=useState(false)
  async function send(){
    setSending(true)
    try{
      const result=await api('catering-requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
      setNotice('Request received · '+result.reference+'. The kitchen must confirm availability.')
      setPayload(null)
    }catch{setNotice('Submission unavailable. Check the details or copy the request.')}
    finally{setSending(false)}
  }
  function prepare(e){
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    setPayload(Object.fromEntries(data))
    const lines=Array.from(data).filter(([,value])=>value.trim()).map(([key,value])=>key+': '+value.trim())
    setDraft(['Hello Clutch Kitchen, could you confirm availability and send a catering quote?',...lines].join('\n'))
    setNotice('')
    preview.current.showModal()
  }
  async function copy(){
    try{
      await navigator.clipboard.writeText(draft)
      setNotice('Copied. Paste it into your conversation with Clutch Kitchen.')
    }catch{setNotice('Select the message above and copy it manually.')}
  }
  return <main id="top" className="events">
    <div className="event-hero"><section>
      <div className="label">✦　CLUTCH KITCHEN CATERING</div>
      <h1>FEED THE<br/><span>WHOLE CREW.</span></h1>
      <p>From a team lunch to a packed party, put together a menu for your guests.</p>
      <a className="cta" href="#packages">Explore packages <ArrowDownRight/></a>
      <a className="direct" href="#quote">Request a quote</a>
    </section></div>
    <section id="packages">
      <h2>EVENT PACKAGES<span>.</span></h2>
      <p>Menus with suggested guest counts. Adjust the numbers to suit your event.</p>
      <div className="package-grid">{packages.map(([name,type,desc,count,image])=>
        <div key={name} className="package">
          <img src={'/'+image+'.jpg'} alt=""/>
          <div><small><Users size={16}/>{count} guests · {type}</small>
          <h3>{name}</h3><p>{desc}</p>
          <a href="#quote" onClick={()=>{choose(name);setGuests(String(count))}}>Choose package <ArrowRight size={18}/></a></div>
        </div>)}</div>
    </section>
    <Gallery/>
    <div className="quote-wrap"><section id="quote">
      <div><div className="label">✦　YOUR EVENT</div><h2>LET’S PLAN<br/><span>YOUR SPREAD.</span></h2>
        <p>Share your guest count, date and venue so the kitchen can price your menu.</p>
        <p>Review your request before sending it. A quote request does not reserve a date.</p>
      </div>
      <form onSubmit={prepare}>
        <label>Package<select name="Package" value={choice} onChange={e=>choose(e.target.value)}>
          {[custom,...packages.map(p=>p[0])].map(n=><option key={n}>{n}</option>)}
        </select></label>
        <div>Guests<div className="guest-count">
          <button type="button" aria-label="One fewer guest" disabled={Number(guests)<=1} onClick={()=>setGuests(String(Number(guests)-1))}><Minus size={18}/></button>
          <input aria-label="Guests" required name="Guests" type="number" min="1" step="1" value={guests} onChange={e=>setGuests(e.target.value)}/>
          <button type="button" aria-label="One more guest" onClick={()=>setGuests(String(Number(guests)+1))}><Plus size={18}/></button>
        </div></div>
        <label>Event date<input required type="date" min={today()} name="Date" onFocus={e=>e.target.min=today()}/></label>
        <label>Event type<input name="Event" placeholder="Birthday, office lunch…" required pattern=".*\S.*"/></label>
        <label className="wide">Venue or area<input name="Location" required pattern=".*\S.*" placeholder="Neighbourhood, city or venue"/></label>
        <label>Full name<input name="Name" autoComplete="name" required pattern=".*\S.*"/></label>
        <label>Phone number<input name="Phone" type="tel" autoComplete="tel" required pattern="(?:0|\+234)\s*[789](?:\s*\d){9}" title="Nigerian mobile number e.g. 08012345678" placeholder="0801 234 5678"/></label>
        <label className="wide">Menu preferences and notes (optional)<textarea name="Notes" placeholder="Dishes, dietary needs, serving time or budget"/></label>
        <button className="cta wide">Review quote request <ArrowRight size={18}/></button>
      </form>
      <dialog ref={preview} aria-label="Quote request">
        <button aria-label="Edit request" className="float-right" onClick={()=>preview.current.close()}><X/></button>
        <h3>Quote request</h3>
        <p className="whitespace-pre-wrap break-words">{draft}</p>
        <small>Sending shares your contact and event details with the kitchen.</small>
        {payload&&<button className="cta" disabled={sending} onClick={send}>Send request</button>}<button onClick={copy}><Copy size={18}/> Copy request</button>
        <div role="status">{notice}</div>
      </dialog>
    </section></div>
  </main>
}
