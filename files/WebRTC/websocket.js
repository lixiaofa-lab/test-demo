// https://www.npmjs.com/package/ws?activeTab=readme

const {WebSocketServer} = require('ws')
const {createServer} = require('https')
const {readFileSync} = require('fs')

const server = createServer({
  cert: readFileSync('./cert/server.pem'),
  key: readFileSync('./cert/server.key')
});
const wss = new WebSocketServer({server});

// 在线人员
const groupOnlineMembers = new Set()

wss.on('connection', function connection(ws, request) {
  const _params = {}
  const params = request.url.substring(request.url.indexOf('?') + 1)
  params.split('&').forEach(item => {
    const t = item.split('=')
    _params[t[0]] = t[1]
  })

  const {id: currentUserId} = _params
  ws._userId = currentUserId

  ws.on('error', console.error);

  ws.on('close', e => {
    groupOnlineMembers.delete(currentUserId)
  })

  ws.on('message', function message(res) {
    const message = res.toString()
    console.log("message",message)
    const {code, data} = JSON.parse(message)
    if (code === 'offer') {
      const {targetId, offer} = data
      wss.clients.forEach(client => {
        if (client._userId === targetId) {
          const message = {
            code: 'offer',
            data: {
              fromId: currentUserId,
              offer
            }
          }
          client.send(JSON.stringify(message))
        }
      })
    } else if (code === 'answer') {
      // 转发answer
      const {targetId, answer} = data
      wss.clients.forEach(client => {
        if (client._userId === targetId) {
          const message = {
            code: 'answer',
            data: {
              fromId: currentUserId,
              answer
            }
          }
          client.send(JSON.stringify(message))
        }
      })
    } else if (code === 'icecandidate') {
      const {targetId, candidate} = data
      wss.clients.forEach(client => {
        if (client._userId === targetId) {
          const message = {
            code: 'icecandidate',
            data: {
              fromId: currentUserId,
              candidate
            }
          }
          client.send(JSON.stringify(message))
        }
      })
    } else if (code === 'join_group') {
      const { groupId } = data
      groupOnlineMembers.add(currentUserId)
      wss.clients.forEach(client => {
        if (groupOnlineMembers.has(client._userId) && client._userId !== currentUserId) {
          // 该用户在线
          const message = {
            code: 'join_group',
            data: {
              fromId: currentUserId
            }
          }
          client.send(JSON.stringify(message))
        }
      })
    }
  });

  const message = {
    code: 'connect_success',
    data: ''
  }
  ws.send(JSON.stringify(message));
});

server.listen(8080);