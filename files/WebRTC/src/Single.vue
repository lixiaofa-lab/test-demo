<!--
  @Description: Single
  @Author: Mr.Li
  @E-mail: 
  @Date: 11/5/2023 10:20
-->
<template>
<div class="container">
  <div>
    <video ref="localVideo" autoplay></video>
    <video ref="remoteVideo" autoplay></video>
  </div>
  <div>
    <button @click="handleStart">start</button>
  </div>
  <div>
    <input v-model="targetId" type="text">
    <button @click="handleCall">call</button>
  </div>
</div>
</template>

<script setup>
import { ref } from 'vue'

const params = location.href.substring(location.href.indexOf('?') + 1)
const _params = {}
params.split('&').forEach(item => {
  const t = item.split('=')
  _params[t[0]] = t[1]
})

const { id: currentUserId } = _params

const localVideo = ref()
const remoteVideo = ref()
let localStream = null
let socket = null
const targetId = ref(null)
let pc = null

async function handleStart(){
  localStream = await navigator.mediaDevices.getUserMedia({video: true, audio: true})
  localVideo.value.srcObject = localStream
}

function initWebsocket(){
  socket = new WebSocket(`wss://192.168.1.8:8080?id=${currentUserId}`)
  socket.onopen = e => {
    console.log('open_success')
  }

  socket.onmessage = e => {
    const message  = e.data
    const { code, data } = JSON.parse(message)
    if(code === 'connect_success'){
      console.log('connect success')
    }else if(code === 'offer'){
      // 接收offer
      getOffer(data)
    }else if(code === 'answer'){
      // 接收answer
      getAnswer(data)
    }else if(code === 'icecandidate'){
      const { fromId, candidate } = data
      pc.addIceCandidate(candidate)
    }
  }

  socket.onerror = e => {
    console.error(e.data)
  }
}

initWebsocket()

// ====== 发送方 ======= //
function handleCall(){
  pc = new RTCPeerConnection({})
  localStream.getTracks().forEach(track => pc.addTrack(track, localStream))
  pc.addEventListener('track', e => {
    remoteVideo.value.srcObject = e.streams[0]
  })
  pc.addEventListener('icecandidate', e => {
    if(e.candidate){
      // 内网穿透
      const message = {
        code: 'icecandidate',
        data: {
          targetId: targetId.value,
          candidate: e.candidate
        }
      }
      socket.send(JSON.stringify(message))
    }
  })
  sendOffer()
}

async function sendOffer(){
  const description = await pc.createOffer()
  pc.setLocalDescription(description)
  const message = {
    code: 'offer',
    data: {
      targetId: targetId.value,
      offer: description
    }
  }
  socket.send(JSON.stringify(message))
}

function getAnswer({fromId, answer}){
  pc.setRemoteDescription(answer)
}


// ====== 接收方 ======= //
function getOffer({fromId, offer}){
  pc = new RTCPeerConnection({})
  localStream.getTracks().forEach(track => pc.addTrack(track, localStream))
  pc.addEventListener('track', e => {
    remoteVideo.value.srcObject = e.streams[0]
  })
  pc.addEventListener('icecandidate', e => {
    if(e.candidate){
      // 内网穿透
      const message = {
        code: 'icecandidate',
        data: {
          targetId: fromId,
          candidate: e.candidate
        }
      }
      socket.send(JSON.stringify(message))
    }
  })
  pc.setRemoteDescription(offer)
  sendAnswer(fromId)
}

async function sendAnswer(targetId){
  const description =  await pc.createAnswer()
  pc.setLocalDescription(description)
  const message = {
    code: 'answer',
    data: {
      targetId,
      answer: description
    }
  }
  socket.send(JSON.stringify(message))
}
</script>

<style scoped>
video {
  width: 500px;
  height: 400px;
  border: 1px dashed black;
}
</style>