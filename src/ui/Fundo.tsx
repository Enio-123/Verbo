import React from 'react';
import { StyleSheet, View } from 'react-native';
import { cor } from '../theme';

export const Fundo = () => <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: cor.fundo }]} />;
