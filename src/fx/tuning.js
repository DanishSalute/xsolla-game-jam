// Lane B tunables: effect strengths, particle presets, colours. Starting values in
// docs/architecture/04-gameplay-spec.md §7. Skeleton only holds placeholder sizes.

export const FX_TUNING = Object.freeze({
  placeholder: { playerSize: 14, mobSize: 30, alpha: 1 },
  depth: { perLayer: 10000 }, // depth = layer * perLayer + y (y-sort inside a layer)
});
