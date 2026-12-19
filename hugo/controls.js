// Order is the sprite frame order, including pressed states.
const hints={
  skate:{arrows:'4646'},plane:{pile:'460460'},mountain:{arrows:'448899'},
  lumberjack:{pile:'6446'},scuba:{pile:'86248624'},forest:{arrows:'88228'},
  icecavern:{pile:'82648264',slutpile:'1231231'},labyrinth:{pile:'4684',gulepile:'468'},
  witch:{pile:'48624862'},key:{knapper:'12369'},cliffhanger:{leftarrow:'444',rightarrow:'666',uparrow:'888'},
  magich:{pile:'1231231'},sledge:{pile:'82456824568'},balloon:{pile:'48620486204'},
  snowboard:{pile:'45604560'},parachute:{pile:'465465'},stones:{hugopile:'460460'},
  swamp:{arrows:'8822'},minetrack:{arrows:'446622'},nimbus:{objbuttons:'445566'},
  dolmen:{buttons:'0 234 6 89','buttons-hi':'0 234 6 89'},logbridge:{buttons:'886622','buttons-alt':'886622'},
  applejack:{key_left:'44',key_right:'66'},gifts:{key_left:'44',key_right:'66'}
}
const codes={'←':'ArrowLeft','→':'ArrowRight','↑':'ArrowUp','↓':'ArrowDown','Пробел':'Space',Enter:'Enter'}
const digits={'4':'ArrowLeft','6':'ArrowRight','8':'ArrowUp','2':'ArrowDown'}
export function controls(game,canvas,active,press,release){
  const targets=[]
  function register(file,index,img,dx,dy,clip){
    if(!img?.w)return
    const x=dx+img.x,y=dy+img.y
    function add(code,left=x,width=img.w){
      const x0=Math.max(left,clip?.[0]??0),x1=Math.min(left+width,clip?.[2]??320)
      const y0=Math.max(y,clip?.[1]??0),y1=Math.min(y+img.h,clip?.[3]??240)
      if(x1>x0&&y1>y0)targets.push({code,x0,x1,y0,y1})
    }
    if(game==='train'&&file==='hugopile'){
      // The engine clips a 35px cell from a horizontal strip of four poses.
      for(let i=0;i<4;i++)add(i%2?'ArrowRight':'ArrowLeft',x+i*35,35)
      return
    }
    const n=hints[game]?.[file]?.[index]
    const numeric=file==='knapper'||file==='slutpile'||game==='magich'
    if(n&&n!==' ')add(!numeric&&digits[n]||'Digit'+n)
  }
  function hit(e){
    if(!active())return
    const rect=canvas.getBoundingClientRect()
    const x=(e.clientX-rect.left)*320/rect.width,y=(e.clientY-rect.top)*240/rect.height
    return targets.findLast(t=>x>=t.x0&&x<t.x1&&y>=t.y0&&y<t.y1)?.code
  }
  const pointers=new Map()
  function bind(el,identify){
    el.onpointerdown=e=>{
      if(e.button!==0)return
      const code=identify(e)
      if(!code||!active())return
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId,code)
      el.classList.add('pressed')
      press(code)
    }
    el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
      const code=pointers.get(e.pointerId)
      if(!code)return
      pointers.delete(e.pointerId)
      el.classList.remove('pressed')
      release(code)
    }
  }
  bind(canvas,hit)
  canvas.onpointermove=e=>{canvas.style.cursor=hit(e)?'pointer':''}
  function keypad(){
    for(const label of document.querySelectorAll('.keys kbd')){
      const name=label.textContent
      if(name==='Пробел'){
        const group=document.createElement('span')
        group.className='pause-key'
        label.before(group)
        group.append(label,label.nextSibling)
      }
      const range=name.match(/^1–(\d)$/)
      const names=range?Array.from({length:+range[1]},(_,i)=>String(i+1)):[name]
      label.replaceWith(...names.map(text=>{
        const button=document.createElement('button')
        button.type='button'
        button.className='control'
        const code=codes[text]||'Digit'+text
        // Keep the TV number beside its direction, including the two separate
        // lift commands and the diagonal shortcut in Mountain.
        const arrow=game==='parachute'&&text==='5'?'↑':game==='mountain'&&text==='9'?'↗':
          game==='dolmen'&&text==='9'?'⇧':game==='dolmen'&&text==='3'?'⇩':''
        const digit=Object.keys(digits).find(n=>digits[n]===code)
        button.textContent=arrow||text
        button.dataset.code=code
        if(arrow||digit){
          const number=arrow?text:digit
          button.dataset.number=number
          button.title=(arrow||text)+' · '+number+(game==='mountain'&&text==='9'?' или →':'')
          button.setAttribute('aria-label',button.title)
        }
        bind(button,()=>code)
        button.onclick=e=>{
          if(e.detail===0&&active()){press(code);release(code)}
        }
        return button
      }))
    }
  }
  return {register,keypad,reset(){targets.length=0;canvas.style.cursor=''}}
}