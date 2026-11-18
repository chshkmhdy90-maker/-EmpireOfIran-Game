const SERVER_URL = "ws://127.0.0.1:3000";

export class EmpireMultiplayer {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.authenticated = false;
    this.id = null;
    this.username = null;
    this.players = new Map();
    this.onMessage = null;
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.socket = new WebSocket(SERVER_URL);

      this.socket.onopen = () => {
        this.connected = true;
        console.log("Empire multiplayer connected");
        resolve(true);
      };

      this.socket.onerror = () => {
        reject(new Error("اتصال به سرور برقرار نشد"));
      };

      this.socket.onclose = () => {
        this.connected = false;
        this.authenticated = false;
      };

      this.socket.onmessage = event => {
        let data;
        try {
          data = JSON.parse(event.data);
        } catch {
          return;
        }

        if (data.type === "loginSuccess") {
          this.authenticated = true;
          this.id = data.id;
          this.username = data.username;

          for (const p of data.players || []) {
            this.players.set(p.id, p);
          }
        }

        if (data.type === "playerJoined" && data.player) {
          this.players.set(data.player.id, data.player);
        }

        if (data.type === "playerMoved" && data.player) {
          this.players.set(data.player.id, data.player);
        }

        if (data.type === "playerLeft") {
          this.players.delete(data.id);
        }

        if (this.onMessage) this.onMessage(data);
      };
    });
  }

  send(data) {
    if (!this.connected) return false;
    this.socket.send(JSON.stringify(data));
    return true;
  }

  login(username, password) {
    return this.send({ type: "login", username, password });
  }

  register(username, password) {
    return this.send({ type: "register", username, password });
  }

  move(x, y, z) {
    if (!this.authenticated) return false;
    return this.send({ type: "move", x, y, z });
  }

  chat(text) {
    if (!this.authenticated) return false;
    return this.send({ type: "chat", text });
  }
}
