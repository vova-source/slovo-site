'use strict';
((A)=>{
 function download(name,content,type){
  const a=document.createElement('a');a.download=name;
  a.href=URL.createObjectURL(new Blob([content],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
 }
 const xml=s=>A.safe(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'');
 function zip(files){
  const utf=s=>new TextEncoder().encode(s),le=(n,k=4)=>Array.from({length:k},(_,i)=>n>>>(8*i)&255),short=n=>le(n,2);
  const directory=[],parts=[];let offset=0;
  for(const [path,content] of Object.entries(files)){
   const name=utf(path),data=utf(content);
   let crc=-1;
   for(const b of data){crc^=b;for(let i=0;i<8;i++)crc=crc&1?0xedb88320^(crc>>>1):crc>>>1}
   const record=[20,0,0,8,0,0,0,0,33,0,...le(~crc),...le(data.length),...le(data.length),...short(name.length),0,0];
   const head=new Uint8Array([...le(0x04034b50),...record,...name]);
   parts.push(head,data);
   directory.push(...le(0x02014b50),20,0,...record,0,0,0,0,0,0,0,0,0,0,...le(offset),...name);
   offset+=head.length+data.length
  }
  const n=short(parts.length/2);
  return new Blob([...parts,new Uint8Array([...directory,...le(0x06054b50),0,0,0,0,...n,...n,...le(directory.length),...le(offset),0,0])])
 }
 const base='http://schemas.openxmlformats.org/',rel=(target,kind='officeDocument')=>'<Relationships xmlns="'+base+'package/2006/relationships"><Relationship Target="'+target+'" Type="'+base+'officeDocument/2006/relationships/'+kind+'" Id="rId1"/></Relationships>';
 const mime='application/vnd.openxmlformats-officedocument.';
 function pack(doc,content){
  const target=doc?'word/document.xml':'xl/workbook.xml',main=doc?'wordprocessingml.document':'spreadsheetml.sheet';
  const files={'[Content_Types].xml':'<Types xmlns="'+base+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/'+target+'" ContentType="'+mime+main+'.main+xml"/>'+(doc?'':'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+mime+'spreadsheetml.worksheet+xml"/>')+'</Types>','_rels/.rels':rel(target)};
  if(doc)files[target]='<w:document xmlns:w="'+base+'wordprocessingml/2006/main"><w:body>'+content.split('\n').map(line=>'<w:p><w:r><w:t xml:space="preserve">'+xml(line)+'</w:t></w:r></w:p>').join('')+'</w:body></w:document>';
  else{
   files[target]='<workbook xmlns="'+base+'spreadsheetml/2006/main" xmlns:r="'+base+'officeDocument/2006/relationships"><sheets><sheet name="Слово" sheetId="1" r:id="rId1"/></sheets></workbook>';
   files['xl/_rels/workbook.xml.rels']=rel('worksheets/sheet1.xml','worksheet');
   files['xl/worksheets/sheet1.xml']='<worksheet xmlns="'+base+'spreadsheetml/2006/main"><cols><col min="1" max="11" width="19" customWidth="1"/></cols><sheetData>'+content.map(row=>'<row>'+row.map(x=>typeof x==='number'?'<c><v>'+x+'</v></c>':'<c t="inlineStr"><is><t>'+xml(x)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>'
  }
  download(doc?'Сочинение.docx':'Слово.xlsx',zip(files),mime+main)
 }
 Object.assign(A,{download,exportSheet:rows=>pack(false,rows),word:s=>pack(true,s)})
})(School);
