const fs = require("fs");

for (const file of [
  "public/mine/prototype.glb",
  "public/mine/prototype-l2.glb",
  "public/mine/prototype-l3.glb"
]) {
  const buffer = fs.readFileSync(file);
  const jsonLength = buffer.readUInt32LE(12);
  const gltf = JSON.parse(buffer.toString("utf8", 20, 20 + jsonLength));

  console.log(`\n===== ${file} =====`);
  console.log("Scene:", gltf.scene);
  console.log("Nodes:");

  for (const node of gltf.nodes || []) {
    console.log({
      name: node.name || "(unnamed)",
      mesh: node.mesh ?? null,
      children: node.children?.length ?? 0,
      translation: node.translation ?? [0, 0, 0],
      scale: node.scale ?? [1, 1, 1]
    });
  }

  console.log("Meshes:", gltf.meshes?.length ?? 0);

  for (const [i, mesh] of (gltf.meshes || []).entries()) {
    console.log(`Mesh ${i}: ${mesh.name || "(unnamed)"}`);
    for (const primitive of mesh.primitives || []) {
      const accessor = gltf.accessors?.[primitive.attributes?.POSITION];
      if (accessor) {
        console.log("  Position bounds:", {
          min: accessor.min,
          max: accessor.max
        });
      }
    }
  }
}
