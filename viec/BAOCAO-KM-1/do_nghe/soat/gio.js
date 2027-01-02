const g=process.env.GIO;if(g){const D=Date,lech=D.parse(g)-D.now();class F extends D{constructor(...a){a.length?super(...a):super(D.now()+lech)}static now(){return D.now()+lech}}globalThis.Date=F}
