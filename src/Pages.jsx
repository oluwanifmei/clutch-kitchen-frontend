import {useState,useEffect} from 'react'
import {api,config} from './store'
import {money} from './MenuPage'

export function Architecture(){
  const [zoom,setZoom]=useState(false)
  return <main id="top" className="blueprint">
    <div><a href="/">← Storefront</a><button onClick={()=>setZoom(!zoom)}>{zoom?'Fit drawing':'Zoom in'}</button></div>
    <div className="drawing"><img style={{minWidth:zoom?'1200px':0}} src="/architecture.jpg" alt="Clutch Kitchen architecture. Customer and admin pages call an Express API connected to Supabase PostgreSQL, Paystack and notification services."/></div>
    <p>Target architecture · The diagram includes planned integrations.</p>
  </main>
}
export function About(){
  const info=config.profile||{}
  const whatsapp=info.public_whatsapp?.replace(/^\+/,'').replace(/^0/,'234')
  return <section id="about">
    <div><small>ABOUT CLUTCH KITCHEN</small><h2>FROM ONE BITE<br/>TO A FULL HOUSE<span>.</span></h2></div>
    <div><p>{info.story||'We make shawarma, toasties and small chops for everyday meals and events. Choose your fillings, build a bag or plan a spread for your guests.'}</p>
    <h3>Contact the kitchen</h3>
    <dl className="contact-list">{[['Pickup location',info.location],['Opening hours',info.opening_hours],['Delivery areas',info.service_areas]].map(([label,value])=>value&&<div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="contact-actions">
      {info.public_phone&&<a href={'tel:'+info.public_phone}>{info.public_phone}</a>}
      {whatsapp&&<a href={'https://wa.me/'+whatsapp} target="_blank" rel="noreferrer">Chat on WhatsApp ↗</a>}
      {!whatsapp&&!info.public_phone&&<p>Planning a gathering? Send us your guest count and event date for a quote.</p>}
    </div>
    <a href="/catering#quote" className="cta">Request a quote →</a></div>
  </section>
}
export function PaymentResult({reference}){
  const [order,set]=useState()
  useEffect(()=>{
    let active=true
    async function check(){
      try{const data=await api('orders/'+encodeURIComponent(reference));if(active){
        set(data)
        const key='ck-checkout:'+reference
        if(data.payment_status==='paid'&&sessionStorage.getItem(key)&&sessionStorage.getItem(key)===sessionStorage.getItem('ck-bag')){
          sessionStorage.removeItem(key)
          sessionStorage.removeItem('ck-bag')
          location.reload()
        }
      }}
      catch{if(active)set(null)}
    }
    check()
    const timer=setInterval(check,15000)
    return ()=>{active=false;clearInterval(timer)}
  },[reference])
  return <main id="top" className="checkout"><section className="empty">
    <small>PAYSTACK TEST ORDER</small>
    <h2>{order===null?'Status unavailable':order?.payment_status==='paid'?order.status.replaceAll('_',' ').toUpperCase():'Awaiting verification'}</h2>
    <div className="break-all">{reference}</div>
    {order&&<div>{money(order.total)} · {order.type} · {order.status.replaceAll('_',' ')}</div>}
    <p role="status">{order?.payment_status==='paid'?'Payment verified.':'Payment has not yet been confirmed.'} This page refreshes automatically.</p>
    <a href="/menu">Return to menu</a></section></main>
}
