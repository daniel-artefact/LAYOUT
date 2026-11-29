const core=require('./core.js'), fs=require('fs');
const D={'arte-udh-tw':JSON.parse(fs.readFileSync('dropout_min.json'))};
const s=JSON.parse(JSON.stringify(core.DEFAULT_STATE));
const m=core.buildModel(s,D);
console.log('bbox',m.bbox); console.log(m.checks);
const g=m.tire; console.log('tire',g);
for (const p of ['letter','tabloid','single']){const pdf=core.makePDF(m,p,'CHAINSTAY LAYOUT','test Ø38'); fs.writeFileSync('out_'+p+'.pdf',Buffer.from(pdf.data,'latin1')); console.log(p,pdf.pages,pdf.layout.cols,pdf.layout.rows,pdf.data.length);}
// 148 + road + sram 2x
const s2=Object.assign({},s,{old:148,tkd:0,tw:35,tod:690,dt:'sram12-2x',ring:4,bbW:85,bbOD:50}); const m2=core.buildModel(s2,D); console.log(m2.checks);
const s3=Object.assign({},s,{dimplesD:[{s:330,dia:500,depth:6,edge:'in'},{s:340,dia:300,depth:4,edge:'out'}]}); const m3=core.buildModel(s3,D);
console.log('dimples', JSON.stringify(m3.stays.drive.dimples.map(q=>({leg:q.leg,a:+q.a.toFixed(1),x:+q.x.toFixed(1),y:+q.y.toFixed(1),order:q.order}))));
