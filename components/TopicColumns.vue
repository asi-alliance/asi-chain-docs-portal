<template>
    <nav class="asi-index" :aria-label="label">
        <slot />
    </nav>
</template>

<script setup lang="ts">
// The panel of the index under the lead: its `<TopicIndex>` groups stand side by side, one under the other below 640 px.
withDefaults(defineProps<{ label?: string }>(), { label: "Topics" });
</script>
