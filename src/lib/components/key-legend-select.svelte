<script lang="ts">
  import * as Select from "$lib/components/ui/select"
  import {
    globalStateContext,
    type KeyLegends,
  } from "$lib/configurator/context.svelte"

  const globalState = globalStateContext.get()
  const { keyLegend } = $derived(globalState)

  const options: { value: KeyLegends; label: string }[] = [
    { value: "us",  label: "US (ANSI)" },
    { value: "uk", label: "UK (ISO)" },
    { value: "de", label: "German (ISO)" },
    { value: "jp", label: "日本 (JIS)" },
  ]

  const bindValue = () => keyLegend

  const setValue = (v: string) => {
    const opt = options.find((o) => o.value === v)
    if (!opt) return
    globalState.setKeyLegend(opt.value)
  }

  const currentLabel = $derived(
    options.find((o) => o.value === keyLegend)?.label ?? options[0].label,
  )
</script>

<div class="flex items-center gap-2">
  <span class="text-sm font-medium">Legend</span>
  <Select.Root bind:value={bindValue, setValue} type="single">
    <Select.Trigger class="w-50" size="sm">
      <span>{currentLabel}</span>
    </Select.Trigger>

    <Select.Content class="w-[var(--bits-select-anchor-width)]">
      {#each options as opt}
        <Select.Item value={opt.value} label={opt.label} />
      {/each}
    </Select.Content>
  </Select.Root>
</div>
