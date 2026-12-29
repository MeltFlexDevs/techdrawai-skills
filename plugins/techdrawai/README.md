# TechDraw AI for Claude

Model exact CAD parts, draft technical drawings and make CAD and print files, from Claude Code, Cowork or the Claude apps. Everything runs on TechDraw AI's servers under your own TechDraw AI account. There is no CAD kernel to install and no API key to copy.

## See it work

<a href="https://techdrawai.com/mcp#demo"><img src="https://techdrawai.com/docs/ai-cad-toaster-preview.webp" width="100%" alt="TechDraw AI models a red toaster from a text prompt, shows how to build it, simulates how high the toast jumps and makes its technical drawing" /></a>

One text prompt becomes 30 CAD parts in 2 min 55 s, then a 91-step build plan, a simulation and a dimensioned drawing. Recorded in the web app and sped up. In the hosted server and the Claude Code plugin the tools are `text_to_cad`, `write_build_plan`, `simulate_part` and `cad_to_drawing`. [Watch the full video](https://techdrawai.com/mcp#demo) (1:36).

## Install

```
/plugin marketplace add MeltFlexDevs/techdrawai-skills
/plugin install techdrawai@techdrawai
```

The first time Claude uses a TechDraw AI tool, Claude Code opens your browser. Sign in to TechDraw AI and select **Allow access**. You can also do this ahead of time from `/mcp` → `techdrawai` → Authenticate.

## What you can ask for

- "Model a NEMA 17 motor mount: 3 mm plate, 31 mm hole pattern, 22 mm centre bore, two slots for M5 bolts. Save the STEP here."
- "Here is `sketch.jpg` with the sizes written on it. Make it a STEP and an STL."
- "Draw `bracket.jpg` as an ISO working drawing. It is 120 mm wide. Then give me a DXF for the laser."
- "Turn `logo.png` into a 4 mm thick STL, 80 mm across."

## Skills

| Skill | Covers |
| --- | --- |
| `/techdrawai:cad-part` | `text_to_cad`: an exact part as STEP and STL, from a description, a dimensioned sketch or a photo, and follow-up changes to it |
| `/techdrawai:drafting` | A dimensioned technical drawing from a photo or a description: standard, projection, sheet and the one measurement that sets the scale |
| `/techdrawai:cad` | DXF and DWG at true size, printable STL from artwork, and exact CAD parts from a drawing |

Claude picks the right skill from your request. The slash commands are there if you want one explicitly.

## Tools and costs

| Tool | What it does | Credits |
| --- | --- | --- |
| `text_to_cad` | Description, sketch or photo → exact CAD part (STEP, STL, 3MF) | 80, Studio plan |
| `generate_technical_drawing` | Photo → dimensioned technical drawing | 5 |
| `text_to_technical_drawing` | Description → dimensioned technical drawing | 5 |
| `image_to_dxf` | Image → DXF and DWG contours | free |
| `image_to_stl` | Flat artwork → printable STL | free |
| `drawing_to_3d` | Technical drawing or sketch → exact CAD part (STEP, STL, 3MF) | 80, Studio plan |
| `cad_to_drawing` | CAD part → dimensioned technical drawing | 5, Studio plan |
| `get_cad_part` | A finished CAD part: its parts by exact name, sizes, materials, masses | free |
| `get_build_plan` | How to make it: the process per part, the other ways, the steps | free |
| `write_build_plan` | The full build plan: what to buy, tools, detailed steps, assembly, checks | first per version included, again 3 |
| `set_build_process` | Make a part another way (print, CNC, laser, wood...) | free |
| `simulate_part` | A question about how it behaves (load, bending, tipping), answered with sliders. Hand formulas, not finite element analysis | first per version included, further ones 5 |
| `get_simulations` | Read the simulations of a part | free |
| `adjust_simulation` | Move a simulation's sliders | free |
| `delete_simulation` | Take a simulation off the part | free |
| `export_part_files` | One part, several or all as STEP, STL, 3MF, or DXF for flat parts | free |
| `check_job` | Progress and files of a 3D or CAD job | free |
| `identify_product` | Name the object in a photo | free |
| `get_credits` | Balance, plan and costs | free |
| `upload_file` | Upload link for a local image, returned as data; the skills give the `curl` command | free |
| `upload_photo` | File picker card for a photo or drawing (in Claude's apps) | free |

Generations that fail, or build nothing, are refunded automatically. Plans: <https://techdrawai.com/app/subscription>.

## Privacy

The plugin talks only to `techdrawai.com`. Images you upload and the files TechDraw AI makes are stored in your TechDraw AI account. A CAD part also appears in your AI CAD projects at <https://techdrawai.com/app/ai-cad>. To disconnect, remove the server's authentication in `/mcp`, or uninstall the plugin.

Server documentation: <https://techdrawai.com/mcp>.
