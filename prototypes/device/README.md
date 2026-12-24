# Device prototype

Throwaway research code. It runs this library's queries, matchers and example
tests on a simulator, emulator or device, inside `nitro-ui-harness`.

```sh
bun install
bun run nitro-ui test --platform ios
bun run nitro-ui test --platform android
```

- `packages/nutl/src/device/`: the device backend. `host-tree.ts` reads the
  mounted React fibers and gives them test-renderer's `TestInstance` shape.
  The rest of `packages/nutl/src/` is copied from `packages/testing-library`.
- `Modules/NutlDriver/`: a native module that sends touches and key input.
- `src/components/__tests__/*.harness.tsx`: load the same `*.test.tsx` files
  as `examples/basic`. `Device.harness.tsx` has device-only checks.
