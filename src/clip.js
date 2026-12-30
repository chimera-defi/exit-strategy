import {AudioBufferSource,BufferTarget,CanvasSource,Output,Mp4OutputFormat,WebMOutputFormat,canEncodeVideo,canEncodeAudio} from 'mediabunny'

const screen=()=>matchMedia('(orientation:portrait)').matches?[720,1280]:[1280,720]
const fps=30
export async function videoFormat(){
 if(!window.VideoEncoder||!window.AudioEncoder||!window.OfflineAudioContext)return
 const [width,height]=screen()
 const options={width,height,frameRate:fps,bitrate:5200000}
 const soundtrack={sampleRate:48000,numberOfChannels:2,bitrate:160000}
 for(const [video,audio,ext] of [['avc','aac','mp4'],['vp9','opus','webm'],['vp8','opus','webm']]){
  if(await canEncodeVideo(video,options)&&await canEncodeAudio(audio,soundtrack))return {video,audio,ext,width,height}
 }
}
export function download(buffer,ext,name='Exit-Strategy-'+Date.now()){
 const type=ext==='html'?'text/html;charset=utf-8':ext==='jpg'?'image/jpeg':'video/'+ext
 const url=URL.createObjectURL(new Blob([buffer],{type}))
 const link=document.createElement('a')
 link.href=url;link.download=name+'.'+ext
 document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}

export async function writeClip({env,paint,titles,player,audio,progress,signal}){
 const format=await videoFormat()
 if(!format)throw Error('No supported video encoder')
 const {ext,width,height}=format
 const canvas=document.createElement('canvas'),p=canvas.getContext('2d',{alpha:false})
 canvas.width=width;canvas.height=height
 const output=new Output({format:ext==='mp4'?new Mp4OutputFormat({fastStart:'in-memory'}):new WebMOutputFormat(),target:new BufferTarget()})
 const frames=new CanvasSource(canvas,{codec:format.video,bitrate:5200000,keyFrameInterval:1.6})
 const track=new AudioBufferSource({codec:format.audio,bitrate:160000})
 output.addVideoTrack(frames,{frameRate:fps})
 output.addAudioTrack(track)
 const duration=player.plan.length,n=Math.round(fps*duration)
 try{
  signal.throwIfAborted()
  await output.start()
  const mix=await audio.mixClip(player.cues,duration)
  signal.throwIfAborted()
  await track.add(mix)
  track.close()
  env.resize(width,height,1)
  for(let i=0;i<n;i++){
   signal.throwIfAborted()
   const pic=paint(i/fps)
   p.drawImage(env.renderer.domElement,0,0)
   p.drawImage(titles,0,0)
   await frames.add(i/fps,1/fps,{keyFrame:!i||pic.shot.start>(i-1)/fps&&pic.shot.start<=i/fps})
   if(i%3===0){
    progress(i/n)
    await new Promise(resolve=>requestAnimationFrame(resolve))
   }
  }
  frames.close()
  await output.finalize()
  signal.throwIfAborted()
  download(output.target.buffer,ext)
  return ext.toUpperCase()
 }finally{
  if(output.state==='started')await output.cancel()
 }
}
