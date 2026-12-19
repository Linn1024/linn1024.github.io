// Russian dialogue. Keep controller ticks and stop commands intact. Only the
// presentation time of these non-interactive speaking sections changes.
// [number of controller ticks, milliseconds per tick]
const timing={
 '020-01':[85,24],  // 17 poses before the mouth closes
 '020-11':[115,23],
 '020-12':[115,23],
 '020-14':[250,23],
 '028-06b':[43,73],
 '028-11a':[51,82]
}
// The two beaver takes fit the other take's mouth track. The victory WAV
// is identical in Skate and Labyrinth, but only Skate includes the last line.
// [sprite, OOS source, ms per pose]
const mouths={
 '028-06a':['death-by-beaver-log-speak','028-06b',110],
 '028-06b':['death-by-beaver-log-speak','028-06a',130],
 '001-17':['hugosync','011-07',110]
}
export function dialogue(file,sync){
 const rate=timing[file],mouth=mouths[file]
 if(!rate&&!mouth)return null
 let tick=0,age=0
 return {
  file,
  interval(ms){return rate&&tick<rate[0]?rate[1]:ms},
  advance(ms){age+=this.interval(ms);tick++},
  pose(){
   if(!mouth)return null
   const [sprite,source,step]=mouth
   const track=sync?.[source]
   if(!track)return null
   return [sprite,track[Math.min(track.length-1,Math.floor(age/step))]-1]
  }
 }
}
