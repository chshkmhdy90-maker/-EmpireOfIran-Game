export class EmpireVoiceChat {
  constructor(multiplayer) {
    this.mp = multiplayer;
    this.localStream = null;
    this.peers = new Map();
    this.muted = false;
    this.enabled = false;
    this.onStatus = null;

    this.mp.onVoiceSignal = (fromId, signal) => {
      this.handleSignal(fromId, signal).catch(error => {
        console.error("Voice signal error:", error);
        this.status("خطا در اتصال صوتی.");
      });
    };
  }

  status(message) {
    if (typeof this.onStatus === "function") {
      this.onStatus(message);
    }
  }

  async enableMicrophone() {
    if (this.enabled) return true;

    if (!this.mp.authenticated) {
      this.status("ابتدا وارد حساب شو.");
      return false;
    }

    if (!navigator.mediaDevices?.getUserMedia ||
        !window.RTCPeerConnection) {
      this.status("ویس‌چت در این محیط پشتیبانی نمی‌شود.");
      return false;
    }

    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false
      });

      this.enabled = true;

      for (const peer of this.peers.values()) {
        const sender = peer.transceiver.sender;
        const track = this.localStream.getAudioTracks()[0];
        await sender.replaceTrack(track || null);
      }

      this.status("میکروفون روشن است.");
      return true;
    } catch (error) {
      if (this.localStream) {
        this.localStream.getTracks().forEach(track => track.stop());
        this.localStream = null;
      }

      this.enabled = false;
      this.status("دسترسی میکروفون داده نشد.");
      return false;
    }
  }

  async disableMicrophone() {
    this.enabled = false;

    const tasks = [];

    for (const peer of this.peers.values()) {
      tasks.push(peer.transceiver.sender.replaceTrack(null));
    }

    await Promise.allSettled(tasks);

    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }

    this.status("میکروفون خاموش است؛ دریافت صدا فعال می‌ماند.");
  }

  setMuted(value) {
    this.muted = Boolean(value);

    for (const peer of this.peers.values()) {
      if (peer.audio) {
        peer.audio.muted = this.muted;
      }
    }
  }

  setMicrophoneMuted(value) {
    if (!this.localStream) return;

    for (const track of this.localStream.getAudioTracks()) {
      track.enabled = !value;
    }

    this.status(value ? "میکروفون بی‌صدا شد." : "میکروفون فعال است.");
  }

  closePeer(id) {
    const peer = this.peers.get(id);
    if (!peer) return;

    peer.connection.close();

    if (peer.audio) {
      peer.audio.pause();
      peer.audio.srcObject = null;
      peer.audio.remove();
    }

    this.peers.delete(id);
  }

  removePlayer(id) {
    this.closePeer(id);
  }

  createPeer(targetId) {
    const existing = this.peers.get(targetId);
    if (existing) return existing;

    const connection = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" }
      ]
    });

    const transceiver = connection.addTransceiver("audio", {
      direction: "sendrecv"
    });

    const peer = {
      connection,
      transceiver,
      audio: null,
      pendingCandidates: []
    };

    this.peers.set(targetId, peer);

    if (this.localStream) {
      const track = this.localStream.getAudioTracks()[0];
      if (track) {
        transceiver.sender.replaceTrack(track).catch(console.error);
      }
    }

    connection.onicecandidate = event => {
      if (event.candidate) {
        this.mp.send({
          type: "voiceSignal",
          targetId,
          signal: { candidate: event.candidate }
        });
      }
    };

    connection.ontrack = event => {
      if (!peer.audio) {
        const audio = document.createElement("audio");
        audio.volume = this.volume ?? 1;
        audio.autoplay = true;
        audio.playsInline = true;
        audio.muted = this.muted;
        audio.style.display = "none";
        document.body.appendChild(audio);
        peer.audio = audio;
      }

      peer.audio.srcObject = event.streams[0];

      peer.audio.play().catch(() => {
        this.status("برای پخش صدای بازیکن، صفحه را لمس کن.");
      });
    };

    connection.onconnectionstatechange = () => {
      if (connection.connectionState === "failed" ||
          connection.connectionState === "closed") {
        this.closePeer(targetId);
      }
    };

    return peer;
  }

  async handleSignal(fromId, signal) {
    if (!fromId || fromId === this.mp.id) return;
    if (!signal || typeof signal !== "object") return;

    const peer = this.createPeer(fromId);
    const pc = peer.connection;

    if (signal.description) {
      await pc.setRemoteDescription(signal.description);

      for (const candidate of peer.pendingCandidates) {
        await pc.addIceCandidate(candidate);
      }
      peer.pendingCandidates = [];

      if (signal.description.type === "offer") {
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        this.mp.send({
          type: "voiceSignal",
          targetId: fromId,
          signal: { description: pc.localDescription }
        });
      }
    } else if (signal.candidate) {
      if (pc.remoteDescription) {
        await pc.addIceCandidate(signal.candidate);
      } else {
        peer.pendingCandidates.push(signal.candidate);
      }
    }
  }

  async callPlayer(targetId) {
    if (!targetId || targetId === this.mp.id) return false;
    if (!this.mp.authenticated) return false;

    let peer = this.peers.get(targetId);

    if (peer) {
      const state = peer.connection.connectionState;
      if (state === "connected" || state === "connecting") {
        return true;
      }
    } else {
      peer = this.createPeer(targetId);
    }

    const offer = await peer.connection.createOffer();
    await peer.connection.setLocalDescription(offer);

    return this.mp.send({
      type: "voiceSignal",
      targetId,
      signal: { description: peer.connection.localDescription }
    });
  }

  setVolume(value) {
    const volume = Math.max(0, Math.min(1, Number(value)));
    if (!Number.isFinite(volume)) return;
    this.volume = volume;
    for (const peer of this.peers.values()) {
      if (peer.audio) peer.audio.volume = volume;
    }
  }

  updateProximity(position, radius = 25) {
    if (!this.mp.authenticated || !this.mp.id || !position) return;
    const x = Number(position.x);
    const z = Number(position.z);
    if (!Number.isFinite(x) || !Number.isFinite(z)) return;

    const nearby = new Set();
    for (const [id, player] of this.mp.players) {
      const targetId = String(id);
      if (targetId === String(this.mp.id) || !player) continue;

      const px = Number(player.x);
      const pz = Number(player.z);
      if (!Number.isFinite(px) || !Number.isFinite(pz)) continue;
      if (Math.hypot(x - px, z - pz) > radius) continue;

      nearby.add(targetId);
      if (String(this.mp.id) < targetId && !this.peers.has(targetId)) {
        this.callPlayer(targetId).catch(error => {
          console.error("Voice call error:", error);
          this.status("اتصال صوتی برقرار نشد.");
        });
      }
    }

    for (const id of [...this.peers.keys()]) {
      if (!nearby.has(String(id))) this.closePeer(id);
    }
  }

  async destroy() {
    await this.disableMicrophone();

    for (const id of [...this.peers.keys()]) {
      this.closePeer(id);
    }

    if (this.mp.onVoiceSignal) {
      this.mp.onVoiceSignal = null;
    }
  }
}
