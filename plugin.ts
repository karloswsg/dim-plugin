function init() {
    $ui.register((ctx) => {
        // Tudo precisa ficar aqui dentro: o $ui.register não enxerga o que está fora.
        const CONFIG = {
            defaultBrightness: 35, // % de brilho dos cards completos
            step: 10,
            min: 5,
            max: 100,              // 100 = sem escurecer
            hoverOpacity: 1,       // opacidade com o mouse sobre o card
        }

        const MARK = "data-dim-completed-anime"
        const KEY = "brightness"
        const CARD = `[data-media-entry-card-container][data-media-type="anime"][data-list-data*='"status":"COMPLETED"']`
        const PARTS = ["[data-media-entry-card-body]", "[data-media-entry-card-title-section]"]
        const ICON = "data:image/svg+xml;utf8," + encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#ccc" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18z" fill="#ccc"/></svg>`,
        )

        const brightness = ctx.state<number>($storage.get<number>(KEY) ?? CONFIG.defaultBrightness)
        let styleElement: any = null

        const buildCss = () => [
            `${PARTS.map(p => `${CARD} ${p}`).join(", ")} { opacity: ${brightness.get() / 100}; transition: opacity .2s; }`,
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
            style.setText(buildCss())
            body.append(style)
            styleElement = style
        }

        const setBrightness = (value: number) => {
            brightness.set(Math.min(CONFIG.max, Math.max(CONFIG.min, value)))
            $storage.set(KEY, brightness.get())
            if (styleElement) styleElement.setText(buildCss())
        }

        ctx.registerEventHandler("darker", () => setBrightness(brightness.get() - CONFIG.step))
        ctx.registerEventHandler("lighter", () => setBrightness(brightness.get() + CONFIG.step))
        ctx.registerEventHandler("reset", () => setBrightness(CONFIG.defaultBrightness))

        const tray = ctx.newTray({
            tooltipText: "Dim Completed Anime",
            iconUrl: ICON,
            withContent: true,
        })

        tray.render(() => {
            const filled = Math.round(brightness.get() / 10)
            return tray.stack([
                tray.text("Brilho dos animes completos"),
                tray.text(`${"█".repeat(filled)}${"░".repeat(10 - filled)}  ${brightness.get()}%`),
                tray.flex([
                    tray.button({ label: "− Escurecer", onClick: "darker" }),
                    tray.button({ label: "+ Clarear", onClick: "lighter" }),
                ]),
                tray.button({ label: "Restaurar padrão", onClick: "reset" }),
            ])
        })

        ctx.dom.onReady(injectStyle)          // ao carregar o plugin ou a página
        ctx.dom.onMainTabReady(injectStyle)   // quando outra aba vira a principal
    })
}
