function init() {
    $ui.register((ctx) => {
        // Tudo precisa ficar aqui dentro: o $ui.register não enxerga o que está fora.
        const CONFIG = {
            opacity: 0.35,      // 0 = invisível, 1 = normal
            hoverOpacity: 1,    // opacidade com o mouse sobre o card
        }

        const MARK = "data-dim-completed-anime"
        const CARD = `[data-media-entry-card-container][data-media-type="anime"][data-list-data*='"status":"COMPLETED"']`
        const PARTS = ["[data-media-entry-card-body]", "[data-media-entry-card-title-section]"]

        const css = [
            `${PARTS.map(p => `${CARD} ${p}`).join(", ")} { opacity: ${CONFIG.opacity}; transition: opacity .2s; }`,
            `${PARTS.map(p => `${CARD}:hover ${p}`).join(", ")} { opacity: ${CONFIG.hoverOpacity}; }`,
        ].join("\n")

        const injectStyle = async () => {
            const old = await ctx.dom.queryOne(`style[${MARK}]`)
            if (old) old.remove()

            const body = await ctx.dom.queryOne("body")
            if (!body) return

            // Não mude o "id": o Seanime usa o id para achar o elemento depois.
            const style = await ctx.dom.createElement("style")
            style.setAttribute(MARK, "true")
            style.setText(css)
            body.append(style)
        }

        ctx.dom.onReady(injectStyle)          // ao carregar o plugin ou a página
        ctx.dom.onMainTabReady(injectStyle)   // quando outra aba vira a principal
    })
}
