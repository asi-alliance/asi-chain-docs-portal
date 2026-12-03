<template>
    <div class="asi-topic-index">
        <div v-if="title" class="asi-topic-index-title">{{ title }}</div>
        <slot />
    </div>
</template>

<script setup lang="ts">
/**
 * A row or a column of links to the headings of the page, written as a markdown list inside the tag.
 * `title` adds a caption above the list. Several of them side by side go in a `<TopicColumns>`.
 * Styles are in `.vitepress/theme/blocks.css`.
 */
defineProps<{ title?: string }>();
</script>
