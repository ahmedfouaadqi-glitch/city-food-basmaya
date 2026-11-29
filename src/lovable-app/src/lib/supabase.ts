import { createClient } from "@supabase/supabase-js";
const url=import.meta.env.VITE_SUPABASE_URL as string|undefined;
const key=import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined;
const apiBase=(import.meta.env.VITE_CITY_FOOD_API_URL as string|undefined)||(url?`${url}/functions/v1/city-food-api`:"");
export const supabaseConfigured=Boolean(url&&key);
export const supabase=supabaseConfigured?createClient(url!,key!,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
export type Category={id:string;name_ar:string;name_en:string|null;slug:string;image_url:string|null;sort_order:number;is_active:boolean};
export type Product={id:string;category_id:string|null;name_ar:string;name_en:string|null;description_ar:string|null;image_url:string|null;image_path:string|null;price_iqd:number|null;large_price_iqd:number|null;base_price:number;is_available:boolean;is_featured:boolean;sort_order:number};
export type DeliveryArea={id:string;name_ar:string;city_section:string|null;delivery_fee:number;minimum_order:number;estimated_minutes:number|null};
export type CartLine={product:Product;size:"regular"|"large";quantity:number};
export type CheckoutInput={customerName:string;customerPhone:string;address:{buildingLetter:string;buildingNumber:string;apartmentNumber:string;deliveryAreaId:string;addressText:string;latitude?:number;longitude?:number};note:string;items:{productId:string;quantity:number;size:"regular"|"large"}[]};
export type CreatedOrder={ok:true;orderNumber:number;trackingToken:string;total:number};
async function api<T>(route:string,init:RequestInit={}):Promise<T>{if(!apiBase||!key)throw new Error("إعدادات خدمة الطلبات غير مكتملة");const session = supabase ? (await supabase.auth.getSession()).data.session : null;
const headers = new Headers(init.headers);
headers.set("apikey", key);
headers.set("Content-Type", "application/json");
if (session?.access_token) headers.set("Authorization", `Bearer ${session.access_token}`);
const res=await fetch(`${apiBase}/${route}`,{...init,headers});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(typeof data?.error==="string"?data.error:"تعذر إكمال الطلب");return data as T;}
export async function loadCatalog(){if(!supabase)throw new Error("إعدادات Supabase غير موجودة");const [c,p]=await Promise.all([supabase.from("city_food_categories").select("id,name_ar,name_en,slug,image_url,sort_order,is_active").eq("is_active",true).order("sort_order").order("id"),supabase.from("city_food_products").select("id,category_id,name_ar,name_en,description_ar,image_url,image_path,price_iqd,large_price_iqd,base_price,is_available,is_featured,sort_order").eq("is_available",true).order("sort_order").order("id")]);if(c.error)throw new Error(c.error.message);if(p.error)throw new Error(p.error.message);return{categories:(c.data??[]) as Category[],products:(p.data??[]) as Product[]};}
export async function loadDeliveryAreas(){const r=await api<{areas:DeliveryArea[]}>("delivery-areas",{method:"GET"});return r.areas??[];}
export async function createOrder(input:CheckoutInput){return api<CreatedOrder>("orders",{method:"POST",body:JSON.stringify(input)});}
export type TrackedOrder={order:{order_number:number;status:string;total_iqd:number;admin_note:string|null};items:{product_name_ar:string;quantity:number;line_total_iqd:number}[];events:{previous_status:string|null;new_status:string;reason:string|null;created_at:string}[]};
export async function trackOrder(orderNumber:number,trackingToken:string){return api<TrackedOrder>("track",{method:"POST",body:JSON.stringify({orderNumber,trackingToken})});}
export async function respondToModification(orderNumber:number,trackingToken:string,approve:boolean){return api<{ok:boolean;status:string}>("respond-modification",{method:"POST",body:JSON.stringify({orderNumber,trackingToken,approve})});}
