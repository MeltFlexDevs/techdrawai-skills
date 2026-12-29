/**
 * An AI CAD part, its build plan and its simulations in words, for an agent or
 * a terminal: the API's JSON (lib/ai-cad/api-shape.ts) without the numbers only
 * a 3D view needs. The hosted MCP server and the npm package say the same, so
 * this file is in both: lib/mcp/cad-text.ts and techdrawai-mcp/src/cad-text.ts
 * are kept identical (`npm run check:mcp-cad`). No imports.
 */
/** A project id as given, or the one inside a techdrawai.com link to the part. */
export function projectIdOf(value) {
    return /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.exec(value)?.[0] ?? value.trim();
}
const mm = (size) => `${size.map((v) => v ?? "?").join(" x ")} mm`;
const price = (cost) => (cost > 0 ? `${cost} credits` : "included, no credits");
const block = (head, lines) => (lines.length ? `${head}\n${lines.join("\n")}` : "");
const join = (blocks) => blocks.filter(Boolean).join("\n\n");
export function partText(p) {
    if (!p.modelled)
        return `${p.title}\nproject_id: ${p.projectId}\nNothing is modelled in this part yet.\nOpen it: ${p.editUrl}`;
    return join([
        `${p.title}${p.sizeMm ? `, ${mm(p.sizeMm)} overall` : ""}\nproject_id: ${p.projectId}`,
        block("Parts:", p.parts.map((r) => {
            const facts = [mm(r.sizeMm), r.material, r.massGrams === null ? null : `${r.massGrams} g${r.count > 1 ? " each" : ""}`].filter(Boolean).join(", ");
            // The exact names are what the other calls take; one that is the label itself is not repeated.
            const names = r.names.length === 1 && r.names[0] === r.label ? "" : ` [names: ${r.names.map((n) => JSON.stringify(n)).join(", ")}]`;
            return `- ${r.label}: ${facts}${names}`;
        })),
        `Build plan: ${p.build.fullPlan ? "a full plan is written" : "only the basic one"}. Writing ${p.build.fullPlan ? "it again" : "the full plan"}: ${price(p.build.nextCost)}.`,
        `${block(p.simulations.outdated ? "Simulations (outdated: the model changed after them):" : "Simulations:", p.simulations.cards.map((c) => `- ${c.title} (id ${c.id})`)) || "Simulations: none yet."}\nThe next one: ${price(p.simulations.nextCost)}.`,
        `${p.embedUrl ? `Live 3D view (anyone with the link can see the part): ${p.embedUrl}\n` : ""}Open it in TechDraw AI: ${p.editUrl}`,
    ]);
}
export function buildText(b) {
    if (b.declined)
        return `No build plan was written for this model: ${b.declined}`;
    let section = "";
    const steps = [];
    b.steps.forEach((s, i) => {
        if (s.section !== section) {
            section = s.section;
            // By the parts, not the section's number: that one counts only what is made, `make` lists bought parts too.
            const made = b.make.filter((m) => m.parts.some((name) => s.parts.includes(name))).map((m) => m.label);
            steps.push(`${section.startsWith("make-") ? made.join(", ") || "Make" : section.charAt(0).toUpperCase() + section.slice(1)}:`);
        }
        steps.push(`${i + 1}. ${s.title}${s.note ? `: ${s.note.replace(/\n+/g, ", ")}` : ""}`);
    });
    return join([
        `${b.kind === "full" ? "Full build plan" : "Basic build plan, read off the model (the full one adds what to buy, tools, detailed steps and checks)"}${b.fullPlanOutdated ? ". A full plan exists, but for the model before it changed" : ""}`,
        b.about,
        block("Make:", b.make.map((m) => {
            const other = m.options.filter((o) => o.process !== m.process).map((o) => o.process);
            return (`- ${m.label}: ${m.processLabel}${m.material ? `, ${m.material}` : ""}` +
                `${m.formats.length ? ` (files: ${m.formats.join(", ")})` : ""}` +
                `${other.length ? `; can also be: ${other.join(", ")}` : ""}` +
                `${m.warning ? `. Note: ${m.warning}` : ""}`);
        })),
        block("Buy:", b.buy.map((x) => `- ${x.count > 1 ? `${x.count} x ` : ""}${x.name}${x.note ? `: ${x.note}` : ""}`)),
        b.tools.length ? `Tools: ${b.tools.join(", ")}` : "",
        block("Steps:", steps),
        block("Check at the end:", b.checks.map((c) => `- ${c.title}${c.note ? `: ${c.note}` : ""}`)),
        b.embedUrl ? `The steps played in live 3D (anyone with the link can see the part): ${b.embedUrl}` : "",
    ]);
}
export function simText(s) {
    return join([
        `${s.title} (simulation id ${s.id})\n${s.question}`,
        `${s.headline}${s.alert ? " [PAST ITS LIMIT]" : ""}`,
        s.rows
            .map((r) => `- ${r.name}: ${r.value}${r.note ? ` (${r.note})` : ""}${r.share === null ? "" : `, ${Math.round(r.share * 100)}% of the limit`}${r.alert ? " [past the limit]" : ""}` +
            (r.slider ? ` [slider ${r.slider.id}: ${r.slider.min} to ${r.slider.max}${r.slider.unit ? ` ${r.slider.unit}` : ""}, now ${r.slider.value}]` : ""))
            .join("\n"),
        s.note,
        s.explanation,
        "Worked out with engineering hand formulas, not a finite element analysis: an estimate, not a safety sign-off.",
        s.embedUrl ? `Live in 3D with the sliders (anyone with the link can see the part): ${s.embedUrl}` : "",
    ]);
}
/** Every simulation of a part, or why there is none to show. */
export function simulationsText(r) {
    if (r.simulations.length)
        return r.simulations.map(simText).join("\n\n---\n\n");
    return r.outdated ? "The model changed after its simulations were made, so they no longer hold. Ask for a new one." : "No simulations yet.";
}
