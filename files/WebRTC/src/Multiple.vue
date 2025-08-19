<!--
  @Description: Multiple
  @Author: Mr.Li
  @E-mail: 
  @Date: 11/5/2023 11:47
-->

<template>
  <div class="container">
    <div ref="videoContainer">
      <video ref="localVideo" src="" autoplay></video>
    </div>
    <div>
      <button @click="handleJoin">join</button>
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
const videoContainer = ref()
let socket = null
let pcMap = new Map()
let localStream = null
const localVideo = ref()

function initWebsocket() {
  socket = new WebSocket(`wss://192.168.1.116:8080?id=${currentUserId}`)
  socket.onopen = e => {
    console.log('open_success')
  }

  socket.onmessage = e => {
    const message = e.data
    const { code, data } = JSON.parse(message)
    if (code === 'connect_success') {
      console.log('connect success')
    } else if (code === 'offer') {
      // 接收offer
      getOffer(data)
    } else if (code === 'answer') {
      // 接收answer
      getAnswer(data)
    } else if (code === 'icecandidate') {
      const { fromId, candidate } = data
      const pc = pcMap.get(fromId)
      pc.addIceCandidate(candidate)
    } else if (code === 'join_group') {
      const { fromId } = data
      sendOffer(fromId)
    }
  }

  socket.onerror = e => {
    console.error(e)
  }
}

initWebsocket()

async function handleJoin() {
  // localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
  localStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
  localVideo.value.srcObject = localStream
  const message = {
    code: 'join_group',
    data: {
      groupId: 1
    }
  }

  if (socket.readyState === 1) {
    socket.send(JSON.stringify(message));
  } else {
    //do something
  }
  // socket.send(JSON.stringify(message))
}

async function sendOffer(targetId) {
  const pc = new RTCPeerConnection({})
  pcMap.set(targetId, pc)
  localStream.getTracks().forEach(track => pc.addTrack(track, localStream))
  const video = document.createElement('video')
  video.autoplay = true
  videoContainer.value.appendChild(video)
  pc.addEventListener('track', e => {
    // 更新远程的视频
    video.srcObject = e.streams[0]
  })

  pc.addEventListener('icecandidate', e => {
    if (e.candidate) {
      const message = {
        code: 'icecandidate',
        data: {
          targetId,
          candidate: e.candidate
        }
      }
      socket.send(JSON.stringify(message))
    }
  })
  const description = await pc.createOffer()
  await pc.setLocalDescription(description)
  const message = {
    code: 'offer',
    data: {
      targetId,
      offer: description
    }
  }
  socket.send(JSON.stringify(message))
}

// 接收offer
async function getOffer({ fromId: targetId, offer }) {
  const pc = new RTCPeerConnection({})
  pcMap.set(targetId, pc)
  localStream.getTracks().forEach(track => pc.addTrack(track, localStream))
  const video = document.createElement('video')
  video.autoplay = true
  videoContainer.value.appendChild(video)
  pc.addEventListener('track', e => {
    // 更新远程的视频
    video.srcObject = e.streams[0]
  })

  pc.addEventListener('icecandidate', e => {
    if (e.candidate) {
      const message = {
        code: 'icecandidate',
        data: {
          targetId,
          candidate: e.candidate
        }
      }
      socket.send(JSON.stringify(message))
    }
  })
  await pc.setRemoteDescription(offer)
  const description = await pc.createAnswer()
  await pc.setLocalDescription(description)
  const message = {
    code: 'answer',
    data: {
      targetId,
      answer: description
    }
  }
  socket.send(JSON.stringify(message))
}

async function getAnswer({ fromId, answer }) {
  const pc = pcMap.get(fromId)
  await pc.setRemoteDescription(answer)
}
</script>

<style>
video {
  width: 500px;
  height: 400px;
  border: 1px dashed black;
}
</style>