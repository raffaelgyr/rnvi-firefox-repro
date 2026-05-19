# `@react-native-vector-icons/common` Firefox repro

Minimal reproduction for a Firefox-specific bug in `@react-native-vector-icons/common@12.4.2` where `createIconSet` renders an empty text node on web when the font is loaded externally via `expo-font` (instead of via the library's `fontSource` option).

## Symptom

| Browser | Box #1 (`createIconSet`) | Box #2 (manual `<Text>`) |
| --- | --- | --- |
| Chrome  | renders the icon | renders the icon |
| Firefox | empty            | renders the icon |

In Firefox, inspecting box #1 in DevTools shows that the PUA codepoint is not present in the rendered text node. Manually typing it into the inspector makes the icon appear, confirming the font itself is loaded — only the codepoint is missing from the DOM.

## Root cause

In [`lib/module/create-icon-set.js`](https://github.com/oblador/react-native-vector-icons/blob/master/packages/common/src/create-icon-set.tsx):

```js
const [isFontLoaded, setIsFontLoaded] = React.useState(
  isDynamicLoadingEnabled() ? dynamicLoader.isLoaded(fontReference) : true,
)
const glyph = isFontLoaded && name ? resolveGlyph(name) : ''
```

`isFontLoaded` is seeded synchronously from `dynamicLoader.isLoaded(...)`, and the `useEffect` that flips it to `true` only runs when `postScriptNameOrOptions` is an object with a `fontSource`. With the positional/string form of `createIconSet`, there is no listener on `document.fonts.ready` / `onloadingdone`, so the component can't recover from an initial `false` seed.

Chrome happens to report the font as loaded by first render. Firefox reports it as not-loaded for at least one render and never recovers.

## How to run

```sh
npm install
npx expo start --web
```

Open the served URL in **both Chrome and Firefox** and compare.

## Suggested fix

When no `fontSource` is provided, subscribe to `document.fonts.ready` (or poll `dynamicLoader.isLoaded`) on web so externally-loaded fonts can flip the flag asynchronously.

## Versions

- `@react-native-vector-icons/common`: 12.4.2
- Expo SDK: 54
- React Native: 0.81.5
- React: 19.1.0
- Browsers tested: Firefox (broken), Chrome (works)
