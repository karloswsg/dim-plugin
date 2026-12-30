function init() {
    $ui.register((ctx) => {
        // Tudo precisa ficar aqui dentro: o $ui.register não enxerga o que está fora.
        const CONFIG = {
            opacity: 0.35,      // 0 = invisível, 1 = normal
            hoverOpacity: 1,    // opacidade com o mouse sobre o card
        }

        const STYLE_ID = "dim-completed-anime-style"
        const CARD = `[data-media-entry-card-container][data-media-type="anime"][data-list-data*='"status":"COMPLETED"']`
        const PARTS = ["[data-media-entry-card-body]", "[data-media-entry-card-title-section]"]

        const css = [
            `${PARTS.map(p => `${CARD} ${p}`).join(", ")} { opacity: ${CONFIG.opacity}; transition: opacity .2s; }`,
            `${PARTS.map(p => `${CARD}:hover ${p}`).join(", ")} { opacity: ${CONFIG.hoverOpacity}; }`,
        ].join("\n")

        ctx.dom.onMainTabReady(async () => {
            const old = await ctx.dom.queryOne(`#${STYLE_ID}`)
            if (old) old.remove()

            const body = await ctx.dom.queryOne("body")
            if (!body) return

            const style = await ctx.dom.createElement("style")
            style.setAttribute("id", STYLE_ID)
            style.setText(css)
            body.append(style)
        })
    })
}
