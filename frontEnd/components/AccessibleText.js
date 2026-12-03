import React, { createContext, useContext } from 'react';
import {
  StyleSheet,
  Text as NativeText,
  TextInput as NativeTextInput,
} from 'react-native';

const FontScaleContext = createContext(1);

export function FontScaleProvider({ factor, children }) {
  return (
    <FontScaleContext.Provider value={factor}>
      {children}
    </FontScaleContext.Provider>
  );
}

function getScaledStyle(style, factor) {
  const flattenedStyle = StyleSheet.flatten(style);

  if (factor === 1 || typeof flattenedStyle?.fontSize !== 'number') {
    return style;
  }

  return [
    style,
    {
      fontSize: flattenedStyle.fontSize * factor,
      ...(typeof flattenedStyle.lineHeight === 'number'
        ? { lineHeight: flattenedStyle.lineHeight * factor }
        : {}),
    },
  ];
}

export default function AccessibleText({ style, ...props }) {
  const factor = useContext(FontScaleContext);
  return <NativeText {...props} style={getScaledStyle(style, factor)} />;
}

export function TextInput({ style, ...props }) {
  const factor = useContext(FontScaleContext);
  return (
    <NativeTextInput {...props} style={getScaledStyle(style, factor)} />
  );
}
