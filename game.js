// Same topology as the blackjack multiplayer sim: star, with the table
// creator as host. The host holds the only authoritative state and
// broadcasts public state (names, phase, round) to everyone. Each player's
// word is private, so it's sent point-to-point instead of broadcast.

let peer = null;
let isHost = false;
let selfId = null;
let myName = '';
let hostConn = null; // client-side: connection to the host
let connections = {}; // host-side: peerId -> DataConnection

let game = null; // host-side authoritative state
let myWord = null; // this browser's word for the current round

function makeRoomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function hostInit(name) {
  game = {
    hostId: selfId,
    round: 0,
    phase: 'lobby', // lobby | round-active
    players: [{ id: selfId, name }],
    usedWords: [],
  };
}

function hostHandleMessage(peerId, msg) {
  if (msg.type === 'join') {
    if (!game.players.find((p) => p.id === peerId)) {
      game.players.push({ id: peerId, name: msg.name });
    }
    broadcastState();
  }
}

function hostStartRound() {
  if (game.players.length < 3) {
    setStatus('Need at least 3 players to start.');
    return;
  }
  game.round += 1;
  game.phase = 'round-active';

  const commonWord = pickRoundWord(game.usedWords);
  game.usedWords.push(commonWord);
  if (game.usedWords.length >= WORDS.length) game.usedWords = [];
  const impostor = game.players[Math.floor(Math.random() * game.players.length)];

  game.players.forEach((p) => {
    const word = p.id === impostor.id ? null : commonWord;
    if (p.id === selfId) {
      myWord = word;
    } else if (connections[p.id]) {
      connections[p.id].send({ type: 'word', word });
    }
  });

  broadcastState();
  renderRound();
}

// Public state only — never includes anyone's word or who the impostor is.
function broadcastState() {
  const publicState = {
    type: 'state',
    hostId: game.hostId,
    round: game.round,
    phase: game.phase,
    players: game.players.map((p) => ({ id: p.id, name: p.name })),
  };
  Object.values(connections).forEach((conn) => conn.send(publicState));
  renderLobby(publicState);
}

function createTable() {
  myName = (document.getElementById('player-name').value || 'Player').trim();
  const roomCode = (document.getElementById('room-code-input').value || makeRoomCode()).trim();

  setStatus('Opening table…');
  peer = new Peer(roomCode);

  peer.on('open', (id) => {
    selfId = id;
    isHost = true;
    hostInit(myName);
    enterTable(id);
    renderLobby({ hostId: game.hostId, round: 0, phase: 'lobby', players: game.players });
  });

  peer.on('connection', (conn) => {
    connections[conn.peer] = conn;
    conn.on('data', (msg) => hostHandleMessage(conn.peer, msg));
    conn.on('close', () => {
      delete connections[conn.peer];
      game.players = game.players.filter((p) => p.id !== conn.peer);
      broadcastState();
    });
  });

  peer.on('error', (err) => {
    setStatus('Error: ' + err.type + ' — try a different room code.');
  });
}

function joinTable() {
  myName = (document.getElementById('player-name').value || 'Player').trim();
  const roomCode = (document.getElementById('room-code-input').value || '').trim();
  if (!roomCode) {
    setStatus('Enter the room code to join.');
    return;
  }

  setStatus('Connecting…');
  peer = new Peer();

  peer.on('open', (id) => {
    selfId = id;
    isHost = false;
    hostConn = peer.connect(roomCode, { reliable: true });

    hostConn.on('open', () => {
      hostConn.send({ type: 'join', name: myName });
      enterTable(roomCode);
    });

    hostConn.on('data', (msg) => {
      if (msg.type === 'state') renderLobby(msg);
      else if (msg.type === 'word') { myWord = msg.word; renderRound(); }
    });

    hostConn.on('close', () => {
      leaveTable(true);
    });
  });

  peer.on('error', (err) => {
    setStatus('Error: ' + err.type + ' — check the room code and try again.');
  });
}

function leaveTable(hostClosed) {
  try { if (hostConn) hostConn.close(); } catch (e) { /* already closed */ }
  try { if (peer) peer.destroy(); } catch (e) { /* already gone */ }
  peer = null; hostConn = null; connections = {}; game = null; isHost = false;
  selfId = null; myWord = null;

  document.getElementById('table-wrap').classList.add('hidden');
  document.getElementById('lobby-panel').classList.remove('hidden');
  document.getElementById('round-area').classList.add('hidden');
  if (!hostClosed) document.getElementById('lobby-status').textContent = '';
  else setStatus('Host left — table closed.');
}

function enterTable(roomCode) {
  document.getElementById('lobby-panel').classList.add('hidden');
  document.getElementById('table-wrap').classList.remove('hidden');
  document.getElementById('room-code-display').textContent = roomCode;
  document.getElementById('connection-status').textContent = isHost ? 'Hosting' : 'Connected';
  document.getElementById('host-start-btn').classList.toggle('hidden', !isHost);
  document.getElementById('waiting-note').classList.toggle('hidden', isHost);
}

function renderLobby(state) {
  const list = document.getElementById('player-list');
  list.innerHTML = '';
  state.players.forEach((p) => {
    const li = document.createElement('li');
    li.textContent = p.name + (p.id === state.hostId ? ' (host)' : '');
    list.appendChild(li);
  });

  const roundArea = document.getElementById('round-area');
  const waitingNote = document.getElementById('waiting-note');
  if (state.phase === 'round-active') {
    document.getElementById('round-label').textContent = 'Round ' + state.round;
    roundArea.classList.remove('hidden');
    if (!isHost) waitingNote.classList.add('hidden');
  } else if (!isHost) {
    waitingNote.textContent = 'Waiting for the host to start the round…';
    waitingNote.classList.remove('hidden');
  }

  if (isHost && state.phase !== 'round-active') {
    document.getElementById('host-start-btn').textContent = 'Start Round';
  } else if (isHost) {
    document.getElementById('host-start-btn').textContent = 'New Round';
  }
}

function renderRound() {
  const isImpostor = myWord === null;
  document.getElementById('word-text').textContent = isImpostor ? "You're the IMPOSTOR" : myWord;
  document.getElementById('word-card').classList.toggle('impostor-card', isImpostor);
  document.getElementById('word-card').classList.remove('revealed');
  document.getElementById('round-area').classList.remove('hidden');
}

function setStatus(text) {
  document.getElementById('lobby-status').textContent = text;
}

document.getElementById('create-btn').addEventListener('click', createTable);
document.getElementById('join-btn').addEventListener('click', joinTable);
document.getElementById('leave-btn').addEventListener('click', () => leaveTable(false));
document.getElementById('host-start-btn').addEventListener('click', () => {
  if (isHost) hostStartRound();
});
document.getElementById('copy-code-btn').addEventListener('click', () => {
  navigator.clipboard.writeText(document.getElementById('room-code-display').textContent);
  setStatus('Room code copied.');
});
document.getElementById('word-card').addEventListener('click', () => {
  document.getElementById('word-card').classList.toggle('revealed');
});
