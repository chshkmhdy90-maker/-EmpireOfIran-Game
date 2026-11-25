export class RemotePlayers {
  constructor(scene, loader) {
    this.scene = scene;
    this.loader = loader;
    this.players = new Map();
  }

  async add(data) {
    if (!data || !data.id || this.players.has(data.id)) return;

    try {
      const gltf = await new Promise((resolve, reject) => {
        this.loader.load(
          "../../assets/characters/player.glb",
          resolve,
          undefined,
          reject
        );
      });

      const model = gltf.scene;
      model.scale.setScalar(3);
      model.position.set(
        Number(data.x) || 0,
        Number(data.y) || 0,
        Number(data.z) || 0
      );

      this.scene.add(model);
      this.players.set(data.id, model);
    } catch (error) {
      console.error("Remote player model error:", error);
    }
  }

  update(data) {
    if (!data || !data.id) return;

    const model = this.players.get(data.id);
    if (!model) return;

    model.position.set(
      Number(data.x) || 0,
      Number(data.y) || 0,
      Number(data.z) || 0
    );
  }

  remove(id) {
    const model = this.players.get(id);
    if (!model) return;

    this.scene.remove(model);
    this.players.delete(id);
  }
}
