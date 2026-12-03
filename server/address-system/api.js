const fs = require("fs");
const path = require("path");

const REGISTRY = path.join(__dirname, "registry.json");

function getServers() {
  const registry = JSON.parse(fs.readFileSync(REGISTRY, "utf8"));

  return registry.servers.map(server => ({
    id: server.id,
    name: server.name,
    address: server.address,
    host: server.host,
    port: server.port,
    status: server.status
  }));
}

module.exports = { getServers };
