import { createIconSet } from '@react-native-vector-icons/common'
import { StatusBar } from 'expo-status-bar'
import * as Font from 'expo-font'
import { StyleSheet, Text, View } from 'react-native'

// Minimal glyph map — "home" from Material Icons (PUA codepoint).
const glyphMap = { home: 0xe88a }
const FONT_NAME = 'MaterialIcons'
const FONT_URL =
  'https://fonts.gstatic.com/s/materialicons/v143/flUhRq6tzZclQEJ-Vdg-IuiaDsNc.ttf'

// Load the font via expo-font directly — the same pattern an app would use
// to manage font loading outside of @react-native-vector-icons.
Font.loadAsync({ [FONT_NAME]: FONT_URL })

// Positional/string form of createIconSet (no `fontSource` option),
// so the library's own dynamic-loading useEffect is a no-op.
const Icon = createIconSet(glyphMap, FONT_NAME, 'MaterialIcons.ttf')

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        @react-native-vector-icons/common — Firefox vs Chrome
      </Text>

      <Text style={styles.label}>1. createIconSet path:</Text>
      <View style={styles.box}>
        <Icon name="home" size={64} color="black" />
      </View>

      <Text style={styles.label}>
        2. Manual Text fallback (same font, same codepoint):
      </Text>
      <View style={styles.box}>
        <Text style={{ fontFamily: FONT_NAME, fontSize: 64 }}>
          {String.fromCodePoint(glyphMap.home)}
        </Text>
      </View>

      <Text style={styles.note}>
        Expected: both boxes show a "home" icon.{'\n\n'}
        Chrome: both render.{'\n'}
        Firefox: only box #2 renders. Box #1 is empty — inspect it in DevTools
        and you'll see the PUA codepoint is missing from the text node.
        {'\n\n'}
        Cause: `isFontLoaded` is seeded from `dynamicLoader.isLoaded(...)` once
        at mount and never re-checked when no `fontSource` is passed. Firefox
        returns false at first render, Chrome returns true.
      </Text>

      <StatusBar style="auto" />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 12,
    backgroundColor: '#fff',
  },
  heading: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  label: { fontSize: 14, color: '#666' },
  box: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    alignSelf: 'flex-start',
  },
  note: { fontSize: 12, color: '#444', marginTop: 24, lineHeight: 18 },
})
