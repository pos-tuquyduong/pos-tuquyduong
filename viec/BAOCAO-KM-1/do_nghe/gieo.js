const {createClient}=require('/home/claude/goc/node_modules/@libsql/client');const c=createClient({url:'file:/home/claude/bt5/k.db'});
(async()=>{await c.execute('PRAGMA busy_timeout=8000');const P=(await c.execute("SELECT id,name,price FROM pos_products WHERE is_active=1 AND COALESCE(la_topping,0)=0")).rows;console.log(P.length);
await c.execute("UPDATE pos_products SET name='Trà dưỡng nhan thảo mộc hoa cúc mật ong đặc biệt' WHERE id="+P[1].id);
const G=[8,9,10,11,12,13,14,15,16,16,15,17,18,19,20,21,7,22];const now=Date.now()+7*36e5;let n=0;const st=[];
for(let d=0;d<62;d++){const ng=new Date(now-d*864e5).toISOString().slice(0,10);for(let i=0;i<14+(d%5)*2;i++){const g=G[(i*7+d)%G.length];const id=900000+(++n);const luc=`${ng}T${String(g).padStart(2,'0')}:${String((i*13)%60).padStart(2,'0')}:00`;if(d===0&&luc>new Date(now).toISOString().slice(0,19))continue;
const ds=[P[(i*i+d)%(P.length-1)]];if(i%3===0)ds.push(P[((i*i+d)+1)%(P.length-1)]);const tt=ds.map((p,j)=>({p,sl:1+((i+j)%2),t:0})).map(x=>({...x,t:x.sl*(Number(x.p.price)||30000)}));const s=tt.reduce((a,x)=>a+x.t,0);
st.push({sql:"INSERT INTO pos_orders (id,code,subtotal,total,payment_method,cash_amount,status,payment_status,created_by,created_at) VALUES (?,?,?,?,'cash',?,'completed','paid',?,?)",args:[id,'GX-'+n,s,s,s,['Hà','Trang','Minh'][i%3],luc]});
for(const x of tt)st.push({sql:"INSERT INTO pos_order_items (order_id,product_id,product_name,quantity,unit_price,total_price) VALUES (?,?,?,?,?,?)",args:[id,Number(x.p.id),x.p.name,x.sl,x.t/x.sl,x.t]})}}
for(let i=0;i<st.length;i+=300)await c.batch(st.slice(i,i+300),'write');console.log(st.length)})()
