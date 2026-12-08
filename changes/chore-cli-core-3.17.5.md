### Fixed

- **Built on @wirecat/cli-core 3.17.5 (was 3.17.3).** Search by meaning uses `embeddinggemma-gpu` by default: the
  same EmbeddingGemma model through llama.cpp, 3-5x faster where a GPU answers, and a store moves to it a part per
  sync. Every WireCat tool that shares the store must be on this core, or it embeds the old vectors again.
