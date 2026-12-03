<template>
    <div class="asi-index-group">
        <div v-if="title" class="asi-index-title">
            <span v-if="style" class="asi-index-icon" :style="style" aria-hidden="true"></span>
            {{ title }}
        </div>
        <slot />
    </div>
</template>

<script setup lang="ts">
/**
 * One group of the index under the lead: a markdown list of links to headings of the page, written inside the
 * tag. `title` and `icon` (a name from components/icons.ts) add a header row. Groups go inside `<TopicColumns>`,
 * which draws the panel; a single group without a title flows into two columns. Styles are in
 * `.vitepress/theme/blocks.css`.
 */
import { computed } from "vue";
import { icons } from "./icons";

const props = defineProps<{ title?: string; icon?: string }>();

const style = computed(() => {
    const path = props.icon ? icons[props.icon] : undefined;
    if (!path) return undefined;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
    return { "--asi-panel-icon": `url("data:image/svg+xml,${encodeURIComponent(svg)}")` };
});
</script>
