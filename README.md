# TechDraw AI Skills

[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/version-0.6.0-3b82f6.svg)](./VERSION)
[![Skills](https://img.shields.io/badge/skills-2-8b5cf6.svg)](#skills)
[![Claude Code plugin](https://img.shields.io/badge/Claude%20Code%20plugin-0.5.4-d97706.svg)](./plugins/techdrawai/README.md)
[![npm](https://img.shields.io/badge/npm-techdrawai--mcp-cb3837.svg)](https://www.npmjs.com/package/techdrawai-mcp)
[![Website](https://img.shields.io/badge/techdrawai.com-f97316.svg)](https://techdrawai.com)

AI agent skills for **turning a photograph of a physical part into engineering documentation** with TechDraw AI. Draft a dimensioned 2D technical drawing, trace it into CAD-ready DXF and DWG, reconstruct the part as a 3D mesh, or render it as a finished product shot. Works with Claude Code, Claude Desktop, Cursor, Codex, VS Code, Windsurf and anything else that loads Markdown skills or speaks MCP.

## See it work

<a href="https://techdrawai.com/mcp#demo"><img src="https://techdrawai.com/docs/ai-cad-toaster-preview.webp" width="100%" alt="TechDraw AI models a red toaster from a text prompt, shows how to build it, simulates how high the toast jumps and makes its technical drawing" /></a>

One text prompt becomes 30 CAD parts in 2 min 55 s, then a 91-step build plan, a simulation and a dimensioned drawing. Recorded in the web app and sped up. In the hosted server and the Claude Code plugin the tools are `text_to_cad`, `write_build_plan`, `simulate_part` and `cad_to_drawing`. [Watch the full video](https://techdrawai.com/mcp#demo) (1:36).

## New: exact CAD parts, and Claude without an API key

- **`text_to_cad`** models a part as **exact, editable CAD**. You get a STEP for Fusion 360, SolidWorks, FreeCAD or Onshape, and an STL for printing. It works from a written description, a dimensioned sketch or a photo. TechDraw AI's CAD agent writes and runs build123d (OpenCascade) code, measures the solid and checks it against the request. You can keep changing the same part, from Claude or at [techdrawai.com/app/ai-cad](https://techdrawai.com/app/ai-cad).
- **Claude Code plugin.** Install with `/plugin marketplace add MeltFlexDevs/techdrawai-skills` and then `/plugin install techdrawai@techdrawai`. You sign in in the browser, with no API key. The plugin includes `text_to_cad` and three skills. See [plugins/techdrawai](./plugins/techdrawai/README.md).
- **Claude on the web, Desktop and mobile.** Add `https://techdrawai.com/api/mcp/claude` as a custom connector, under Customize → Connectors → Add custom connector. A file picker card uploads your photos, and results show as cards with downloads.

The rest of this README covers the npm server and the skills for other agents (Cursor, Codex, VS Code, Windsurf, Claude Desktop with a local server). Those agents use an API key and write results to disk.

Each user authenticates with their **own** TechDraw AI API key, and every generation is billed to their account credits. The skills call the public [TechDraw AI API](https://techdrawai.com/api) directly, so there is nothing extra to install and no CAD kernel to build.

<p align="center">
  <img src="https://techdrawai.com/app/pairs/valve-photo.webp" width="30%" alt="Photograph of an industrial brass ball valve" />
  <img src="https://techdrawai.com/app/pairs/valve-drawing.webp" width="30%" alt="Dimensioned technical drawing of the same valve" />
  <img src="https://techdrawai.com/app/pairs/valve-cad.webp" width="30%" alt="Shaded 3D CAD model of the same valve" />
</p>

<p align="center"><sub>One photograph, three outputs: a dimensioned drawing, CAD geometry, and a 3D model.</sub></p>

## Install

Pick one. Each method sets the skills up for your agent.

### `npx skills` (recommended, cross-agent)

```bash
npx skills add MeltFlexDevs/techdrawai-skills
```

### GitHub CLI (v2.90+)

```bash
gh skill install MeltFlexDevs/techdrawai-skills
```

### Claude Code plugin (recommended for Claude Code)

Inside Claude Code:

```
/plugin marketplace add MeltFlexDevs/techdrawai-skills
/plugin install techdrawai@techdrawai
```

The plugin brings its own server and skills, and signs in to your TechDraw AI account with OAuth: no API key and no Studio plan needed for drawings. It adds `text_to_cad`, which models an exact part as **STEP and STL** from a description, a dimensioned sketch or a photo. See [plugins/techdrawai](./plugins/techdrawai/README.md).

### MCP server only

If you want the tools without the skills, add the MCP server directly:

```bash
claude mcp add techdrawai -- npx -y techdrawai-mcp
```

Configuration for Cursor, Claude Desktop, Codex, VS Code and Windsurf is on the [MCP page](https://techdrawai.com/mcp).

### Setup script

Universal fallback:

```bash
git clone --depth 1 https://github.com/MeltFlexDevs/techdrawai-skills.git
cd techdrawai-skills
./setup
```

More options in [INSTALL.md](./INSTALL.md). Agent-driven install, to paste into your agent: [INSTALL_FOR_AGENTS.md](./INSTALL_FOR_AGENTS.md).

## Authenticate

Programmatic access is part of the **Studio** plan. Once you are subscribed, the simplest way to sign in is the browser flow, which mints a key from your session and hands it back over loopback so you never copy or paste a secret:

```bash
npx -y techdrawai-mcp auth login
```

Or create one by hand at **[techdrawai.com/app](https://techdrawai.com/app?view=settings) → Settings → API keys** and export it:

```bash
export TECHDRAWAI_API_KEY="tda_sk_..."
```

The key is shown exactly once at creation. Only its SHA-256 is stored, so nobody can recover it afterwards, including us. An account may hold five live keys and revoking one takes effect on the next request.

## Skills

| Skill | Invoke | What it covers |
| --- | --- | --- |
| [`techdrawai-drafting`](./skills/techdrawai-drafting/SKILL.md) | `/techdrawai:drafting` | Photo or written description to dimensioned technical drawing. Drafting standard, sheet size, projection angle, drawing type, views, and the measurements that anchor the scale. |
| [`techdrawai-cad`](./skills/techdrawai-cad/SKILL.md) | `/techdrawai:cad` | Everything downstream of the drawing: DXF and DWG at true size, printable STL, 3D reconstruction from a photo or a drawing, and product renders. |

## Tools

| Tool | What it does | Cost |
| --- | --- | --- |
| `generate_technical_drawing` | Photo to a dimensioned, standards-compliant technical drawing | 5 credits |
| `text_to_technical_drawing` | A written description with sizes to a dimensioned technical drawing, no photo | 5 credits |
| `image_to_dxf` | Any image to real CAD contours as DXF, optionally DWG | Free |
| `image_to_stl` | Flat artwork (logo, stencil, line drawing) extruded into a printable STL | Free |
| `render_product` | Technical drawing to a photorealistic product render | 5 credits |
| `text_to_cad` | AI CAD: description (+ up to 3 photos or sketches) to an exact CAD part, STEP, STL, 3MF | 80 credits |
| `drawing_to_3d` | Technical drawing or sketch to an exact CAD part, STEP, STL, 3MF | 80 credits |
| `cad_to_drawing` | CAD part to a dimensioned technical drawing | 5 credits |
| `get_cad_part` | A finished CAD part: its parts by exact name, sizes, materials, masses | Free |
| `get_build_plan` | How to make it: the process per part, the other ways, the steps | Free |
| `write_build_plan` | The full build plan: what to buy, tools, detailed steps, assembly, checks | First per version included, again 3 credits |
| `set_build_process` | Make a part another way (print, CNC, laser, wood...) | Free |
| `simulate_part` | A question about how it behaves (load, bending, tipping), answered with sliders. Hand formulas, not finite element analysis | First per version included, further ones 5 credits |
| `get_simulations` | Read the simulations of a part | Free |
| `adjust_simulation` | Move a simulation's sliders | Free |
| `delete_simulation` | Take a simulation off the part | Free |
| `export_part_files` | One part, several or all as STEP, STL, 3MF, or DXF for flat parts | Free |
| `photo_to_3d` | Photo to a textured 3D mesh, GLB, STL, OBJ, FBX, USDZ | 80 credits |
| `check_job` | Progress of a 3D or CAD job; saves the files when it is done | free |
| `identify_product` | Name the object in a photo | Free |
| `check_credits` | Balance, plan, and what each operation costs | Free |

Failed generations are refunded automatically, so an agent that retries a bad prompt does not quietly drain the balance.

Every tool writes its result to disk (`./techdrawai-output/` unless you pass `output_path`) and returns the path rather than the bytes. A technical drawing is a megabyte-scale image, and pushing that through the protocol would burn the agent's context on something it usually just hands to the next tool.

## What it looks like in practice

> **You:** Here is a bracket, `~/photos/bracket.jpg`. It is 120 mm across. I need a DXF for the laser cutter.

```
[identify_product]  → "steel wall bracket"

[generate_technical_drawing]
  product_name: "steel wall bracket"
  measurements: [{ value: "120", unit: "mm", position: "overall width" }]
  standard: ISO · paper_size: A3 · drawing_type: working
→ ./techdrawai-output/drawing-2026-07-27_15-04-11.png   5 credits

[image_to_dxf]  width_mm: 120
→ ./techdrawai-output/drawing-2026-07-27_15-04-11.dxf   34 contours, free
```

The DXF arrives at true size, so it goes straight to the cutter without rescaling. More patterns in [COOKBOOK.md](./COOKBOOK.md).

## One measurement changes everything

Without a real measurement the dimensions are the model's best estimate and are marked nominal. With even one, every other feature is scaled proportionally from it and the whole drawing becomes internally consistent and manufacturable. If a user has not given one, ask for it. It is the single biggest quality lever in the whole workflow.

## The CLI

The same package is a command-line tool when you run it with arguments instead of letting an agent speak MCP to it:

```bash
techdrawai draw -i bracket.jpg --measure 120:"overall width" --paper A3
techdrawai dxf  -i drawing.png --width-mm 120 --dwg
techdrawai model3d -i bracket.jpg --detail high
```

Full reference at [techdrawai.com/cli](https://techdrawai.com/cli).

## Glama

[![TechDraw AI MCP server](https://glama.ai/mcp/servers/MeltFlexDevs/techdrawai-skills/badges/score.svg)](https://glama.ai/mcp/servers/MeltFlexDevs/techdrawai-skills)

This server is listed on [Glama](https://glama.ai/mcp/servers/MeltFlexDevs/techdrawai-skills). There you can browse its tools, check its quality score and try it online in the [MCP Inspector](https://glama.ai/mcp/inspector) before you install anything. The hosted server, which needs no install, is listed as a [Glama connector](https://glama.ai/mcp/connectors/io.github.MeltFlexDevs/techdrawai).

## Documentation

- [API reference](https://techdrawai.com/api): every endpoint, request and response
- [CLI](https://techdrawai.com/cli): every command and flag
- [MCP](https://techdrawai.com/mcp): client-by-client setup
- [COOKBOOK.md](./COOKBOOK.md): worked examples
- [CONTRIBUTING.md](./CONTRIBUTING.md)

## Licence

MIT. See [LICENSE](./LICENSE).
