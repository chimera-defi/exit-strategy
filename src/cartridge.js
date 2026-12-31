// Build a standalone copy from the original release template. Nothing from
// the live DOM tree, saved photos or connected-world passport is serialized.
export function cartridge(layout,art,style,engine,code=''){
 if(code){
  if(!/^ES[269]-[a-z0-9]{1,3}-[A-Za-z0-9_-]+$/.test(code))throw new Error('Bad invitation')
  layout=layout.replace('<body ','<body data-invitation="'+code+'" ')
 }
 return layout.replace('COVER_ART',()=>art)
  .replace('/* STYLES */',()=>style)
  .replace('/* GAME */',()=>engine)
}
