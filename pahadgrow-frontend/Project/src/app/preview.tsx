import {useState, useRef} from 'react';
import type {Product} from '../api';
import {ShoppingCart, X} from 'lucide-react';

function sample(slug:string,name:string,category:string,location:string,sellerName:string,price:number,unit:string,photo:string,description:string,stock:number):Product {
  return {id:'sample-'+slug,name,category,location,sellerName,price,unit,description,stock,
    images:['https://images.unsplash.com/photo-'+photo+'?auto=format&fit=crop&w=850&q=82'],
    tags:[location,category],sellerId:'sample-'+slug,sellerVillage:location+', Uttarakhand',
    rating:0,reviewCount:0,originalPrice:price,sold:0,status:'demo',createdAt:''};
}

export const samples = [
  sample('apple','Mukteshwar Red Apples','fruits','Mukteshwar','Negi Orchards',180,'kg','1560806887-1e4cd0b6cbd6','Crisp, sweet apples with a lightly tart finish. Each kilo contains around six to eight medium apples.',26),
  sample('honey','Wildflower Honey','honey','Chamoli','Bisht Apiary',395,'500 g','1605880980331-20a711b27338','A floral honey for tea, toast and curd. Store the jar at room temperature. Natural crystals may form over time.',14),
  sample('mint','Fresh Pudina','herbs','Bhimtal','Mehra Farms',30,'100 g','1639860889783-bdf0b2a786a8','Fragrant mint leaves for green chutney and summer drinks. Wrap in a damp cloth and refrigerate.',18),
  sample('rice','Doon Basmati Rice','crops','Dehradun','Doon Valley Grains',165,'kg','1586201375761-83865001e31c','Long, aromatic grains for pulao or everyday dal chawal. Rinse and soak for twenty minutes before cooking.',42),
  sample('berry','Hill Strawberries','fruits','Ramgarh','Joshi Orchard',145,'250 g','1464965911861-746a04b4bca6','A punnet of sweet, tangy berries. Refrigerate on arrival and rinse just before eating.',9),
  sample('milk','Fresh Cow Milk','dairy','Haldwani','Valley Dairy',68,'litre','1563636619-e9143da7973b','Pasteurised whole milk in a one-litre pack for tea, curd and everyday cooking. Keep refrigerated.',21),
  sample('walnut','Kumaon Walnuts','nuts','Bageshwar','Karki Farms',245,'250 g','1634381328253-b160375ef491','In-shell walnuts with a rich, buttery flavour. Crack just before serving and keep away from moisture.',17),
  sample('pear','Green Hill Pears','fruits','Nainital','Rawat Orchards',135,'kg','1601876814226-443511d81ddc','Firm, juicy pears for snacking or salads. Leave on the counter to soften for a day or two.',16),
  sample('tomato','Vine Tomatoes','vegetables','Ranikhet','Bora Farms',65,'kg','1741517287380-cf3a9ef75be1','Bright red tomatoes for chutney, curries or a simple salad. Packed in one-kilo lots.',24),
  sample('basil','Sweet Basil','herbs','Almora','Hilltop Herbs',45,'50 g','1629157247277-48f870757026','Tender basil leaves with a peppery aroma. Tear into salads or stir through pasta just before serving.',12)
];
export const isSample=(id:string)=>samples.some(p=>p.id===id);
type Counts=Record<string,number>;
function read(key:string):Counts {
  try {return JSON.parse(localStorage.getItem('pg-preview-'+key)||'{}')||{}} catch {return {}}
}
function save(key:string,value:Counts){
  try {localStorage.setItem('pg-preview-'+key,JSON.stringify(value))} catch {}
}
export function usePreview(){
  const [cart,setCart]=useState(()=>read('cart'));
  const [saved,setSaved]=useState(()=>read('saved'));
  const dialog=useRef<HTMLDialogElement>(null);
  function toggle(id:string){
    const next={...saved,[id]:saved[id]?0:1};
    setSaved(next); save('saved',next);
    return !!next[id];
  }
  function change(p:Product,delta:number){
    const next={...cart,[p.id]:Math.max(0,Math.min(p.stock,(cart[p.id]||0)+delta))};
    setCart(next); save('cart',next);
  }
  function add(id:string,n:number){
    const p=samples.find(item=>item.id===id);
    if(p){change(p,n);dialog.current?.showModal()}
  }
  const rows=samples.filter(p=>cart[p.id]>0);
  const panel=<>
    <button onClick={()=>dialog.current?.showModal()} className="flex items-center gap-2 text-primary font-semibold py-2"><ShoppingCart size={18}/> Demo cart ({rows.reduce((a,p)=>a+cart[p.id],0)})</button>
    <dialog ref={dialog} className="m-auto rounded-2xl p-5 bg-white text-foreground shadow-xl backdrop:bg-black/40 w-full max-w-md">
      <div className="flex items-center justify-between mb-4"><h2 className="text-xl font-semibold">Demo cart</h2><button aria-label="Close cart" onClick={()=>dialog.current?.close()}><X/></button></div>
      {rows.length===0 && <p>Your cart is empty.</p>}
      {rows.map(p=><div key={p.id} className="flex gap-3 items-center py-3 border-b border-border">
        <img src={p.images[0]} alt="" className="w-16 h-16 rounded-lg object-cover"/>
        <div className="flex-1"><strong>{p.name}</strong><p className="text-sm">₹{p.price} / {p.unit}</p>
        <div className="flex items-center gap-2"><button className="p-2" aria-label="Decrease quantity" onClick={()=>change(p,-1)}>−</button>{cart[p.id]}<button className="p-2" aria-label="Increase quantity" disabled={cart[p.id]>=p.stock} onClick={()=>change(p,1)}>+</button>
        <button className="text-xs underline" onClick={()=>change(p,-cart[p.id])}>Remove</button></div></div>
        <strong>₹{cart[p.id]*p.price}</strong></div>)}
      <p className="font-semibold my-4">Subtotal · ₹{rows.reduce((a,p)=>a+cart[p.id]*p.price,0)}</p>
      <p className="text-sm text-muted-foreground">Sample items are for preview only. No payment or order will be placed.</p>
      <button onClick={()=>dialog.current?.close()} className="w-full bg-primary text-white rounded-lg py-3 mt-4">Continue browsing</button>
    </dialog>
  </>;
  return {add,toggle,saved,panel};
}
