<template>
    <section class="asi-panel" :class="icon ? 'asi-panel-topic' : 'asi-panel-card'" :style="style">
        <slot />
    </section>
</template>

<script setup lang="ts">
/**
 * Wraps a heading and the text under it in a bordered panel. With `icon` (a name from components/icons.ts)
 * the first heading shows that icon in a green square and the panel is a topic: its `###` headings are
 * questions separated by thin lines. Without `icon` the panel is a card for one problem with `####` parts.
 * The headings stay markdown headings, so the outline, the search and the anchors keep working. Leave a
 * blank line after `<Panel>` and before `</Panel>`. Styles are in `.vitepress/theme/blocks.css`.
 */
import { computed } from "vue";
import { icons } from "./icons";

const props = defineProps<{ icon?: string }>();

const style = computed(() => {
    const path = props.icon ? icons[props.icon] : undefined;
    if (!path) return undefined;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
    return { "--asi-panel-icon": `url("data:image/svg+xml,${encodeURIComponent(svg)}")` };
});
</script>
