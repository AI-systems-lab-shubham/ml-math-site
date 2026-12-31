import { mountWhenNeeded } from "../../../assets/js/widgets.mjs";
import { setUpPredictor } from "../../../assets/js/predictor.mjs";

const { widgetMounts } = await setUpPredictor();
for (const host of document.querySelectorAll("[data-widget]")) mountWhenNeeded(host, widgetMounts[host.dataset.widget]);
