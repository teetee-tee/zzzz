const path = require("node:path");
const { UIBuilder } = require("../.claude/skills/msw-ui-system/scripts/msw_ui_builder.cjs");
const { ModelBuilder } = require("../.claude/skills/msw-general/scripts/model/msw_model_builder.cjs");
const { MapBuilder } = require("../.claude/skills/msw-general/scripts/map/msw_map_builder.cjs");

const ROOT = path.resolve(__dirname, "..");
const SNAIL_SPRITE = "6c7130f51a654803a1c39cbe30e2f427";

// --- UI ---
const ui = new UIBuilder("MoeStoryDialogue", 2, false);

ui.sprite("Dim", { anchor: "stretch", pos: [0, 0], rect_size: [1920, 1080], color: "#000000", alpha: 0.55 });

ui.sprite("DialogueBox", { anchor: "bottom-center", pos: [0, 120], rect_size: [1700, 360], color: "#1F2430", alpha: 0.95 });

ui.text("DialogueBox/NameText", "카리나", {
  anchor: "top-left",
  pos: [40, -30],
  rect_size: [400, 60],
  size: 36,
  bold: true,
  color: "#A8E6CF",
  alignment: 0,
});

ui.text("DialogueBox/BodyText", "히...! 저한테 말 거는 건가요...?", {
  anchor: "top-left",
  pos: [40, -100],
  rect_size: [1620, 180],
  size: 28,
  color: "#FFFFFF",
  alignment: 0,
  overflow: 0,
});

ui.button("DialogueBox/BtnClose", "닫기", {
  anchor: "bottom-right",
  pos: [40, 40],
  rect_size: [200, 80],
  font_size: 26,
  color: "#FFFFFF",
});
ui.patchComponent("DialogueBox/BtnClose", "MOD.Core.SpriteGUIRendererComponent", {
  Color: { r: 0.25, g: 0.35, b: 0.55, a: 1.0 },
});

ui.write(path.join(ROOT, "ui/MoeStoryDialogue.ui"), {
  bind: {
    mlua: path.join(ROOT, "RootDesk/MyDesk/MoeStoryDialogueManager.mlua"),
    props: {
      dialogueRoot: "MoeStoryDialogue",
      nameText: "DialogueBox/NameText",
      bodyText: "DialogueBox/BodyText",
      btnClose: "DialogueBox/BtnClose",
    },
  },
});

console.log("✓ ui/MoeStoryDialogue.ui");

// --- Model ---
const templatePath = path.join(ROOT, ".claude/skills/msw-general/models/StaticNPC.model");
const modelOut = path.join(ROOT, "RootDesk/MyDesk/Models/NPCs/Karina.model");

const karina = ModelBuilder.fromTemplate(templatePath, "Karina");
karina.renameModel("Karina", "karina");
karina.value("MOD.Core.SpriteRendererComponent", "SpriteRUID", SNAIL_SPRITE, "string");
karina.value("MOD.Core.NameTagComponent", "Name", "카리나", "string");
karina.addComponent("MOD.Core.TouchReceiveComponent");
karina.value("MOD.Core.TouchReceiveComponent", "AutoFitToSize", true, "bool");
karina.value("MOD.Core.TouchReceiveComponent", "TouchArea", { x: 1.5, y: 2.0 }, "vector2");
karina.addComponent("script.KarinaNPC");
karina.write(modelOut);

console.log("✓ RootDesk/MyDesk/Models/NPCs/Karina.model");

// --- Map placement ---
const mapPath = path.join(ROOT, "map/map01.map");
const map = MapBuilder.read(mapPath);
const existing = map.find("Karina");
if (!existing) {
  map.placeModel("Karina", modelOut, { pos: [3, 0.035, 999.999] });
}
map.write(mapPath);

console.log("✓ map/map01.map (Karina placed)");
