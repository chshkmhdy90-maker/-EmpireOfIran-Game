const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const REGISTRY = path.join(__dirname, "registry.json");

const EmpireAddressSystem = {
  name: "Empire Address System",
  version: "1.1.0",

  createServerId() {
    return "empire-" + crypto.randomBytes(6).toString("hex");
  },

  createAddress(serverId) {
    return `${serverId}.empire-server`;
  },

  registerServer(serverName, host, port = 3000) {
    const registry = JSON.parse(fs.readFileSync(REGISTRY, "utf8"));
    const existing = registry.servers.find(
      item => item.name === serverName && item.port === port
    );

    if (existing) {
      existing.host = host;
      existing.status = "registered";
      registry.servers = registry.servers.filter(
        item => item === existing ||
          item.name !== serverName || item.port !== port
      );
      fs.writeFileSync(REGISTRY, JSON.stringify(registry, null, 2));
      return existing;
    }

    const id = this.createServerId();

    const server = {
      id,
      name: serverName,
      address: this.createAddress(id),
      host,
      port,
      status: "registered"
    };

    registry.servers.push(server);
    fs.writeFileSync(REGISTRY, JSON.stringify(registry, null, 2));

    return server;
  }
};

module.exports = EmpireAddressSystem;
